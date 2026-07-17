import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Remove comments
code = re.sub(r'//.*', '', code)

# Remove excessive whitespace but keep newlines
code = re.sub(r'[ \t]+', ' ', code)
code = re.sub(r'\n ', '\n', code)
code = re.sub(r'\n{2,}', '\n', code)

with open('src/App.compressed.tsx', 'w') as f:
    f.write(code)
