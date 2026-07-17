import re

with open('src/db.ts', 'r') as f:
    content = f.read()

content = content.replace('const newLedger: Ledger = { id, groupId, name };', 'const newLedger: Ledger = { id, groupId: Number(groupId) as any, name };')

with open('src/db.ts', 'w') as f:
    f.write(content)

