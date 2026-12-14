# Instructions for Copilot agent (TEMPO)

Follow the rules in `.clinerules/` (especially `03-mobile.md`, `04-tempo-domain.md`, `05-hygiene.md` and `06-verify.md`). They apply to every agent, not only Cline.

The verification gate is mandatory: run `powershell -ExecutionPolicy Bypass -File E:\Tempo\scripts\m.ps1` and iterate until it prints GREEN. Paste its last output in your final message. Never write files through shell redirects, never leave scratch files, never edit config files unless the task names them, do not commit.