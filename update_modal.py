import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Add states
state_code = """  const [expandedReviewGroups, setExpandedReviewGroups] = useState<number[]>([]);
  const [expandedReviewLedgers, setExpandedReviewLedgers] = useState<string[]>([]);"""

content = content.replace("  const [showAccountReview, setShowAccountReview] = useState(false);", "  const [showAccountReview, setShowAccountReview] = useState(false);\n" + state_code)

# 2. Add lucide icons if not imported
if "ChevronDown," not in content and "ChevronDown" in content:
    pass # Already imported

# 3. Replace modal
old_modal_regex = r"\{\/\* مودال مرور جامع حسابها \*\/\}.*?\}\)\}\s*<\/div>\s*\)\;\s*\}$"

new_modal_code = """{/* مودال مرور جامع حسابها */}
      {showAccountReview && (
        <div className="fixed inset-0 bg-slate-900/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-2xl relative max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-4 border-b">
              <h3 className="font-bold text-xl text-slate-800">مرور جامع حساب‌ها (درختی)</h3>
              <button onClick={() => setShowAccountReview(false)} className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg font-bold transition-colors">بستن ✕</button>
            </div>

            <div className="overflow-y-auto pr-2 space-y-4">
              {[1, 2, 3, 4, 5].map(groupId => {
                const groupNames = { 1: 'دارایی‌ها', 2: 'بدهی‌ها', 3: 'سرمایه', 4: 'درآمدها', 5: 'هزینه‌ها' };
                const groupLedgers = (db?.ledgers || []).filter(l => Number(l.groupId) === groupId);
                if (groupLedgers.length === 0) return null;

                // پیش‌محاسبه سرجمع‌ها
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

                const isGroupExpanded = expandedReviewGroups.includes(groupId);

                return (
                  <div key={groupId} className="border border-slate-200 rounded-xl bg-slate-50 shadow-sm overflow-hidden transition-all">
                    <button 
                      onClick={() => setExpandedReviewGroups(prev => prev.includes(groupId) ? prev.filter(g => g !== groupId) : [...prev, groupId])}
                      className="w-full flex justify-between items-center p-4 hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`transition-transform duration-200 ${isGroupExpanded ? 'rotate-180' : ''}`}>
                          <ChevronDown className="w-5 h-5 text-indigo-500" />
                        </span>
                        <h4 className="font-bold text-lg text-indigo-700">
                          گروه: {groupNames[groupId as keyof typeof groupNames]}
                        </h4>
                      </div>
                      <span className={`font-mono font-bold ${groupTotalBalance === 0 ? 'text-slate-400' : groupTotalBalance > 0 ? 'text-green-600' : 'text-red-500'}`} dir="ltr">
                        {groupTotalBalance.toLocaleString()}
                      </span>
                    </button>

                    {isGroupExpanded && (
                      <div className="p-4 pt-0 space-y-3">
                        {ledgersData.map(ledger => {
                          if (ledger.subsData.length === 0) return null;
                          const isLedgerExpanded = expandedReviewLedgers.includes(ledger.id);

                          return (
                            <div key={ledger.id} className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
                              <button 
                                onClick={() => setExpandedReviewLedgers(prev => prev.includes(ledger.id) ? prev.filter(l => l !== ledger.id) : [...prev, ledger.id])}
                                className="w-full flex justify-between items-center p-3 hover:bg-slate-50 transition-colors"
                              >
                                <div className="flex items-center gap-2">
                                  <span className={`transition-transform duration-200 ${isLedgerExpanded ? 'rotate-180' : ''}`}>
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                  </span>
                                  <h5 className="font-semibold text-slate-700 text-sm">کل: {ledger.name}</h5>
                                </div>
                                <span className="font-mono font-bold text-slate-700 text-sm" dir="ltr">
                                  {ledger.ledgerTotal.toLocaleString()}
                                </span>
                              </button>

                              {isLedgerExpanded && (
                                <div className="px-3 pb-3 pt-1 space-y-1 bg-slate-50/50">
                                  {ledger.subsData.map(sub => (
                                    <div key={sub.id} className="flex justify-between items-center p-2 rounded text-sm hover:bg-slate-100 transition-colors border-b border-transparent hover:border-slate-200">
                                      <span className="text-slate-600 font-medium flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                                        {sub.name}
                                      </span>
                                      <span className={`font-mono font-bold text-xs ${sub.balance === 0 ? 'text-slate-400' : sub.balance > 0 ? 'text-green-600' : 'text-red-500'}`} dir="ltr">
                                        {sub.balance.toLocaleString()}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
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

