import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Remove single line comments except those containing important directives if any
code = re.sub(r'\s*//.*', '', code)

# Remove empty lines
code = re.sub(r'\n\s*\n', '\n', code)

with open('src/App.tsx', 'w') as f:
    f.write(code)
