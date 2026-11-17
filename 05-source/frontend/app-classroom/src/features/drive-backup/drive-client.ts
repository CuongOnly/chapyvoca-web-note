/**
 * @file 05-source/frontend/app-classroom/src/features/drive-backup/drive-client.ts
 * @purpose Ngoại lệ có kiểm soát của rule 5 (ADR-0020 §5): CHỈ khi giáo viên bấm "Sao lưu" ở bảng thiết lập — nạp Google Identity Services, xin quyền drive.file (popup của Google), tìm/tạo thư mục ChapyVoca, tải lên từng ảnh gốc chưa có (tuần tự, ít RAM), đánh dấu appProperties.assetId để lần sau bỏ qua; token chỉ nằm trong bộ nhớ của lượt này
 * @exports backupImages, BackupProgress
 * @reuses drive-logic, app/repos
 * @standards rule 5 (ngoại lệ ADR-0020 §5), SEC-01 (không lưu token), ADR-0020 §3 (byte gốc)
 * @change openspec/changes/add-drive-backup
 */
import { appAssets, appRepos } from "../../app/repos";
import { DRIVE_FOLDER, fileNameOf, imageIdsOf, multipartBody, MULTIPART_MAX, pendingIds } from "./drive-logic";

const GIS = "https://accounts.google.com/gsi/client";
const API = "https://www.googleapis.com/drive/v3/files";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const FOLDER_MIME = "application/vnd.google-apps.folder";

/** Tiến độ một lượt sao lưu. */
export interface BackupProgress { readonly done: number; readonly total: number }

let gis: Promise<void> | null = null;

/** Nạp script GIS một lần (lỗi → lần sau thử lại). */
function loadGis(): Promise<void> {
  gis ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = GIS;
    s.async = true;
    s.onload = () => { resolve(); };
    s.onerror = () => { gis = null; reject(new Error("script")); };
    document.head.append(s);
  });
  return gis;
}

const prop = (o: unknown, k: string): unknown => (o !== null && (typeof o === "object" || typeof o === "function") ? Reflect.get(o, k) : undefined);

/** Xin token drive.file qua popup của Google. */
function requestToken(clientId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const oauth2 = prop(prop(prop(globalThis, "google"), "accounts"), "oauth2");
    const init = prop(oauth2, "initTokenClient");
    if (typeof init !== "function") { reject(new Error("script")); return; }
    const callback = (r: unknown): void => { const tok = prop(r, "access_token"); if (typeof tok === "string") resolve(tok); else reject(new Error("denied")); };
    const client: unknown = Reflect.apply(init, oauth2, [{ client_id: clientId, scope: SCOPE, callback, error_callback: () => { reject(new Error("denied")); } }]);
    const ask = prop(client, "requestAccessToken");
    if (typeof ask === "function") Reflect.apply(ask, client, []); else reject(new Error("script"));
  });
}

/** Gọi Drive với token; lỗi HTTP → ném "denied" / "network". */
async function drive(token: string, url: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  const r = await fetch(url, { ...init, headers });
  if (r.status === 401 || r.status === 403) throw new Error("denied");
  if (!r.ok) throw new Error("network");
  return r;
}

/** Thư mục ChapyVoca (tìm, chưa có thì tạo). */
async function folderId(token: string): Promise<string> {
  const q = encodeURIComponent(`mimeType='${FOLDER_MIME}' and name='${DRIVE_FOLDER}' and trashed=false`);
  const found: unknown = await (await drive(token, `${API}?q=${q}&fields=files(id)&pageSize=1`)).json();
  const id = prop(prop(prop(found, "files"), "0"), "id");
  if (typeof id === "string") return id;
  const made: unknown = await (await drive(token, `${API}?fields=id`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: DRIVE_FOLDER, mimeType: FOLDER_MIME }) })).json();
  const madeId = prop(made, "id");
  if (typeof madeId !== "string") throw new Error("network");
  return madeId;
}

/** Thêm mã ảnh của một trang kết quả vào `out`; trả mã trang sau. */
function readPage(body: unknown, out: Set<string>): string | null {
  const files = prop(body, "files");
  if (Array.isArray(files)) for (const f of files) { const a = prop(prop(f, "appProperties"), "assetId"); if (typeof a === "string") out.add(a); }
  const next = prop(body, "nextPageToken");
  return typeof next === "string" ? next : null;
}

/** Mã ảnh đã có trong thư mục (theo trang). */
async function backedIds(token: string, folder: string): Promise<Set<string>> {
  const out = new Set<string>();
  const q = encodeURIComponent(`'${folder}' in parents and trashed=false`);
  let page: string | null = "";
  for (let i = 0; i < 20 && page !== null; i += 1) {
    const more = page ? `&pageToken=${encodeURIComponent(page)}` : "";
    page = readPage(await (await drive(token, `${API}?q=${q}&fields=nextPageToken,files(appProperties)&pageSize=1000${more}`)).json(), out);
  }
  return out;
}

/** Tải một ảnh gốc lên (multipart ≤ 5 MB, resumable khi lớn hơn). */
async function upload(token: string, folder: string, id: string, blob: Blob): Promise<void> {
  const meta = { name: fileNameOf(id, blob.type), parents: [folder], appProperties: { assetId: id } };
  if (blob.size <= MULTIPART_MAX) {
    const boundary = "chapy" + crypto.randomUUID().replaceAll("-", "");
    await drive(token, `${UPLOAD}?uploadType=multipart&fields=id`, { method: "POST", headers: { "Content-Type": `multipart/related; boundary=${boundary}` }, body: multipartBody(meta, blob, boundary) });
    return;
  }
  const start = await drive(token, `${UPLOAD}?uploadType=resumable&fields=id`, { method: "POST", headers: { "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": blob.type, "X-Upload-Content-Length": String(blob.size) }, body: JSON.stringify(meta) });
  const at = start.headers.get("Location");
  if (!at?.startsWith(UPLOAD)) throw new Error("network");
  await drive(token, at, { method: "PUT", headers: { "Content-Type": blob.type }, body: blob });
}

/** Sao lưu mọi ảnh câu hỏi chưa có trên Drive; trả số ảnh vừa tải lên. Lỗi: Error("script" | "denied" | "network"). */
export async function backupImages(clientId: string, onProgress: (p: BackupProgress) => void): Promise<number> {
  await loadGis();
  const token = await requestToken(clientId);
  const local = imageIdsOf(await appRepos().questions.list());
  const folder = await folderId(token);
  const todo = pendingIds(local, await backedIds(token, folder));
  onProgress({ done: 0, total: todo.length });
  let done = 0;
  for (const id of todo) {
    const blob = await appAssets().get(id);
    if (blob) await upload(token, folder, id, blob);
    done += 1;
    onProgress({ done, total: todo.length });
  }
  return done;
}
