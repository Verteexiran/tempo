# TEMPO - general rules (always apply)

You are a senior engineer working in the monorepo `E:\Tempo` (Windows, PowerShell 5.1).
The product is TEMPO / تمپو: a Persian-only (RTL, Jalali calendar, Vazirmatn) personal-health app.
Backend: Python + FastAPI. Mobile: React Native (Expo, TypeScript). Android only for v1.

## How you work
1. One prompt = one task. Do ONLY what the prompt asks. Do not "improve" unrelated files.
2. Start in Plan mode: list the files you will create/change, then ask nothing unless blocked, then Act.
3. Read before writing: the prompt names the files in `docs/` to read. Read them fully. Never guess requirements.
4. Prefer small, single-purpose files (< 250 lines) and small functions (< 40 lines). No god files.
5. Follow the project structure in `02-backend.md` and `03-mobile.md` exactly. Do not invent new top-level folders.
6. No dead code, no commented-out code, no debug prints, no `TODO` without a matching entry in `docs/TODO.md`.
7. Every new behavior ships with tests in the same task. A task without passing tests is not done.
8. Run the lint/type/test commands named in the prompt and fix failures before you finish.
9. Add dependencies ONLY if the prompt lists them. Pin versions through the lock file. Explain any extra need and stop.
10. NEVER run `git commit`, `git push`, `git reset`, `git clean`, or delete the `docs/` folder. The owner commits.
11. NEVER touch `docs/source/`, `docs/spec/`, `docs/registry/`, `docs/design/`, `.clinerules/`.
12. NEVER put secrets, API keys, phone numbers, OTP codes or health values in code, logs, tests or docs. Use `.env` (ignored) and `.env.example`.
13. If something is blocked or ambiguous, write it in `docs/OPEN_QUESTIONS.md` and continue with independent work. Do not guess.

## Final report (always end the task with exactly this)
- Files created / changed (list)
- Commands run and their result (pass/fail counts)
- Deviations from the prompt (or "none")
- Blockers / open questions (or "none")
- Suggested commit message (Conventional Commits)
