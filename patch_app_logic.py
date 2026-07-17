import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_edit = """    if (editingLedgerId && newLedgerName.trim()) {
      db.ledgers = db.ledgers.map(l => 
        String(l.id) === String(editingLedgerId) ? { ...l, name: newLedgerName.trim(), groupId } : l
      );"""

new_edit = """    if (editingLedgerId && newLedgerName.trim()) {
      if (newLedgerCode) {
        const isCodeDuplicate = (db?.ledgers || []).some(l => String(l.id) !== String(editingLedgerId) && String(l.code) === String(newLedgerCode));
        if (isCodeDuplicate) {
          alert("⛔ خطای کدینگ: این کد حساب قبلاً تعریف شده است. لطفاً از کد دیگری استفاده کنید.");
          return;
        }
      }
      db.ledgers = db.ledgers.map(l => 
        String(l.id) === String(editingLedgerId) ? { ...l, name: newLedgerName.trim(), groupId, code: newLedgerCode } : l
      );"""

old_create = """      if (ledgerId === "NEW") {
        if (!newLedgerName.trim()) return;
        finalLedgerId = addLedger(db, groupId as GroupId, newLedgerName.trim());"""

new_create = """      if (ledgerId === "NEW") {
        if (!newLedgerName.trim()) return;
        if (newLedgerCode) {
          const isCodeDuplicate = (db?.ledgers || []).some(l => String(l.code) === String(newLedgerCode));
          if (isCodeDuplicate) {
            alert("⛔ خطای کدینگ: این کد حساب قبلاً تعریف شده است. لطفاً از کد دیگری استفاده کنید.");
            return;
          }
        }
        finalLedgerId = addLedger(db, groupId as GroupId, newLedgerName.trim(), newLedgerCode);"""

content = content.replace(old_edit, new_edit)
content = content.replace(old_create, new_create)

with open('src/App.tsx', 'w') as f:
    f.write(content)
