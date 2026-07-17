import re

with open('src/db.ts', 'r') as f:
    content = f.read()

content = content.replace(
    '    products: [],\n    invoices: []\n  };',
    '    products: [],\n    invoices: [],\n    purchaseInvoices: []\n  };'
)

with open('src/db.ts', 'w') as f:
    f.write(content)
