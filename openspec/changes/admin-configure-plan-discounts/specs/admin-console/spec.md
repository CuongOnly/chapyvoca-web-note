# Spec Delta

## ADDED Requirements

### Requirement: Platform admins configure validated discounts per plan
The system SHALL allow only platform admins to set an integer discount percentage from 0% to 99% for each billing plan, and SHALL record each successful change with the acting admin and time.

#### Scenario: Admin updates one plan discount
- **WHEN** a platform admin sets a valid discount for a plan
- **THEN** only that plan is updated and the audit log records who changed it and when

#### Scenario: Non-admin attempts to change a plan discount
- **WHEN** a teacher or learner submits a plan discount change
- **THEN** the server returns 403 and no plan price changes

#### Scenario: Discount would produce a price below the minimum
- **WHEN** a platform admin submits a discount whose calculated price is below 1,000 VND
- **THEN** the server rejects the change and the previous plan price remains
