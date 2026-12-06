TEMPO / تمپو

Personal Health Application - Persian-only Android Health App

Monorepo Layout:
- backend/ : Python + FastAPI service
- mobile/ : React Native + Expo + TypeScript
- docs/ : Project documentation and ADRs
- scripts/ : Build and utility scripts
- .github/ : GitHub Actions workflows

Documentation Organization:
- docs/spec/ : Screen specifications and flow definitions
- docs/design/ : Design language and tokens
- docs/registry/ : ID registries (screens, flows, actions, QA)
- docs/adr/ : Architecture Decision Records
- docs/ROADMAP.md : Phase-based development roadmap
- docs/TODO.md : Open tasks and items
- docs/OPEN_QUESTIONS.md : Open questions and decisions

How to Run:
- Backend: see backend/README.md
- Mobile: see mobile/README.md

## Local Backend Services

Copy `.env.example` to `.env` and replace the `CHANGE_ME` values. Then start PostgreSQL and Redis:

```powershell
.\scripts\dev-up.ps1
```

Run the backend locally or start the optional API container:

```powershell
.\scripts\backend-run.ps1
docker compose --profile api up -d --build
```

Stop the services:

```powershell
.\scripts\dev-down.ps1
```

Run backend lint, type, and test checks with `.\scripts\backend-verify.ps1`.
