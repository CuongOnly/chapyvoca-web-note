# Proposal

## Why

Owner 2026-11-18, while enrolling the first admin: "phức tạp quá tôi vẫn chưa biết vào đâu để nhập" → "thêm phần hướng dẫn này khi nhập vào admin". The enrolment step only showed a raw key and an `otpauth:` link that does nothing on a desktop browser.

## What Changes

- Enrolment code step: says where the XXXX-XXXX-XXXX code comes from (`pnpm admin:bootstrap` output, single use, 24 h).
- Key step: five numbered steps for Google / Microsoft Authenticator ("Enter a setup key", account ChapyVoca, time based), the key grouped in fours with a "Copy key" button (copies the key without spaces), the `otpauth:` link only as "already on the phone with the app?", tips for a rejected code (wait for a new code, automatic clock) and a privacy warning; the 6-digit box stays right below.
- A QR code is not added yet (needs a new library, owner to decide).
