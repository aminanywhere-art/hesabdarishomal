import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

code = code.replace(
    'setTxAmount(tx.amount.toString());',
    'setTxAmount(tx.amount ? tx.amount.toString() : "");'
)

with open('src/App.tsx', 'w') as f:
    f.write(code)
