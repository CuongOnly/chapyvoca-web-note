# Spec Delta

## ADDED Requirements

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
