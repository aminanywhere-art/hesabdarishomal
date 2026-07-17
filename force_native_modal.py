import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_modal_regex = r"\{\/\* مودال مرور جامع حسابها \*\/\}.*?\}\)\}\s*<\/div>\s*\)\;\s*\}$"

new_modal_code = """{/* مودال مرور جامع حسابها */}
      {showAccountReview && (
        <div className="fixed inset-0 bg-slate-900/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-5 w-full max-w-3xl shadow-2xl relative max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-4 border-b">
              <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
                📊 مرور جامع حسابها (درختی)
              </h3>
              <button onClick={() => setShowAccountReview(false)} className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl font-bold transition-colors">بستن ✕</button>
            </div>

            <div className="overflow-y-auto pr-2 space-y-3 rounded-xl">
              {[1, 2, 3, 4, 5].map(groupId => {
                const groupNames = { 1: 'داراییها', 2: 'بدهیها', 3: 'سرمایه', 4: 'درآمدها', 5: 'هزینهها' };
                const groupLedgers = (db?.ledgers || []).filter(l => Number(l.groupId) === groupId);
                if (groupLedgers.length === 0) return null;

                // محاسبه سرجمعها
                let groupTotalBalance = 0;
                const ledgersData = groupLedgers.map(ledger => {
                  const subs = (db?.subsidiaries || []).filter(s => s.ledgerId === ledger.id);
                  let ledgerTotal = 0;
                  const subsData = subs.map(sub => {
                    let debit = 0; let credit = 0;
                    (db?.transactions || []).forEach(tx => {
                      // استفاده از متغیرهای دقیق دیتابیس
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
                  <details key={groupId} className="group border-2 border-slate-100 rounded-2xl bg-slate-50 shadow-sm [&_summary::-webkit-details-marker]:hidden">
                    <summary className="cursor-pointer flex justify-between items-center p-4 list-none outline-none">
                      <h4 className="font-bold text-lg text-indigo-800 flex items-center gap-2">
                        <span className="bg-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-sm transition-transform group-open:rotate-90">▶</span>
                        <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded text-sm">گروه</span>
                        {groupNames[groupId as keyof typeof groupNames]}
                      </h4>
                      <span className={`font-mono font-bold text-lg ${groupTotalBalance === 0 ? 'text-slate-400' : groupTotalBalance > 0 ? 'text-green-600' : 'text-red-500'}`} dir="ltr">
                        {groupTotalBalance.toLocaleString()}
                      </span>
                    </summary>

                    <div className="p-4 pt-0 space-y-3 border-t border-indigo-100 mt-2">
                      {ledgersData.map(ledger => (
                        <details key={ledger.id} className="group/ledger bg-white rounded-xl shadow-sm border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
                          <summary className="cursor-pointer flex justify-between items-center p-3 list-none outline-none hover:bg-slate-50 transition-colors rounded-xl">
                            <h5 className="font-bold text-slate-700 flex items-center gap-2">
                              <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-xs transition-transform group-open/ledger:rotate-90">▶</span>
                              <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-xs">کل</span>
                              {ledger.name}
                            </h5>
                            <span className="font-mono font-bold text-slate-700" dir="ltr">{ledger.ledgerTotal.toLocaleString()}</span>
                          </summary>

                          <div className="p-3 pt-0 space-y-2 border-t border-dashed border-slate-200 mt-2">
                            {ledger.subsData.map(sub => (
                              <div key={sub.id} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg text-sm hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200 pr-8">
                                <span className="text-slate-600 font-medium flex items-center gap-2">
                                  <span className="bg-blue-50 text-blue-500 px-2 py-0.5 rounded text-[10px]">معین/تفصیلی</span>
                                  {sub.name}
                                </span>
                                <span className={`font-mono font-bold ${sub.balance === 0 ? 'text-slate-400' : sub.balance > 0 ? 'text-green-600' : 'text-red-500'}`} dir="ltr">
                                  {sub.balance.toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        </details>
                      ))}
                    </div>
                  </details>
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

