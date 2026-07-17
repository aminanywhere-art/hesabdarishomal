import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

code = code.replace("t.amount.toLocaleString()", "(t.amount || 0).toLocaleString()")

with open('src/App.tsx', 'w') as f:
    f.write(code)
