# Hygiene rules
- Never create helper or scratch scripts (*.py, *.bat, *.cmd) or output dumps (*.txt, *.log) inside the repository.
- Write files with the editor/file tools. Never generate a python script whose job is to write other files.
- If you need command output for debugging, redirect it to $env:TEMP, never into the repo.
- Run only simple single commands. Never start nested shells (no `powershell -ExecutionPolicy ...` inside a command).
- One module per concern: search before creating a file; never duplicate a module (for example middleware lives only in app/core).
- Delete dead code: a module that nothing imports and no test covers must be removed.
- Before finishing run `git status --short` and list any unexpected file in your report.
