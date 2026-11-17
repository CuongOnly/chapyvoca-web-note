// @purpose add-drive-backup (ADR-0020 §5): gom mã ảnh không trùng, chỉ ảnh; lọc ảnh đã có trên Drive; tên tệp theo kiểu; thân multipart giữ nguyên byte ảnh gốc; mã client chỉ nhận dạng *.apps.googleusercontent.com
// @standards ADR-0020 §3, SEC-10, CC-13
import { describe, expect, it } from "vitest";
import { clientIdOf, fileNameOf, imageIdsOf, multipartBody, pendingIds } from "../src/features/drive-backup/drive-logic";

describe("drive backup logic", () => {
  it("collects each picture once and ignores audio", () => {
    const qs = [{ media: [{ kind: "image", assetId: "img-a" }, { kind: "audio", assetId: "snd" }] }, { media: [{ kind: "image", assetId: "img-a" }, { kind: "image", assetId: "img-b" }] }, {}];
    expect(imageIdsOf(qs)).toEqual(["img-a", "img-b"]);
  });
  it("uploads only what Drive does not have", () => {
    expect(pendingIds(["img-a", "img-b", "img-c"], new Set(["img-b"]))).toEqual(["img-a", "img-c"]);
  });
  it("names files by type", () => {
    expect(fileNameOf("img-a", "image/jpeg")).toBe("img-a.jpg");
    expect(fileNameOf("img-a", "image/x-unknown")).toBe("img-a.bin");
  });
  it("keeps the original picture bytes inside the multipart body", async () => {
    const bytes = new Uint8Array([0, 255, 13, 10, 128, 7]);
    const body = multipartBody({ name: "x" }, new Blob([bytes], { type: "image/png" }), "B");
    const all = new Uint8Array(await body.arrayBuffer());
    const head = new TextEncoder().encode('--B\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{"name":"x"}\r\n--B\r\nContent-Type: image/png\r\n\r\n');
    expect([...all.slice(head.length, head.length + bytes.length)]).toEqual([...bytes]);
    expect(new TextDecoder().decode(all.slice(head.length + bytes.length))).toBe("\r\n--B--");
  });
  it("accepts only a Google OAuth web client id", () => {
    expect(clientIdOf({ VITE_PUBLIC_GOOGLE_CLIENT_ID: "123-abc.apps.googleusercontent.com" })).toBe("123-abc.apps.googleusercontent.com");
    expect(clientIdOf({ VITE_PUBLIC_GOOGLE_CLIENT_ID: "" })).toBeNull();
    expect(clientIdOf({ VITE_PUBLIC_GOOGLE_CLIENT_ID: "javascript:alert(1)" })).toBeNull();
    expect(clientIdOf({})).toBeNull();
  });
});
