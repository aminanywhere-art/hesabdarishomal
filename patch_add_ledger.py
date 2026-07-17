import re

with open('src/db.ts', 'r') as f:
    content = f.read()

content = content.replace(
    "export const addLedger = (db: GL_Business_DB, groupId: 1|2|3|4|5, name: string): string => {",
    "export const addLedger = (db: GL_Business_DB, groupId: 1|2|3|4|5, name: string, code?: string): string => {"
)
content = content.replace(
    "const newLedger: Ledger = { id, groupId: Number(groupId) as any, name };",
    "const newLedger: Ledger = { id, groupId: Number(groupId) as any, name, code };"
)

with open('src/db.ts', 'w') as f:
    f.write(content)
