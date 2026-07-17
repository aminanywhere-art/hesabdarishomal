import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Replace handleEditSubAccount body
old_edit = r'const handleEditSubAccount = \(id: string\) => \{.*?window\.scrollTo\(\{ top: 0, behavior: "smooth" \}\);\s*\}\s*\}\s*\};'
new_edit = '''const handleEditSubAccount = (sub: any) => {
    setEditingSubId(sub.id);
    setSubName(sub.name);
    setLedgerId(sub.ledgerId);
    const ledger = db?.ledgers.find((l) => l.id === sub.ledgerId);
    if (ledger) {
      setGroupId(ledger.groupId);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };'''
code = re.sub(old_edit, new_edit, code, flags=re.DOTALL)

# Replace handleDeleteSubAccount body
old_del = r'const handleDeleteSubAccount = \(id: string\) => \{.*?\}\s*\};'
new_del = '''const handleDeleteSubAccount = (subId: string) => {
    if (window.confirm("آیا از حذف این حساب مطمئن هستید؟")) {
      if (db) {
        db.subsidiaries = db.subsidiaries.filter(sub => sub.id !== subId);
        localStorage.setItem("gl_business_db", JSON.stringify(db));
        setDb({ ...db });
      }
    }
  };'''
code = re.sub(old_del, new_del, code, flags=re.DOTALL)

with open('src/App.tsx', 'w') as f:
    f.write(code)
