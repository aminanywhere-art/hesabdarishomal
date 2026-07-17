import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

code = code.replace(
    'balances.get(tx.debitAccountId)!.debit += tx.amount;',
    'balances.get(tx.debitAccountId)!.debit += (tx.amount || 0);'
)
code = code.replace(
    'balances.get(tx.creditAccountId)!.credit += tx.amount;',
    'balances.get(tx.creditAccountId)!.credit += (tx.amount || 0);'
)

with open('src/App.tsx', 'w') as f:
    f.write(code)
