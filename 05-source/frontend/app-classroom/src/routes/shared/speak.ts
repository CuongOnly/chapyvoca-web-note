/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/speak.ts
 * @purpose Đọc to chữ Hán bằng giọng có sẵn của máy (speechSynthesis, zh-CN; chậm hơn một chút cho người học): đoạn dài đọc từng câu nối tiếp (Chrome tự ngắt lượt đọc > ~15 s), lần đầu chờ danh sách giọng; không có API → báo không hỗ trợ để giao diện ẩn nút; huỷ câu đang đọc trước khi đọc câu mới
 * @exports canSpeak, speakZh, stopSpeaking, chunksOf
 * @reuses -
 * @standards rule 13 (âm thanh có hình tương đương: chữ luôn hiện), rule 5 (API của máy, không gọi mạng từ code), ADR-0015
 * @change openspec/changes/ui-sunny-shell, openspec/changes/fix-speech-listen
 */

const RATE = 0.85;

/** Máy có đọc được không? */
export function canSpeak(): boolean {
  return typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";
}

/** Giọng tiếng Trung tốt nhất có sẵn (ưu tiên zh-CN). */
function zhVoice(): SpeechSynthesisVoice | undefined {
  const voices = speechSynthesis.getVoices();
  return voices.find((v) => v.lang.toLowerCase() === "zh-cn") ?? voices.find((v) => v.lang.toLowerCase().startsWith("zh"));
}

const CHUNK = 60; // Chrome tự ngắt một lượt đọc dài quá ~15 s → đọc từng câu nối tiếp
const VOICE_WAIT_MS = 600;

/** Tách đoạn thành các câu ngắn (theo dấu câu Trung/Việt; câu quá dài thì cắt theo độ dài). */
export function chunksOf(text: string): string[] {
  const parts = text.replace(/\s+/gu, " ").split(/(?<=[。！？!?；;])/u).map((p) => p.trim()).filter(Boolean);
  const out: string[] = [];
  for (const p of parts) for (let i = 0; i < p.length; i += CHUNK) out.push(p.slice(i, i + CHUNK));
  return out;
}

/** Đọc ngay các câu (giọng zh tốt nhất nếu đã có). */
function speakNow(parts: readonly string[]): void {
  speechSynthesis.cancel();
  const voice = zhVoice();
  for (const part of parts) {
    const u = new SpeechSynthesisUtterance(part);
    u.lang = "zh-CN";
    u.rate = RATE;
    if (voice) u.voice = voice;
    speechSynthesis.speak(u); // xếp hàng: đọc nối tiếp
  }
}

/** Đọc một đoạn chữ Hán (rỗng → không làm gì); lần đầu chờ danh sách giọng nạp xong (Chrome trả rỗng ở lần gọi đầu → đọc sai giọng / im lặng). */
export function speakZh(text: string): void {
  if (!canSpeak() || !text.trim()) return;
  const parts = chunksOf(text);
  if (speechSynthesis.getVoices().length > 0) { speakNow(parts); return; }
  let spoken = false;
  const go = (): void => { if (!spoken) { spoken = true; speechSynthesis.removeEventListener("voiceschanged", go); speakNow(parts); } };
  speechSynthesis.addEventListener("voiceschanged", go);
  setTimeout(go, VOICE_WAIT_MS); // máy không có sự kiện → vẫn đọc
}

/** Dừng đọc (rời trang, đổi thẻ). */
export function stopSpeaking(): void {
  if (canSpeak()) speechSynthesis.cancel();
}
