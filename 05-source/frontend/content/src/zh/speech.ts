/**
 * @file 05-source/frontend/content/src/zh/speech.ts
 * @purpose Barrel riêng cho soát lỗi phát âm (@classplay/content/zh-speech) — pinyin-pro (~320 KB) chỉ vào chunk luyện nói, không vào trang chủ/Góc học tập
 * @exports checkSpeech, bestOf, hanChars, SpeechCheck, SpeechMark, SpeechStatus, pinyinOf, charReadings, alignPinyin, isHan, PinyinAlignment, phraseTokens
 * @reuses ./speech-check
 * @standards TS-07, PERFORMANCE §8 (chunk nạp lười), ADR-0016
 * @change openspec/changes/zh-learning-plus
 */
export { bestOf, checkSpeech, hanChars } from "./speech-check";
export { charReadings, pinyinOf } from "./pinyin-of";
export { alignPinyin, isHan } from "./align-pinyin";
export type { PinyinAlignment } from "./align-pinyin";
export { phraseTokens } from "./phrase-tokens";
export type { SpeechCheck, SpeechMark, SpeechStatus } from "./speech-check";
