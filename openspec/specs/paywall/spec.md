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
