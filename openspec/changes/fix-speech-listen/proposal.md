# Proposal

## Why

Owner 2026-11-18: "Trong luyện dịch bấm để nói tự động tắt mà không nghe người nói kiểm tra lỗi tương tự". Causes found in the shared `routes/shared/listen.ts` (used by Luyện dịch and every "Luyện nói" box):
- one-shot recognition (`continuous = false`, no interim results): Chrome ends the session at the first pause, or on its own before any speech (phones, right after the sample voice), and the app reported "no speech" without retrying;
- the Stop button called `abort()`, throwing away what had been said;
- the sample voice was not stopped before listening.
Similar problem on the reading-aloud side (`speak.ts`): Chrome silently cuts one utterance after about 15 s (long reading passages), and the first click after load can use a non-Chinese voice because the voice list is still empty.

## What Changes

- `listenZh`: continuous + interim results; settles 1.5 s after the learner stops speaking; re-opens when the browser ends the session before hearing anything (up to 8 s of waiting, 20 s cap); `stop()` scores what was heard, `cancel()` drops it; stops the sample voice first; shows the words being heard live.
- `speakZh`: long text read sentence by sentence (≤ 60 characters each, queued); waits for the voice list once (≤ 0.6 s).
