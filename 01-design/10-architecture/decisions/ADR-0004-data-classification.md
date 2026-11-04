# ADR-0004 — Data classification: protect accounts, treat the class roster as internal

Status: Accepted (owner decision) · Date: 2026-11-03 · Amends: ADR-0001, SECURITY-PRIVACY §1, §3, §9

## Context
Earlier docs treated every student field (name, age, class) as highly sensitive: encrypted roster, legal name vs display name,
no full names on the projector. The project owner clarified the real data:
- The teacher's import file only holds **name, age and class** of students. This is ordinary class information that is
  already visible to everyone in the classroom. Heavy protection adds cost and friction without matching risk.
- What must be protected is **accounts**: teacher accounts, school-admin accounts and student accounts (credentials and sessions).

## Decision
| Class | Contents | Level |
|---|---|---|
| **S1 Accounts** | passwords, student PINs / picture passwords, hashes, session and refresh tokens, recovery codes, MFA secrets, login emails/phones, API keys, live class invite codes | **High** — SECURITY-PRIVACY §9, spec `openspec/specs/accounts/spec.md` |
| **S2 Class data** | name, age, class, team, avatar, scores, call history | **Internal** — shown on Stage and Console; stored normally; no field-level encryption |
| S3 Content | question sets, lesson plans | Internal |
| S4 Ops | errors, performance | Low; never contains S1 |

Kept on purpose (cheap, avoids real harm): real rosters are not committed to Git, not sent to analytics or third-party services,
not readable by AI coding agents (`data/real/` is denied in `.rulesync/permissions.jsonc`; tests use `06-testing/40-fixtures/synthetic/`).
Teacher private notes, if the feature exists, stay on the Console.

Dropped: roster encryption at rest, encrypted backup as a requirement (now optional), `legalName`/`displayName` split as a rule,
"never show full names on Stage". Showing a short name stays the **default for readability** at 6–8 m; teachers can switch to full names.

## Consequences
+ Simpler storage and import; teachers can export/import a class as plain JSON/XLSX.
+ Security effort concentrates on login, sessions, password/PIN reset and role checks — where account takeover would actually hurt.
− Name + age of a child is still personal data under Law 91/2025/QH15: basic duties remain (clear purpose, deletion at term end,
  notice to school/parents). Legal review is still listed in STATE.md, but its scope is smaller.
− `05-source/shared/contracts` comment on `StudentPublic` ("never contains legal name") is now stricter than policy; harmless, revisit at the next contract version.

## Revisit when
The import starts to include more fields (address, parent phone, photos, health/learning-difficulty notes) — those return to a higher class.
