content = """# TEMPO Documentation Index

This directory contains the documentation index for the TEMPO project.

## Links

- [Specification](./spec/00-global.md) - Full screen-by-screen specification
- [Registry](./registry/screens.json) - Screen IDs, Flow IDs, Action IDs, QA cases
- [Design Language](./design/design-language.md) - Visual tokens and styling
- [Prompts](./prompts/) - AI prompt templates and system instructions
- [ADRs](./adr/) - Architecture Decision Records
- [ROADMAP.md](./ROADMAP.md) - Phase-based development roadmap
- [TODO.md](./TODO.md) - Open tasks and items
- [OPEN_QUESTIONS.md](./OPEN_QUESTIONS.md) - Open questions and decisions
"""

with open('E:/Tempo/docs/README.md', 'w', encoding='utf-8') as f:
    f.write(content)
print("docs/README.md created successfully")