import re

with open('src/types.ts', 'r') as f:
    content = f.read()

content = content.replace(
    '  price: number;\n}',
    '  price: number;\n  stock?: number;\n}'
)

content = content.replace(
    '  invoices?: Invoice[];\n}',
    '  invoices?: Invoice[];\n  purchaseInvoices?: Invoice[];\n}'
)

with open('src/types.ts', 'w') as f:
    f.write(content)
