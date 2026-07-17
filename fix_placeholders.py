import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Replace getDynamicPlaceholder with getPlaceholderExample
old_placeholder_func = """  const getDynamicPlaceholder = () => {
    if (groupId === 1) {
      const selectedLedger = db.ledgers.find((l) => l.id === ledgerId);
      const name = selectedLedger?.name || newLedgerName || "";
      if (name.includes("نقد") || name.includes("صندوق")) {
        return "مثلاً: دخل مغازه، گاوصندوق";
      }
      if (name.includes("بانک") || name.includes("کارتخوان")) {
        return "مثلاً: کارتخوان ملت، حساب سیبا";
      }
      if (name.includes("مشتری") || name.includes("طلب")) {
        return "مثلاً: علی احمدی (عمده‌فروش)، طلب از شرکت X";
      }
      if (name.includes("موجودی") || name.includes("کالا")) {
        return "مثلاً: موجودی نوشابه، قطعات یدکی";
      }
    }
    if (groupId === 2) return "مثلاً: بدهی به حسن آقا، وام بانک ملی";
    if (groupId === 5) return "مثلاً: قبض برق، اجاره مغازه، حقوق کارگر";
    if (groupId === 4) return "مثلاً: فروش روزانه، درآمد تعمیرات";
    return "مثلاً: حقوق پایه";
  };"""

new_placeholder_func = """  const getPlaceholderExample = (groupId: number | string) => {
    switch(Number(groupId)) {
      case 1: return "مثلاً: بانک ملت، موجودی انبار، صندوق"; // داراییها
      case 2: return "مثلاً: بدهی به تامین‌کنندگان، وام بانکی"; // بدهیها
      case 3: return "مثلاً: سرمایه اولیه شرکا، سود انباشته"; // سرمایه
      case 4: return "مثلاً: فروش محصولات، دستمزد خدمات"; // درآمدها
      case 5: return "مثلاً: حقوق پرسنل، اجاره مغازه، قبض برق"; // هزینهها
      default: return "مثلاً: نام حساب جدید...";
    }
  };"""
code = code.replace(old_placeholder_func, new_placeholder_func)

# 2. Update newLedgerName input placeholder
old_ledger_input = """                    <input
                      type="text"
                      value={newLedgerName}
                      onChange={(e) => setNewLedgerName(e.target.value)}
                      placeholder="مثلاً: هزینه‌های پرسنل"
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                    />"""

new_ledger_input = """                    <input
                      type="text"
                      value={newLedgerName}
                      onChange={(e) => setNewLedgerName(e.target.value)}
                      placeholder={getPlaceholderExample(groupId)}
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                    />"""
code = code.replace(old_ledger_input, new_ledger_input)

# 3. Update subName input placeholder
old_sub_input = """                    <input
                      type="text"
                      value={subName}
                      onChange={(e) => setSubName(e.target.value)}
                      placeholder={getDynamicPlaceholder()}
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                    />"""

new_sub_input = """                    <input
                      type="text"
                      value={subName}
                      onChange={(e) => setSubName(e.target.value)}
                      placeholder={getPlaceholderExample(groupId)}
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                    />"""
code = code.replace(old_sub_input, new_sub_input)

with open('src/App.tsx', 'w') as f:
    f.write(code)

