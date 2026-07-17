import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Update deleteTransactionFn
old_delete_tx = r'''  const deleteTransactionFn = \(id: string\) => \{.*?if \(window.confirm\("آیا از حذف این تراکنش مطمئن هستید؟"\)\) \{.*?const newDb = \{.*?\.\.\.db,.*?transactions: \(db.transactions \|\| \[\]\).filter\(\(t\) => t.id !== id\),.*?\};.*?localStorage.setItem\("GL_Business_DB", JSON.stringify\(newDb\)\);.*?setDb\(newDb\);.*?\}[\s\S]*?\};'''
new_delete_tx = """  const deleteTransactionFn = (id: string) => {
    if (!db) return;
    const newDb = {
      ...db,
      transactions: (db.transactions || []).filter((t) => t.id !== id),
    };
    localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
    setDb(newDb);
  };"""
code = re.sub(old_delete_tx, new_delete_tx, code, flags=re.DOTALL)

with open('src/App.tsx', 'w') as f:
    f.write(code)
