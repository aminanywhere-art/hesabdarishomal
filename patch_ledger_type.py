import re

with open('src/types.ts', 'r') as f:
    content = f.read()

content = content.replace("export interface Ledger {\n  id: string;\n  groupId: GroupId;\n  name: string;\n}", "export interface Ledger {\n  id: string;\n  groupId: GroupId;\n  name: string;\n  code?: string;\n}")

with open('src/types.ts', 'w') as f:
    f.write(content)
