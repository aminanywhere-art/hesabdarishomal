import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Remove newlines between JSX tags
code = re.sub(r'>\s+<', '><', code)
# Replace multiple spaces with a single space
code = re.sub(r' {2,}', ' ', code)

with open('src/App.super_compact.tsx', 'w') as f:
    f.write(code)
