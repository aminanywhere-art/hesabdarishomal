import re

with open('src/types.ts', 'r') as f:
    content = f.read()

content = content.replace('date: number;', 'date: number | string;')
content = content.replace('  tafsilis?: Tafsili[];', '  tafsilis?: Tafsili[];\n  closedYears?: number[];')

with open('src/types.ts', 'w') as f:
    f.write(content)
