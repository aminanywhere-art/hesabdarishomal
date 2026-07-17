import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_code = '''  const handleDeleteSubAccount = (subId: string) => {
    if (db) {
      db.subsidiaries = db.subsidiaries.filter((sub) => sub.id !== subId);
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb({ ...db });
    }
  };'''

new_code = '''  const handleDeleteSubAccount = (subId: string) => {
    if (db) {
      db.subsidiaries = db.subsidiaries.filter((sub) => sub.id !== subId);
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb({ ...db });
    }
  };

  const handleEditLedger = (ledger: any) => {
    setEditingLedgerId(ledger.id);
    setGroupId(ledger.groupId);
    setLedgerId("NEW");
    setNewLedgerName(ledger.name);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteLedger = (id: string) => {
    if (db) {
      db.ledgers = db.ledgers.filter((l) => String(l.id) !== String(id));
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb({ ...db });
    }
  };

  const handleEditTafsili = (t: any) => {
    setEditingTafsiliId(t.id);
    const sub = db?.subsidiaries.find(s => String(s.id) === String(t.subsidiaryId));
    if (sub) {
      const ledger = db?.ledgers.find(l => String(l.id) === String(sub.ledgerId));
      if (ledger) {
        setGroupId(ledger.groupId);
        setLedgerId(ledger.id);
        setSelectedSubsidiaryId(sub.id);
        setNewTafsiliName(t.name);
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteTafsili = (id: string) => {
    if (db) {
      db.tafsilis = (db.tafsilis || []).filter((t) => String(t.id) !== String(id));
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb({ ...db });
    }
  };'''

content = content.replace(old_code, new_code)

with open('src/App.tsx', 'w') as f:
    f.write(content)
