import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

print("groupLedgers filter:", re.search(r"const groupLedgers = .*?;", content).group(0))
print("subs filter:", re.search(r"const subs = .*?;", content).group(0))
print("tafsilis filter:", re.search(r"const tafsilis = .*?;", content).group(0))

