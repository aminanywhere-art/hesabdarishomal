import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace('disabled={!groupId || !subName}', 'disabled={!groupId || (!subName && !(selectedSubsidiaryId && newTafsiliName))}')

with open('src/App.tsx', 'w') as f:
    f.write(content)

