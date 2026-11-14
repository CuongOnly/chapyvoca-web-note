## ADDED Requirements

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
