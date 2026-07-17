import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_submit = """  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txAmount || !txDebitId || !txCreditId) return;

    const numericAmount = Number(txAmount.toString().replace(/,/g, ""));
    if (numericAmount <= 0 || isNaN(numericAmount)) {
      setTxError("لطفاً مبلغ معتبری وارد کنید.");
      return;
    }

    if (editingTxId) {
      updateTransaction(
        db,
        editingTxId,
        txTab,
        numericAmount,
        txDebitId,
        txCreditId,
        txDescription.trim(),
      );
      setEditingTxId(null);
    } else {
      addTransaction(
        db,
        txTab,
        numericAmount,
        txDebitId,
        txCreditId,
        txDescription.trim(),
      );
    }"""

new_submit = """  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txAmount || !txDebitId || !txCreditId) return;

    if ((db?.closedYears || []).includes(Number(txYear))) {
      alert(`⛔ عملیات غیرمجاز: سال مالی ${txYear} بسته شده است. امکان ثبت یا ویرایش سند در این سال وجود ندارد.`);
      return;
    }

    const numericAmount = Number(txAmount.toString().replace(/,/g, ""));
    if (numericAmount <= 0 || isNaN(numericAmount)) {
      setTxError("لطفاً مبلغ معتبری وارد کنید.");
      return;
    }

    if (editingTxId) {
      updateTransaction(
        db,
        editingTxId,
        txTab,
        numericAmount,
        txDebitId,
        txCreditId,
        txDescription.trim(),
        `${txYear}/${txMonth}/${txDay}`
      );
      setEditingTxId(null);
    } else {
      addTransaction(
        db,
        txTab,
        numericAmount,
        txDebitId,
        txCreditId,
        txDescription.trim(),
        `${txYear}/${txMonth}/${txDay}`
      );
    }"""

content = content.replace(old_submit, new_submit)

with open('src/App.tsx', 'w') as f:
    f.write(content)
