import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Replace 4 spaces with 2 spaces
code = code.replace('    ', '  ')

with open('src/App.compact.tsx', 'w') as f:
    f.write(code)
