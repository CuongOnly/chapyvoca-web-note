## ADDED Requirements

### Requirement: Paid plans unlock and expire exactly
The system SHALL unlock a purchased plan only after a verified bank payment matching the order code and at least the order amount, SHALL compute expiry on the server as start plus the plan's calendar months in Asia/Ho_Chi_Minh time, SHALL extend an active plan from its current expiry, and SHALL apply each bank transaction at most once.

#### Scenario: Renewal keeps remaining days
- **WHEN** a learner whose plan expires on 2027-01-31 pays for 1 month on 2027-01-20
- **THEN** the plan SHALL expire on 2027-02-28 at the same local time

#### Scenario: Duplicate webhook
- **WHEN** the bank service sends the same transaction twice
- **THEN** the plan SHALL be extended once and both calls SHALL succeed

#### Scenario: Underpayment
- **WHEN** a transfer carries a valid order code but less than the order amount
- **THEN** nothing SHALL unlock and the payment SHALL appear in the admin review list

### Requirement: Locked lessons are served only to entitled learners
The system SHALL serve lessons beyond the first five of each corner only to signed-in learners with an unexpired plan, checked by the server on every request.

#### Scenario: Plan expires
- **WHEN** the current time passes the plan's expiry
- **THEN** the next request for a locked lesson SHALL be refused and the learner SHALL see the purchase page
