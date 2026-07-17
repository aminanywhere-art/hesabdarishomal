import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Add state
state_code = "  const [reviewLevel, setReviewLevel] = useState<'group' | 'ledger' | 'moein' | 'tafsili'>('tafsili');"
content = content.replace("  const [showAccountReview, setShowAccountReview] = useState(false);", "  const [showAccountReview, setShowAccountReview] = useState(false);\n" + state_code)


# 2. Update header and dashboard
# We need to add the button to the header
header_btn_code = """          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowAccountReview(true)} 
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-3 py-2 sm:px-4 rounded-xl backdrop-blur-md transition-all border border-white/10 shadow-sm text-sm font-bold"
            >
              <span className="text-lg">📊</span>
              <span className="hidden sm:inline">مرور حساب‌ها</span>
            </button>
            <button
              onClick={() => setIsProfileModalOpen(true)}"""

content = content.replace("""          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsProfileModalOpen(true)}""", header_btn_code)

# Remove the button from the dashboard
content = content.replace("""              <button onClick={() => setShowAccountReview(true)} className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all">
                📊 مرور جامع حساب‌ها (ترازنامه درختی)
              </button>""", "")

# 3. Update the modal
old_modal_start = "{/* مودال مرور جامع حسابها */}"
old_modal_regex = r"\{\/\* مودال مرور جامع حسابها \*\/\}.*?\}\)\}\s*<\/div>\s*\)\;\s*\}$"

new_modal_code = """{/* مودال مرور جامع حسابها با فیلتر سطوح */}
      {showAccountReview && (
        <div className="fixed inset-0 bg-slate-900/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-5 w-full max-w-3xl shadow-2xl relative max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-4 border-b">
              <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
                📊 مرور جامع حساب‌ها
              </h3>
              <button onClick={() => setShowAccountReview(false)} className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl font-bold transition-colors">بستن ✕</button>
            </div>

            {/* تب‌های انتخاب سطح گزارش */}
            <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-4 text-sm font-medium shrink-0 shadow-inner">
              {[
                { id: 'group', label: 'گروه' },
                { id: 'ledger', label: 'کل' },
                { id: 'moein', label: 'معین' },
                { id: 'tafsili', label: 'تفصیلی' }
              ].map(lvl => (
                <button
                  key={lvl.id}
                  onClick={() => setReviewLevel(lvl.id as any)}
                  className={`flex-1 py-2.5 rounded-xl transition-all ${reviewLevel === lvl.id ? 'bg-white shadow-md text-indigo-700 font-bold scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto pr-2 space-y-4 rounded-xl">
              {[1, 2, 3, 4, 5].map(groupId => {
                const groupNames = { 1: 'دارایی‌ها', 2: 'بدهی‌ها', 3: 'سرمایه', 4: 'درآمدها', 5: 'هزینه‌ها' };
                const groupLedgers = (db?.ledgers || []).filter(l => Number(l.groupId) === groupId);
                if (groupLedgers.length === 0) return null;

                // محاسبه سرجمع‌ها
                let groupTotalBalance = 0;
                const ledgersData = groupLedgers.map(ledger => {
                  const subs = (db?.subsidiaries || []).filter(s => s.ledgerId === ledger.id);
                  let ledgerTotal = 0;
                  const subsData = subs.map(sub => {
                    let debit = 0; let credit = 0;
                    (db?.transactions || []).forEach(tx => {
                      if (tx.debitAccountId === sub.id) debit += Number(tx.amount);
                      if (tx.creditAccountId === sub.id) credit += Number(tx.amount);
                    });
                    let balance = (groupId === 1 || groupId === 5) ? debit - credit : credit - debit;
                    ledgerTotal += balance;
                    return { ...sub, balance };
                  });
                  groupTotalBalance += ledgerTotal;
                  return { ...ledger, ledgerTotal, subsData };
                });

                return (
                  <div key={groupId} className="border-2 border-slate-100 rounded-2xl p-4 bg-slate-50 shadow-sm">
                    <div className={`flex justify-between items-center ${reviewLevel !== 'group' ? 'mb-4 border-b border-indigo-100 pb-3' : ''}`}>
                      <h4 className="font-bold text-lg text-indigo-800 flex items-center gap-2">
                        <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded text-sm">گروه</span>
                        {groupNames[groupId as keyof typeof groupNames]}
                      </h4>
                      <span className={`font-mono font-bold text-lg ${groupTotalBalance === 0 ? 'text-slate-400' : groupTotalBalance > 0 ? 'text-green-600' : 'text-red-500'}`} dir="ltr">
                        {groupTotalBalance.toLocaleString()}
                      </span>
                    </div>

                    {reviewLevel !== 'group' && (
                      <div className="space-y-3">
                        {ledgersData.map(ledger => (
                          <div key={ledger.id} className="bg-white p-3 rounded-xl shadow-sm border border-slate-200">
                            <div className={`flex justify-between items-center ${reviewLevel === 'moein' || reviewLevel === 'tafsili' ? 'mb-3 border-b border-dashed pb-2' : ''}`}>
                              <h5 className="font-bold text-slate-700 flex items-center gap-2">
                                <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-xs">کل</span>
                                {ledger.name}
                              </h5>
                              <span className="font-mono font-bold text-slate-700" dir="ltr">{ledger.ledgerTotal.toLocaleString()}</span>
                            </div>

                            {(reviewLevel === 'moein' || reviewLevel === 'tafsili') && (
                              <div className="space-y-2 mt-2">
                                {ledger.subsData.map(sub => (
                                  <div key={sub.id} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg text-sm hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200">
                                    <span className="text-slate-600 font-medium flex items-center gap-2">
                                      <span className={`px-2 py-0.5 rounded text-[10px] ${reviewLevel === 'tafsili' ? 'bg-blue-50 text-blue-500' : 'bg-slate-200 text-slate-600'}`}>
                                        {reviewLevel === 'tafsili' ? 'تفصیلی' : 'معین'}
                                      </span>
                                      {sub.name}
                                    </span>
                                    <span className={`font-mono font-bold ${sub.balance === 0 ? 'text-slate-400' : sub.balance > 0 ? 'text-green-600' : 'text-red-500'}`} dir="ltr">
                                      {sub.balance.toLocaleString()}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}"""

content = re.sub(old_modal_regex, new_modal_code, content, flags=re.DOTALL)

with open('src/App.tsx', 'w') as f:
    f.write(content)

