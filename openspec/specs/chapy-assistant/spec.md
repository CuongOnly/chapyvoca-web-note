# chapy-assistant Specification

## Purpose
"Hỏi Chapy": AI answers grounded in ChapyVoca data with sources, saved per learner account, with human handoff and an admin inbox.

## Requirements

### Requirement: Grounded AI answers saved per account
A signed-in learner SHALL be able to ask Chapy questions. Answers SHALL be generated only from excerpts of ChapyVoca's own data and admin help articles, SHALL cite the sources used, and SHALL be saved to the learner's account. A daily quota SHALL apply.

#### Scenario: Grammar question
- **WHEN** a learner asks how to use 了
- **THEN** the answer explains it using the matching grammar point and links to it

### Requirement: Messenger-style admin inbox
A platform admin SHALL see every conversation in an inbox, filter the ones needing a human, reply in the thread and mark it handled. The learner SHALL see the reply in the same conversation.

#### Scenario: Human handoff
- **WHEN** a learner taps Gặp người hỗ trợ and the admin replies
- **THEN** the learner sees the reply labelled Hỗ trợ viên

### Requirement: Quick prompt chips in new Chapy conversations
When a signed-in learner opens a new or empty conversation on `/hoi-dap`, the chat view SHALL display one-tap quick prompt chips so the learner can send a common Chinese-learning question without typing.

#### Scenario: Tap a quick prompt chip to ask Chapy
- **WHEN** a signed-in learner opens an empty conversation on `/hoi-dap` and clicks a quick prompt chip
- **THEN** the chip's question is sent to Chapy and appears in the conversation log

### Requirement: Learners rate answers and admins review the unhelpful ones
Learners SHALL be able to rate each answer from Chapy or a helper in their own threads as helpful or not right (or clear the rating). Admins SHALL see helpful-rate statistics and a "needs review" list of threads that have a not-right rating with no helper reply after it.

#### Scenario: Learner marks an answer as not right
- **WHEN** a learner taps 👎 on Chapy's answer in their own thread
- **THEN** the rating SHALL be stored, the thread SHALL be unread for admins and appear under "Cần xem lại", and the learner SHALL see that a helper will review it

#### Scenario: Rating something that is not theirs
- **WHEN** a learner rates an answer in another learner's thread, or their own question
- **THEN** the server SHALL refuse with 404 and nothing SHALL change

#### Scenario: Helper replies to a reviewed thread
- **WHEN** an admin replies in a thread that needs review
- **THEN** the thread SHALL leave the "Cần xem lại" list
