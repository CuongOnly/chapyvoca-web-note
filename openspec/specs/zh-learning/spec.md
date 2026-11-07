# zh-learning Specification

## Purpose
Self-study of Chinese on the learner's own device: browse every corner of the ported SyncLearn content, review with spaced repetition, plan study days and earn positive-only XP.

## Requirements

### Requirement: Spaced repetition from SyncLearn
Review SHALL follow the ladder 1, 4, 14, 30, 90 days. An item SHALL count as memorized from an interval of 30 days. A "not yet" answer SHALL reset the interval to 0 and make the item due now. The queue SHALL order items as needs-review, new, due, then not-yet-due, and SHALL shuffle within each tier with the injected Rng.

#### Scenario: Ten remembered cards
- **WHEN** a learner answers "Nhớ rồi" on 10 new cards
- **THEN** each card's interval becomes 1 day, the session shows +100 XP and the header chip shows 100 XP

### Requirement: Learner data stays on the device and is validated
Progress, stars, plans and activity SHALL be stored in IndexedDB (`classplay-learner`) through Zod-validated writes. Negative XP or malformed rows SHALL be refused.

#### Scenario: Negative XP
- **WHEN** an activity with xp −5 is written
- **THEN** the write is refused and the totals do not change

### Requirement: Browse every corner
The study corner SHALL offer vocabulary, grammar, separable verbs, measure words, business vocabulary, sentences and readings. It SHALL support HSK level filtering, search without tone marks, stars, and at most 50 rows per page.

#### Scenario: Toneless search
- **WHEN** the learner types "ben" in the measure-word corner
- **THEN** 本 (běn) is listed
