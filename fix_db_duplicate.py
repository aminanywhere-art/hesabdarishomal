import re

with open('src/db.ts', 'r') as f:
    content = f.read()

content = content.replace("closedYears: [1401, 1402],\n    closedYears: [1401, 1402]", "closedYears: [1401, 1402]")

with open('src/db.ts', 'w') as f:
    f.write(content)
