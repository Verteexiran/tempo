content = "[\n  \"ms-python.python\",\n  \"charliermarsh.ruff\",\n  \"esbenp.prettier-vscode\",\n  \"dbaeumer.vscode-eslint\",\n  \"saoudrizwan.claude-dev\"\n]"

with open('E:/Tempo/.vscode/extensions.json', 'w', encoding='utf-8') as f:
    f.write(content)
print(".vscode/extensions.json created successfully")