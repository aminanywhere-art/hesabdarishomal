import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_save = """  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupId || !db) return;

    if (selectedSubsidiaryId && newTafsiliName.trim()) {
      if (!db.tafsilis) db.tafsilis = [];
      db.tafsilis.push({
        id: `TAF-${Date.now()}`,
        subsidiaryId: selectedSubsidiaryId,
        name: newTafsiliName.trim()
      });
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb({ ...db });
      setNewTafsiliName("");
      setSuccessMsg("تفصیلی با موفقیت ثبت شد!");
      setTimeout(() => setSuccessMsg(""), 3000);
      return;
    }

    if (!subName.trim()) return;

    if (editingSubId) {
      db.subsidiaries = db.subsidiaries.map((sub) =>
        sub.id === editingSubId
          ? { ...sub, name: subName.trim(), ledgerId: ledgerId }
          : sub,
      );
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setEditingSubId(null);
    } else {
      let finalLedgerId = ledgerId;
      if (ledgerId === "NEW") {
        if (!newLedgerName.trim()) return;
        finalLedgerId = addLedger(db, groupId as GroupId, newLedgerName.trim());
      } else if (!ledgerId) {
        return;
      }
      addSubsidiary(db, finalLedgerId, subName.trim());
    }
    setDb({ ...db });
    setSubName("");
    setLedgerId("");
    setNewLedgerName("");
    setSuccessMsg("آیتم با موفقیت ثبت شد!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };"""

new_save = """  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupId || !db) return;

    if (selectedSubsidiaryId && newTafsiliName.trim()) {
      if (!db.tafsilis) db.tafsilis = [];
      db.tafsilis.push({
        id: `TAF-${Date.now()}`,
        subsidiaryId: selectedSubsidiaryId,
        name: newTafsiliName.trim()
      });
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb(getDB());
      setNewTafsiliName("");
      setSuccessMsg("تفصیلی با موفقیت ثبت شد!");
      setTimeout(() => setSuccessMsg(""), 3000);
      return;
    }

    if (!subName.trim()) return;

    if (editingSubId) {
      db.subsidiaries = db.subsidiaries.map((sub) =>
        sub.id === editingSubId
          ? { ...sub, name: subName.trim(), ledgerId: ledgerId }
          : sub,
      );
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setEditingSubId(null);
    } else {
      let finalLedgerId = ledgerId;
      if (ledgerId === "NEW") {
        if (!newLedgerName.trim()) return;
        finalLedgerId = addLedger(db, groupId as GroupId, newLedgerName.trim());
      } else if (!ledgerId) {
        return;
      }
      addSubsidiary(db, finalLedgerId, subName.trim());
    }
    setDb(getDB());
    setSubName("");
    setLedgerId("");
    setNewLedgerName("");
    setSuccessMsg("آیتم با موفقیت ثبت شد!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };"""

content = content.replace(old_save, new_save)

with open('src/App.tsx', 'w') as f:
    f.write(content)
