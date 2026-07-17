import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace('\nexport default App;', '')

with open('src/App.tsx', 'w') as f:
    f.write(content)

