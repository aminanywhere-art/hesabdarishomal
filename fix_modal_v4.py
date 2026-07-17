import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Replace the showAccountReview modal
old_modal_regex = r"\{\/\* مودال مرور جامع حسابها \*\/\}.*?\}\)\}\s*<\/div>\s*\)\;\s*\}$"

new_modal_code = """{/* مودال مرور جامع حسابها - نسخه ۴ سطحی */}
      {showAccountReview && (
        <div className="fixed inset-0 bg-slate-900/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-5 w-full max-w-3xl shadow-2xl relative max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center mb-4 pb-4 border-b">
              <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
                📊 مرور جامع حسابها (۴ سطحی)
              </h3>
              <button onClick={() => setShowAccountReview(false)} className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl font-bold transition-colors">بستن ✕</button>
            </div>

            <div className="overflow-y-auto pr-2 space-y-3 rounded-xl">
              {[1, 2, 3, 4, 5].map(groupId => {
                const groupNames = { 1: 'داراییها', 2: 'بدهیها', 3: 'سرمایه', 4: 'درآمدها', 5: 'هزینهها' };
                const groupLedgers = (db?.ledgers || []).filter(l => Number(l.groupId) === groupId);
                if (groupLedgers.length === 0) return null;

                let groupTotalBalance = 0;
                const ledgersData = groupLedgers.map(ledger => {
                  const subs = (db?.subsidiaries || []).filter(s => s.ledgerId === ledger.id);
                  let ledgerTotal = 0;
                  const subsData = subs.map(sub => {
                    const tafsilis = (db?.tafsilis || []).filter(t => t.subsidiaryId === sub.id);
                    let subDirectDebit = 0; let subDirectCredit = 0;

                    // محاسبه مبالغ تفصیلیهای زیرمجموعه
                    const tafsilisData = tafsilis.map(t => {
                      let tDeb = 0; let tCred = 0;
                      (db?.transactions || []).forEach(tx => {
                        if (tx.debitAccountId === t.id) tDeb += Number(tx.amount);
                        if (tx.creditAccountId === t.id) tCred += Number(tx.amount);
                      });
                      let tBal = (groupId === 1 || groupId === 5) ? tDeb - tCred : tCred - tDeb;
                      return { ...t, balance: tBal, debit: tDeb, credit: tCred };
                    });

                    // محاسبه مبالغ مستقیم روی خود معین (دیتای قدیمی)
                    (db?.transactions || []).forEach(tx => {
                      if (tx.debitAccountId === sub.id) subDirectDebit += Number(tx.amount);
                      if (tx.creditAccountId === sub.id) subDirectCredit += Number(tx.amount);
                    });

                    let totalSubDeb = subDirectDebit + tafsilisData.reduce((s, t) => s + t.debit, 0);
                    let totalSubCred = subDirectCredit + tafsilisData.reduce((s, t) => s + t.credit, 0);
                    let subBalance = (groupId === 1 || groupId === 5) ? totalSubDeb - totalSubCred : totalSubCred - totalSubDeb;

                    ledgerTotal += subBalance;
                    return { ...sub, balance: subBalance, tafsilisData };
                  });
                  groupTotalBalance += ledgerTotal;
                  return { ...ledger, ledgerTotal, subsData };
                });

                return (
                  <details key={groupId} className="group border-2 border-slate-100 rounded-2xl bg-slate-50 shadow-sm [&_summary::-webkit-details-marker]:hidden">
                    <summary className="cursor-pointer flex justify-between items-center p-4 list-none outline-none">
                      <h4 className="font-bold text-lg text-indigo-800 flex items-center gap-2">
                        <span className="text-indigo-500 transition-transform duration-300 group-open:-rotate-90"><ChevronLeft className="w-5 h-5" /></span>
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
                              <span className="text-slate-400 transition-transform duration-300 group-open/ledger:-rotate-90"><ChevronLeft className="w-4 h-4" /></span>
                              <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-xs">کل</span>
                              {ledger.name}
                            </h5>
                            <span className="font-mono font-bold text-slate-700" dir="ltr">{ledger.ledgerTotal.toLocaleString()}</span>
                          </summary>

                          <div className="p-3 pt-0 space-y-2 border-t border-dashed border-slate-200 mt-2">
                            {ledger.subsData.map(sub => (
                              <details key={sub.id} className="group/sub bg-slate-50 rounded-lg border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
                                <summary className="cursor-pointer flex justify-between items-center p-2.5 list-none outline-none hover:bg-slate-100 transition-colors rounded-lg">
                                  <span className="text-slate-700 font-bold flex items-center gap-2">
                                    {sub.tafsilisData.length > 0 ? (
                                      <span className="text-slate-400 transition-transform duration-300 group-open/sub:-rotate-90"><ChevronLeft className="w-3 h-3" /></span>
                                    ) : (
                                      <span className="w-3"></span>
                                    )}
                                    <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded text-[10px]">معین</span>
                                    {sub.name}
                                  </span>
                                  <span className={`font-mono font-bold ${sub.balance === 0 ? 'text-slate-400' : sub.balance > 0 ? 'text-green-600' : 'text-red-500'}`} dir="ltr">
                                    {sub.balance.toLocaleString()}
                                  </span>
                                </summary>
                                
                                {sub.tafsilisData.length > 0 && (
                                  <div className="p-2 pt-0 space-y-1 border-t border-slate-200 mt-1 ml-4 border-r-2 border-r-blue-200">
                                    {sub.tafsilisData.map(t => (
                                      <div key={t.id} className="flex justify-between items-center bg-white p-2 rounded text-sm shadow-sm">
                                        <span className="text-slate-600 flex items-center gap-2 text-xs">
                                          <span className="bg-purple-50 text-purple-500 px-2 py-0.5 rounded text-[10px]">تفصیلی</span>
                                          {t.name}
                                        </span>
                                        <span className={`font-mono font-bold text-xs ${t.balance === 0 ? 'text-slate-400' : t.balance > 0 ? 'text-green-600' : 'text-red-500'}`} dir="ltr">
                                          {t.balance.toLocaleString()}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </details>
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

