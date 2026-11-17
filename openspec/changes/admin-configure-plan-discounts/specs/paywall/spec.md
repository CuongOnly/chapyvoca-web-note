# Spec Delta

## ADDED Requirements

### Requirement: Configured plan discounts determine checkout and new order prices
The system SHALL calculate each plan's sale price from its list price and configured discount, use that price in public plan listings and newly created orders, and preserve amounts already captured by existing orders.

#### Scenario: New order uses the configured discount
- **WHEN** a learner creates an order for a plan with a configured discount
- **THEN** the public listing and new order use the same calculated VND price

#### Scenario: Discount is changed while an order is pending
- **WHEN** an admin changes a plan discount after an order was created
- **THEN** the existing order retains its captured amount and later new orders use the updated price
