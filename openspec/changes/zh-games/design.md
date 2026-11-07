## Interfaces
- `mountArcade(id, container, { words, rng, reduced, t, speak, onFinish }) → { destroy }`
- `buildChoices`, `buildPairs` and `buildPinyinRounds` are pure and deterministic for a given seed.

## Reuse
- `ArenaArt` thumbnails
- `newRng` (crypto seed + domain `createSeededRng`)
- zh packs
- `awardXp`
- `SiteLayout`
- `speakZh`

## Files
See tasks.md.
