## Why
Owner (2026-11-09):
- Admins do not need to link Google.
- Learners need a second way to create an account and sign in: an OTP code sent by email, besides Google.

## What Changes
- **Email + OTP for learners** (no password), using Better Auth's built-in `emailOTP` plugin:
  - **Step 1:** enter the email → a 6-digit code is emailed. It is valid for 5 minutes, allows 3 tries, and a resend is possible after 60 s.
  - **Step 2:** enter the code. The first time creates a learner account and opens the onboarding form (name, HSK level…), the same as Google.
- **Admins / teachers:** nothing changes (password + TOTP). The email-OTP path, like Google, never creates a session for privileged roles; the existing `session.create.before` hook gets `/sign-in/email-otp`.
- **Sending email:**
  - New runtime library `nodemailer@10.2.1` (MIT-0, zero dependencies, released 2026-10-22), recorded in ADR-0018.
  - Any SMTP server works (Gmail with an app password, Zoho, a hosting provider…).
  - Settings live in `.env`: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`.
  - Without SMTP, email OTP is off and the button is hidden. The code is never written to logs.
- **Abuse limits:**
  - At most 10 code requests per minute per IP.
  - Better Auth's own per-email limit.
  - The email is validated, and the reply is the same whether or not the email exists (no account enumeration).
- **UI on `/ca-nhan`:**
  - The Google button, then "or", then an email box with "Gửi mã".
  - A 6-box code input that pastes from the clipboard (`autocomplete="one-time-code"`), with a countdown before resend.
  - Errors are shown in plain words.

## Options
1. Better Auth emailOTP + nodemailer SMTP (chosen): nothing hand-rolled, and works with Gmail or any provider.
2. An email API over fetch (Resend, Brevo): no library, but locked to one provider account.
3. Magic link instead of a code: harder to use when the email is opened on another device.

## Out of scope
- Email OTP for admins (they keep TOTP), SMS OTP, a branded HTML email template (plain text + simple HTML first).
