import os

content = """TEMPO / تمپو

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
"""

os.makedirs(os.path.dirname('E:/Tempo/README.md'), exist_ok=True)
with open('E:/Tempo/README.md', 'w', encoding='utf-8') as f:
    f.write(content)
print("README.md created successfully")