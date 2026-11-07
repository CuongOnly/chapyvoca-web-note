# ADR-0016: Speaking practice with browser speech recognition and pinyin-pro

Status: Accepted (owner request 2026-11-07: "thêm khả năng nghe người ta nói và soát lỗi sửa", "có thể lấy các thư viện… mạnh hơn")
Changes: openspec/changes/zh-learning-plus
Extends: ADR-0015

## Context
The Chinese zone needs learners to speak and get corrections down to the character and the tone. Building our own speech recogniser or pinyin dictionary would be large and error-prone. Chinese also has many polyphones whose pinyin depends on context, for example 银行 (yínháng) vs 行长 (hángzhǎng).

## Decision
1. **Recognition.** We use the browser's Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`, `zh-CN`, 3 alternatives).
   - It runs only after the learner presses the mic.
   - A visible note says the browser sends the voice to its vendor's speech service, and that ChapyVoca stores no audio.
   - It is never used in classroom mode.
   - Browsers without it show a short hint.
2. **Pinyin and checking.** We add the runtime library `pinyin-pro@3.29.5` (MIT, pinned exactly, released 2026-10-10).
   - It gives contextual pinyin with tones for the target and for what was heard.
   - The checker aligns the two by toneless syllables (LCS), so homophones count as the same sound.
   - Each character is then classified as right, wrong tone (both tones shown) or missing.
   - It is exported only through `@classplay/content/zh-speech`, so its dictionary (about 320 KB) lands in the lazy speaking chunks and never in the home page.
3. **Later option, not adopted now.** On-device recognition (Vosk WASM small-cn model, or Whisper via transformers.js) would keep audio on the device, but costs a model download of 40 MB or more. It needs its own ADR before adoption.

## Consequences
- **Gains:** tone-level feedback, homophone tolerance and correct polyphones, at no server cost.
- **Costs:**
  - Recognition needs the network and the vendor service; offline the learner sees "needs the internet".
  - Firefox has no recognition.
  - The speaking chunks grow by the pinyin dictionary.
