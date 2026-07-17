with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace('                  type="submit"\n                  disabled={!groupId || (!subName && !(selectedSubsidiaryId && newTafsiliName))}', '                <button\n                  type="submit"\n                  disabled={!groupId || (!subName && !(selectedSubsidiaryId && newTafsiliName))}')

with open('src/App.tsx', 'w') as f:
    f.write(content)
