import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Fix handleTxSubmit
old_submit = """    if (editingTxId) {
      updateTransaction(
        db,
        editingTxId,
        txTab,
        Number(txAmount),
        txDebitId,
        txCreditId,
        txDescription.trim(),
      );
    } else {
      addTransaction(
        db,
        txTab,
        Number(txAmount),
        txDebitId,
        txCreditId,
        txDescription.trim(),
      );
    }"""

new_submit = """    if (editingTxId) {
      updateTransaction(
        db,
        editingTxId,
        txTab,
        Number(txAmount.toString().replace(/,/g, "")),
        txDebitId,
        txCreditId,
        txDescription.trim(),
      );
    } else {
      addTransaction(
        db,
        txTab,
        Number(txAmount.toString().replace(/,/g, "")),
        txDebitId,
        txCreditId,
        txDescription.trim(),
      );
    }"""

code = code.replace(old_submit, new_submit)

# 2. Fix t.amount.toLocaleString() in the two places
code = code.replace("{t.amount.toLocaleString()}", "{(t.amount || 0).toLocaleString()}")

with open('src/App.tsx', 'w') as f:
    f.write(code)
