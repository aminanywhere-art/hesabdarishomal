import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Replace 4 spaces with 2 spaces
code = code.replace('    ', '  ')
# Remove single line comments
code = re.sub(r'\s*//.*', '', code)
# Remove empty lines
code = re.sub(r'\n\s*\n', '\n', code)

with open('src/App.final.tsx', 'w') as f:
    f.write(code)
