# accounts Specification

## Purpose
Protect teacher, school-admin and student accounts (data class S1, ADR-0004). Applies from phase 3 (server) onward;
phase 1 is local-only and has no accounts. Detailed parameters: 01-design/40-security/SECURITY-PRIVACY.md §9.

## Requirements

### Requirement: Secrets are never stored or shown in clear
The system SHALL store passwords, student PINs, picture passwords, recovery codes and reset tokens only as Argon2id hashes,
and SHALL never write any S1 value to logs, URLs, localStorage, sessionStorage, fixtures, error screenshots or AI prompts.

#### Scenario: Password is hashed
- **WHEN** a teacher sets a password
- **THEN** the database SHALL contain an Argon2id hash and no reversible form of the password

#### Scenario: Logs stay clean
- **WHEN** a login fails
- **THEN** the log entry SHALL contain account id, time and reason code only, and SHALL NOT contain the submitted secret

### Requirement: Teacher accounts require MFA
Teacher and school-admin accounts SHALL require TOTP MFA, with 10 single-use recovery codes stored as hashes.

#### Scenario: Login without second factor is refused
- **WHEN** a teacher submits a correct password but no valid TOTP or recovery code
- **THEN** no session SHALL be issued

### Requirement: Brute-force protection
Login attempts SHALL be rate-limited with increasing delay, per account and per IP for teachers, and per class and device for students.
Responses SHALL NOT reveal whether an account exists.

#### Scenario: Classmate guesses a PIN
- **WHEN** a student account receives 5 wrong PINs within 10 minutes
- **THEN** the account SHALL be locked until the teacher unlocks it, and the teacher Console SHALL show the lock

#### Scenario: Unknown email
- **WHEN** someone requests a reset for an email that has no account
- **THEN** the response SHALL be identical to the response for an existing account

### Requirement: Sessions are cookie-based and revocable
Sessions SHALL use httpOnly, Secure, SameSite=Lax cookies, rotate the session id after login, and be revocable server-side.

#### Scenario: Token never reaches page storage
- **WHEN** any page of the app runs `Object.keys(localStorage)` and `Object.keys(sessionStorage)`
- **THEN** no session, refresh or reset token SHALL be present

#### Scenario: Password change signs out everywhere
- **WHEN** a teacher changes their password
- **THEN** all other sessions of that teacher SHALL be revoked

#### Scenario: Shared classroom device
- **WHEN** the teacher presses "Đăng xuất cả lớp"
- **THEN** every student session of that class SHALL be revoked

### Requirement: Student accounts are teacher-managed
Student accounts SHALL have no email or phone; the teacher creates them, issues PINs or picture passwords, and resets them.

#### Scenario: Student cannot self-reset
- **WHEN** a student forgets a PIN
- **THEN** only the teacher of that class (or a school admin) SHALL be able to issue a new one

### Requirement: Authorization is enforced on the server
Every read and write SHALL check role and ownership on the server: teachers access only their classes, school admins only their school,
students only their own data and class activities.

#### Scenario: Teacher requests another teacher's class
- **WHEN** teacher A calls the API for a class owned by teacher B in another school
- **THEN** the server SHALL return 404 and append an audit event, regardless of what the UI shows

### Requirement: Stage never receives credentials
The Stage window SHALL receive only `StudentPublic` and game data; it SHALL NOT receive session tokens, PINs or teacher notes.

#### Scenario: Projector shows names but no secrets
- **WHEN** the Stage renders a class
- **THEN** names and avatars MAY appear, and no S1 value SHALL exist in the Stage window's memory or DOM
