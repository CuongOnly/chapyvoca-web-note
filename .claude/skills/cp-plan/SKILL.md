---
name: cp-plan
description: >-
  Step 1 of the ClassPlay workflow — turn a request into an OpenSpec proposal
  with 2-3 options and a chosen approach. Use after cp-do classifies a request
  as M or L.
---
# cp-plan — phương án
Read at most: root AGENTS.md, 00-bootstrap/STATE.md, `pnpm spec:list` output, the 1–2 specs the request touches, `pnpm repo:map <area>`.
1. Create the change with `openspec-propose` (kebab-case id, verb first: `add-radar-spotlight`).
2. In `proposal.md` add a section **Options**: 2–3 approaches, one line each with cost, risk, reuse of existing modules.
   Mark the chosen one and why. Keep "Out of scope" explicit. ≤ 400 words.
3. Size L or touches contracts/accounts/data layer → ask the user to approve; otherwise continue with `cp-design`.
Do not open source files beyond headers in this step.
