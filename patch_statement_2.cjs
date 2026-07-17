const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const generateStatementFn = `
  const generateAccountStatement = (accountId) => {
    if (!accountId || !db) return [];
    
    let entries = [];
    (db.transactions || []).forEach(tx => {
      if (tx.type === 'journal' && tx.rows) {
        tx.rows.forEach(r => {
           if (r.accountId === accountId) {
              entries.push({
                txId: tx.id,
                date: tx.date,
                description: tx.description,
                debit: Number(r.debit || 0),
                credit: Number(r.credit || 0)
              });
           }
        });
      }
    });

    entries.sort((a, b) => {
      return (a.date || '').localeCompare(b.date || '');
    });

    let runningBalance = 0;
    return entries.map(entry => {
      runningBalance += (entry.debit - entry.credit);
      let balanceType = 'بد';
      let absBalance = runningBalance;
      if (runningBalance < 0) {
         balanceType = 'بس';
         absBalance = Math.abs(runningBalance);
      } else if (runningBalance === 0) {
         balanceType = '-';
      }
      return {
        ...entry,
        balance: absBalance,
        balanceType
      };
    });
  };

  const currentStatement = generateAccountStatement(statementAccountId);
  let statementTotalDebit = 0;
  let statementTotalCredit = 0;
  currentStatement.forEach(r => {
    statementTotalDebit += r.debit;
    statementTotalCredit += r.credit;
  });
`;

// Insert the logic before the return statement of App
const statsPos = content.indexOf('const dashboardStats = useDashboardStats(db);');
content = content.slice(0, statsPos) + generateStatementFn + content.slice(statsPos);

// Now insert the view itself
const invoiceViewPos = content.lastIndexOf('{activeView === "invoices" && (');
if (invoiceViewPos === -1) {
   console.log("Could not find invoices view");
} else {
   const statementView = `
          {activeView === "statement" && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white rounded-[2rem] p-6 lg:p-8 shadow-sm border border-slate-100">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">کارت حساب (دفتر)</h2>
                    <p className="text-slate-500 text-sm mt-1">مشاهده ریز گردش و مانده حساب</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <div className="md:col-span-1">
                    <label className="text-sm font-bold text-slate-700 block mb-2">انتخاب حساب:</label>
                    <div className="relative">
                      <select
                        value={statementAccountId}
                        onChange={(e) => setStatementAccountId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
                      >
                        <option value="">انتخاب کنید...</option>
                        <optgroup label="⚙️ حساب‌های پیش‌فرض">
                          <option value="cash">صندوق (نقد)</option>
                          <option value="bank">حساب‌های بانکی</option>
                          <option value="inventory">موجودی کالا</option>
                          <option value="expense">هزینه‌ها (جاری/عمومی)</option>
                          <option value="income">درآمدها / فروش</option>
                          <option value="capital">سرمایه و حقوق صاحبان سهام</option>
                        </optgroup>
                        
                        {db?.customAccounts && db.customAccounts.length > 0 && (
                          <optgroup label="📁 حساب‌های اختصاصی">
                            {(db?.customAccounts || []).map((acc) => (
                              <option key={acc.id} value={acc.id}>{acc.name}</option>
                            ))}
                          </optgroup>
                        )}
                        
                        {db?.ledgers && db.ledgers.length > 0 && (
                          <optgroup label="📘 دفتر کل">
                            {(db?.ledgers || []).map((l) => (
                              <option key={l.id} value={l.id}>{l.name}</option>
                            ))}
                          </optgroup>
                        )}
                        {db?.subsidiaries && db.subsidiaries.length > 0 && (
                          <optgroup label="📗 دفتر معین">
                            {(db?.subsidiaries || []).map((s) => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </optgroup>
                        )}
                        <optgroup label="👥 اشخاص (تفصیلی)">
                          {(db?.tafsilis || []).map((t) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </optgroup>
                      </select>
                      <ChevronDown className="absolute left-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-2">از تاریخ:</label>
                    <DatePicker
                      value={statementStartDate}
                      onChange={(date) => {
                        setStatementStartDate(date ? date.format() : "");
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-2">تا تاریخ:</label>
                    <DatePicker
                      value={statementEndDate}
                      onChange={(date) => {
                        setStatementEndDate(date ? date.format() : "");
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                </div>

                {statementAccountId ? (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-sm text-right">
                      <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                          <th className="p-4">ردیف</th>
                          <th className="p-4">تاریخ</th>
                          <th className="p-4">شماره سند</th>
                          <th className="p-4 w-1/3">شرح ردیف</th>
                          <th className="p-4">بدهکار (تومان)</th>
                          <th className="p-4">بستانکار (تومان)</th>
                          <th className="p-4">مانده لحظه‌ای</th>
                          <th className="p-4">تشخیص</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {currentStatement.length > 0 ? (
                          currentStatement
                            .filter(r => (!statementStartDate || r.date >= statementStartDate) && (!statementEndDate || r.date <= statementEndDate))
                            .map((row, index) => (
                              <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                                <td className="p-4 text-slate-500">{index + 1}</td>
                                <td className="p-4 text-slate-700" dir="ltr">{row.date}</td>
                                <td className="p-4 text-slate-700">{row.txId.slice(-4)}</td>
                                <td className="p-4 text-slate-700 whitespace-pre-wrap">{row.description}</td>
                                <td className="p-4 text-emerald-600 font-medium">
                                  {row.debit > 0 ? Number(row.debit).toLocaleString() : '-'}
                                </td>
                                <td className="p-4 text-rose-600 font-medium">
                                  {row.credit > 0 ? Number(row.credit).toLocaleString() : '-'}
                                </td>
                                <td className="p-4 text-slate-800 font-bold">
                                  {Number(row.balance).toLocaleString()}
                                </td>
                                <td className="p-4 text-slate-500 font-medium">
                                  {row.balanceType}
                                </td>
                              </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={8} className="p-8 text-center text-slate-500">
                              هیچ گردشی برای این حساب ثبت نشده است.
                            </td>
                          </tr>
                        )}
                        <tr className="bg-slate-50 font-bold border-t-2 border-slate-200">
                          <td colSpan={4} className="p-4 text-left text-slate-700">جمع کل:</td>
                          <td className="p-4 text-emerald-600">
                            {currentStatement.filter(r => (!statementStartDate || r.date >= statementStartDate) && (!statementEndDate || r.date <= statementEndDate)).reduce((sum, r) => sum + r.debit, 0).toLocaleString()}
                          </td>
                          <td className="p-4 text-rose-600">
                            {currentStatement.filter(r => (!statementStartDate || r.date >= statementStartDate) && (!statementEndDate || r.date <= statementEndDate)).reduce((sum, r) => sum + r.credit, 0).toLocaleString()}
                          </td>
                          <td className="p-4 text-slate-800">
                            {(() => {
                              const filtered = currentStatement.filter(r => (!statementStartDate || r.date >= statementStartDate) && (!statementEndDate || r.date <= statementEndDate));
                              if (filtered.length === 0) return "0";
                              return Number(filtered[filtered.length - 1].balance).toLocaleString();
                            })()}
                          </td>
                          <td className="p-4 text-slate-500">
                            {(() => {
                              const filtered = currentStatement.filter(r => (!statementStartDate || r.date >= statementStartDate) && (!statementEndDate || r.date <= statementEndDate));
                              if (filtered.length === 0) return "-";
                              return filtered[filtered.length - 1].balanceType;
                            })()}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-12 text-center">
                    <Activity className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-600 mb-2">حسابی انتخاب نشده است</h3>
                    <p className="text-slate-500">برای مشاهده کارت حساب، لطفاً از منوی بالا یک حساب را انتخاب کنید.</p>
                  </div>
                )}
              </div>
            </div>
          )}
`;
   
   // Insert it just before the last invoices view
   content = content.slice(0, invoiceViewPos) + statementView + content.slice(invoiceViewPos);
}

fs.writeFileSync('src/App.tsx', content);
console.log("Patch 2 done");
