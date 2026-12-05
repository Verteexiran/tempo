content = """.venv/
__pycache__/
.pytest_cache/
.mypy_cache/
.ruff_cache/
coverage/

node_modules/
.expo/
dist/

mobile/android/
mobile/ios/

# Environment files - exclude .env and .env.* but NOT .env.example
.env*
!.env.example

# IDE - exclude .vscode but NOT extensions.json
.vscode/
!extensions.json
/.idea

# Log files
*.log

# OS generated
.DS_Store
Thumbs.db
"""

with open('E:/Tempo/.gitignore', 'w', encoding='utf-8') as f:
    f.write(content)
print(".gitignore created successfully")