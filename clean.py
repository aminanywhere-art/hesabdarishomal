import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Just remove all multiple definitions and redefine once
def_pattern = r'  const deleteTransactionFn =[\s\S]*?  const editTransactionFn =[\s\S]*?window\.scrollTo\(\{ top: 0, behavior: "smooth" \}\);\s*\}\s*\};\s*'

code = re.sub(def_pattern, "", code)

# also remove old if they exist
old_handle_delete_tx = r'''  const handleDeleteTx = \(id: string\) => \{.*?deleteTransaction\(db, id\);.*?setDb\(getDB\(\)\);.*?  \};'''
code = re.sub(old_handle_delete_tx, "", code, flags=re.DOTALL)

old_handle_edit_tx = r'''  const handleEditTx = \(id: string\) => \{.*?window\.scrollTo\(\{ top: 0, behavior: "smooth" \}\);.*?\}[\s\S]*?  \};'''
code = re.sub(old_handle_edit_tx, "", code, flags=re.DOTALL)


funcs_to_add = """  const deleteTransactionFn = (id: string) => {
    if (window.confirm("آیا از حذف این تراکنش مطمئن هستید؟")) {
      const newDb = { ...db, transactions: (db.transactions || []).filter(t => t.id !== id) };
      localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
      setDb(newDb);
    }
  };

  const editTransactionFn = (id: string) => {
    const tx = (db.transactions || []).find((t) => t.id === id);
    if (tx) {
      setTxTab(tx.type);
      setTxAmount(tx.amount.toString());
      setTxDebitId(tx.debitAccountId);
      setTxCreditId(tx.creditAccountId);
      setTxDescription(tx.description || "");
      setEditingTxId(tx.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

"""

code = code.replace("  const handleTxSubmit =", funcs_to_add + "  const handleTxSubmit =")

with open('src/App.tsx', 'w') as f:
    f.write(code)
