import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Remove single line comments
code = re.sub(r'//.*', '', code)

# Remove multiple spaces
code = re.sub(r' {2,}', ' ', code)

# Remove empty lines
code = re.sub(r'\n\s*\n', '\n', code)

with open('src/App.min.tsx', 'w') as f:
    f.write(code)
