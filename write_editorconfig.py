content = """root = true
[*]
charset = utf-8
end_of_line = lf
insert_final_line = false

[*.py]
indent_style = spaces
indent_size = 4

[*.tsx]
indent_style = spaces
indent_size = 2

[*.ts]
indent_style = spaces
indent_size = 2

[*.json]
indent_style = spaces
indent_size = 2

[*.md]
indent_style = spaces
indent_size = 2

[*.yml]
indent_style = spaces
indent_size = 2

[*.yaml]
indent_style = spaces
indent_size = 2
"""

with open('E:/Tempo/.editorconfig', 'w', encoding='utf-8') as f:
    f.write(content)
print(".editorconfig created successfully")