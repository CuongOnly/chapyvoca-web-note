# zh-games Specification

## Purpose
Positive-only Chinese vocabulary games for self-study (pairs, race, pinyin order, bubbles), decided first from the injected Rng and fully cleaned up on leave.

## Requirements

### Requirement: Word games are positive-only and decided first
Every word game SHALL compute its questions, pairs and rounds from the injected Rng before any animation. It SHALL award only positive XP (+5 per right answer or pair) and SHALL never take points away or end the game early because of mistakes.

#### Scenario: Ten right answers in the race
- **WHEN** the learner answers all 10 race questions correctly
- **THEN** the result shows 10/10 and +50 XP, and the learner chip shows the new XP

### Requirement: Games clean up after themselves
A running game SHALL release its listeners, timers and animations when it is left or replaced.

#### Scenario: Leave during the bubble game
- **WHEN** the learner navigates home while bubbles are rising
- **THEN** no game element or bubble remains in the page
