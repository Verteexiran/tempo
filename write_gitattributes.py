content = """* text=auto eol=lf
# Binary rules for mobile/health assets
*.ttf binary
*.png binary
*.jpg binary
*.jpeg binary
*.zip binary
*.gz binary
*.pdf binary
"""

with open('E:/Tempo/.gitattributes', 'w', encoding='utf-8') as f:
    f.write(content)
print(".gitattributes created successfully")