import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

for func in ['handleSaveAccount', 'handleDeleteSubAccount', 'handleEditSubAccount']:
    # very naive regex to find function bodies
    match = re.search(r'const ' + func + r' = .*?\{.*?\n  \};', code, re.DOTALL)
    if match:
        print(match.group(0))
        print("---")
