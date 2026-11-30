# paywall Specification

## Purpose
Paid plans for the Chinese zone (ADR-0019): VietQR transfers confirmed through SePay, recorded exactly once with integer VND amounts, and only by the dedicated billing role from data SePay itself confirms.

## Requirements

### Requirement: Only the billing role and real SePay transactions can record payments
The system SHALL let only the dedicated billing database role record bank transactions, and SHALL, when a SePay API token is configured, confirm each webhook transaction with the SePay API (same id, direction, amount and content) before recording it.

#### Scenario: Forged webhook with a leaked key
- **WHEN** a webhook carries the correct key but a transaction id that SePay does not know or with a different amount
- **THEN** nothing SHALL be recorded and no access SHALL be opened

#### Scenario: App role tries to record a payment
- **WHEN** the general application database role calls the transaction-recording function
- **THEN** the database SHALL refuse it with a permission error

### Requirement: Public plan prices remain available independently of learner sign-in
The purchase page SHALL load the public plan list for guests and signed-in learners, tolerate older responses without the optional first-purchase price, and provide a retry action after a failed request without requiring an authentication change.

#### Scenario: Signed-in learner loads purchase plans
- **WHEN** a learner signed in with Google opens `/mua-goi`
- **THEN** the page SHALL request and display the public plan list without requiring another sign-in

#### Scenario: Older billing service omits the first-purchase price
- **WHEN** the public plan response contains valid plan fields but omits `firstPriceVnd`
- **THEN** the client SHALL treat the omitted field as no first-purchase discount and display the plan prices

#### Scenario: Public plan request fails
- **WHEN** the public plan request fails for any operational reason
- **THEN** the page SHALL preserve an actionable failure message and let the learner retry without exposing internal error details

### Requirement: Lesson load errors do not guess their cause
The home study board SHALL use neutral lesson-load error copy that does not identify connectivity, the local API process, or the hosted service as the cause unless that cause is known.

#### Scenario: Lesson cannot be loaded
- **WHEN** a lesson request fails on a local or deployed site
- **THEN** the page SHALL explain that the lesson could not be loaded and invite another attempt without assuming the internet connection is the cause

### Requirement: Locked HSK 6 content leads learners to purchase plans
When a learner cannot view HSK 6 content because the level is locked, the system SHALL explain that HSK 6 requires unlocking, set an expectation of more difficult vocabulary, and provide a direct route to the existing purchase page.

#### Scenario: Home study board cannot load locked HSK 6 content
- **WHEN** the learner has selected HSK 6 without access and its content cannot be loaded
- **THEN** the board SHALL retain the load failure message, explain that HSK 6 requires unlocking and offers more difficult vocabulary, and let “Tiến hành mở khóa” open `/mua-goi`

#### Scenario: HSK 6 content fails for a learner with access
- **WHEN** an entitled learner's HSK 6 content request fails
- **THEN** the page SHALL show the neutral load failure without an unlock purchase prompt

### Requirement: Configured plan discounts determine checkout and new order prices
The system SHALL calculate each plan's sale price from its list price and configured discount, use that price in public plan listings and newly created orders, and preserve amounts already captured by existing orders.

#### Scenario: New order uses the configured discount
- **WHEN** a learner creates an order for a plan with a configured discount
- **THEN** the public listing and new order use the same calculated VND price

#### Scenario: Discount is changed while an order is pending
- **WHEN** an admin changes a plan discount after an order was created
- **THEN** the existing order retains its captured amount and later new orders use the updated price

### Requirement: One-month plan applies the advertised 30% discount to every new order
The system SHALL display the one-month plan at 62,300 VND against its 89,000 VND list price and SHALL charge 62,300 VND for every newly created one-month order, regardless of purchase history.

#### Scenario: First-time learner buys the one-month plan
- **WHEN** a learner with no paid order creates a new one-month order
- **THEN** the plan shows 62,300 VND, 30% off 89,000 VND, and the order amount is 62,300 VND

#### Scenario: Returning learner buys the one-month plan
- **WHEN** a learner with a previous paid order creates a new one-month order
- **THEN** the plan shows 62,300 VND, 30% off 89,000 VND, and the order amount is 62,300 VND

### Requirement: Pending payment uses concise processing status
The checkout SHALL label a pending bank transfer “Đang xử lý” in Vietnamese and “Processing” in English.

#### Scenario: Bank transfer is still pending
- **WHEN** checkout receives a pending order status
- **THEN** the learner sees “Đang xử lý” in Vietnamese or “Processing” in English
