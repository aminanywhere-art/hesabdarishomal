import re

with open('src/db.ts', 'r') as f:
    content = f.read()

old_init = """    closedYears: [1401, 1402],
    tafsilis: []
  };"""

new_init = """    closedYears: [1401, 1402],
    tafsilis: [],
    products: [],
    invoices: []
  };"""

content = content.replace(old_init, new_init)

with open('src/db.ts', 'w') as f:
    f.write(content)
