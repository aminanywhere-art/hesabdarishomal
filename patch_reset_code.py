import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace('setNewLedgerName("");\n      setLedgerId("");', 'setNewLedgerName("");\n      setNewLedgerCode("");\n      setLedgerId("");')

with open('src/App.tsx', 'w') as f:
    f.write(content)
