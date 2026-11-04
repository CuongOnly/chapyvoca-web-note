---
name: cp-build
description: >-
  Step 4 of the ClassPlay workflow — implement the tasks in tasks.md, only in
  the listed files, until the tests from cp-test pass. Use after cp-test.
---
# cp-build — code
- Boilerplate first via generators: `pnpm new game|feature|module|api-fn <name>` (zero tokens).
- Edit only files under **Files**. Need another file → stop, add it to tasks.md, say why.
- Work task by task; after each group run its check (`pnpm test -- <pattern>`), show only the last 30 lines on failure.
- Keep files ≤ 300 lines, functions ≤ 40 lines; update the file header (@purpose/@exports) when the API changes.
- Meet every ID in the file's `@standards` header; use the ALG implementation that already exists before writing new logic.
- Tick each task in tasks.md as it passes. No refactors outside the change.
