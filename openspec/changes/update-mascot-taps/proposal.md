# Proposal

## Why

Owner 2026-11-18: "Cappybara mascot không ngủ chỉ trừ khi bấm vào nó 3 lần, nếu không nó sẽ di chuyển liên tục và thực hiện các hành động mỗi 10s 1 lần, khi bấm 1 lần nó sẽ chạy nhanh hơn, khi bấm lần 2 áp dụng hiệu ứng khóc".

## What Changes

- Chapy never falls asleep by itself. It waves, then walks continuously along the bottom edge; every `mascot.actionSeconds` (default now 10 s) it does one action: a moving action changes how it travels (walk / turtle / skate), a standing action is played for 4 s, then it walks on.
- Consecutive taps (≤ 6 s apart): 1 → runs 2.6× faster with wind lines, 2 → cries (new `pose-cry.svg`: sad eyes, paw rubbing, falling tears, puddle), 3 → sleeps with "Z Z Z Z". A tap while asleep wakes it; `mascot.idleSeconds` now means "wake up by itself after sleeping this long" (admin label updated).
- Returning to the tab resumes walking unless Chapy is asleep. Reduced motion / low tier: no walking, poses still react to taps.
