# 06 - Verification gate (read before finishing ANY task)

- Before you finish, run in the terminal: `powershell -ExecutionPolicy Bypass -File E:\Tempo\scripts\m.ps1`
  A task is NOT done until it prints `GREEN`. If it prints `RED`, fix the code and run it again (max 5 rounds), then stop and report the last output.
- Fix the code, never the checks: do not weaken, skip or delete tests, do not add eslint-disable or ts-ignore to silence a rule, do not change thresholds.
- Your final message must contain the last m.ps1 output verbatim. Do not claim success without it.
- Never write files with shell commands (Set-Content, Out-File, tee, `>`, `>>`, echo). Use the editor tools only, UTF-8 without BOM.
- Never create `.log`, `.out`, `.tmp` or scratch files. Read command output in the terminal instead.
- Do not modify config files (package.json, package-lock.json, tsconfig.json, jest.config.js, babel.config.js, metro.config.js, app.config.ts, .eslintrc.cjs, .prettierrc, .npmrc) unless the task names them explicitly. Do not add dependencies unless the task says so.
- Persian text is typed literally only in `src/i18n/fa.ts`. After editing it, read the file back and confirm the Persian is intact (no garbled Latin letters inside Persian words, for example an O with a stroke, a U with a grave accent, or an A with a tilde).
- Tests: no `require()`; use ES imports and `jest.mock` / `jest.requireMock`. React Native Testing Library v14 is async: `await render(...)`, `await fireEvent.press(...)`, `await act(async () => {...})`.
- Do not commit or push. The user saves with `m.ps1 -Save "message"`.
## Completion rule (mandatory, overrides other rules)
- Before any completion message, run: Set-Location E:\Tempo; powershell -ExecutionPolicy Bypass -File E:\Tempo\scripts\m.ps1
- Only if its last line starts with GREEN may you say the task is complete.
- Otherwise the first line of your reply must be NOT COMPLETE, followed by the verbatim output. Do not use attempt_completion to report success.
- Errors in test files are real failures. Never call a failure pre-existing, minor or unrelated.
- Never restore or revert a file to hide a failure. Never weaken, skip or delete tests.
