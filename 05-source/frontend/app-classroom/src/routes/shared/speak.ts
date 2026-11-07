/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/speak.ts
 * @purpose Đọc to chữ Hán bằng giọng có sẵn của máy (speechSynthesis, zh-CN; chậm hơn một chút cho người học); không có API → báo không hỗ trợ để giao diện ẩn nút; huỷ câu đang đọc trước khi đọc câu mới
 * @exports canSpeak, speakZh, stopSpeaking
 * @reuses -
 * @standards rule 13 (âm thanh có hình tương đương: chữ luôn hiện), rule 5 (API của máy, không gọi mạng từ code), ADR-0015
 * @change openspec/changes/ui-sunny-shell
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

/** Đọc một đoạn chữ Hán (rỗng → không làm gì). */
export function speakZh(text: string): void {
  if (!canSpeak() || !text.trim()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN";
  u.rate = RATE;
  const voice = zhVoice();
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}

/** Dừng đọc (rời trang, đổi thẻ). */
export function stopSpeaking(): void {
  if (canSpeak()) speechSynthesis.cancel();
}
