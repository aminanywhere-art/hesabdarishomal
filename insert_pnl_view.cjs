const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const pnlViewCode = `          {activeView === "pnl" && (() => {
            const currentPnlData = generatePnlReport(appliedPnlFilters.startDate, appliedPnlFilters.endDate);
            const netProfit = currentPnlData.totalIncome - currentPnlData.totalExpense;

            return (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4 print:hidden">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">سود و زیان (P&L)</h2>
                    <p className="text-slate-500 text-sm mt-1">گزارش عملکرد مالی کسب‌وکار</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-2 bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2.5 rounded-xl font-bold transition-colors"
                  >
                    🖨️ چاپ گزارش
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 print:hidden">
                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-2">از تاریخ:</label>
                    <CustomDatePicker
                      value={pnlStartDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (pnlEndDate && newDate > pnlEndDate) {
                          alert('خطا: "از تاریخ" نمیتواند بعد از "تا تاریخ" باشد.');
                          return;
                        }
                        setPnlStartDate(newDate);
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-bold text-slate-700 block">تا تاریخ:</label>
                      {(pnlStartDate || pnlEndDate) && (
                        <button
                          onClick={() => { 
                             setPnlStartDate(""); 
                             setPnlEndDate("");
                          }}
                          className="text-xs text-rose-500 hover:text-rose-600 font-bold transition-colors"
                        >
                          ✕ حذف فیلترها
                        </button>
                      )}
                    </div>
                    <CustomDatePicker
                      value={pnlEndDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (pnlStartDate && newDate < pnlStartDate) {
                          alert('خطا: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
                          return;
                        }
                        setPnlEndDate(newDate);
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end mb-8 print:hidden">
                    <button
                      onClick={() => setAppliedPnlFilters({ startDate: pnlStartDate, endDate: pnlEndDate })}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-lg"
                    >
                      <span>🔍</span> نمایش گزارش
                    </button>
                </div>

                <div className="hidden print:block mb-6">
                  <h2 className="text-2xl font-bold text-slate-800 text-center mb-2">صورت سود و زیان</h2>
                  <p className="text-center text-slate-600">
                    بازه زمانی: {appliedPnlFilters.startDate || 'ابتدا'} تا {appliedPnlFilters.endDate || 'انتها'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  {/* درآمدها */}
                  <div className="bg-emerald-50/30 rounded-2xl border border-emerald-100 overflow-hidden">
                    <div className="bg-emerald-100 p-4 border-b border-emerald-200 flex justify-between items-center">
                      <h3 className="font-bold text-emerald-800 text-lg">درآمدها</h3>
                      <span className="text-emerald-600">📈</span>
                    </div>
                    <div className="p-4">
                      {currentPnlData.incomeAccounts.length === 0 ? (
                        <p className="text-slate-400 text-center py-8">هیچ درآمدی ثبت نشده است</p>
                      ) : (
                        <table className="w-full text-sm text-right">
                          <tbody className="divide-y divide-emerald-100/50">
                            {currentPnlData.incomeAccounts.map(acc => (
                              <tr key={acc.name} className="hover:bg-emerald-50/50 transition-colors">
                                <td className="py-3 px-2 text-slate-700">{acc.name}</td>
                                <td className="py-3 px-2 text-emerald-700 font-bold font-mono">{acc.balance.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                    <div className="bg-emerald-50 p-4 border-t border-emerald-100 flex justify-between items-center font-bold text-lg">
                      <span className="text-emerald-800">جمع کل درآمدها:</span>
                      <span className="text-emerald-600 font-mono">{currentPnlData.totalIncome.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* هزینه‌ها */}
                  <div className="bg-rose-50/30 rounded-2xl border border-rose-100 overflow-hidden">
                    <div className="bg-rose-100 p-4 border-b border-rose-200 flex justify-between items-center">
                      <h3 className="font-bold text-rose-800 text-lg">هزینه‌ها</h3>
                      <span className="text-rose-600">📉</span>
                    </div>
                    <div className="p-4">
                      {currentPnlData.expenseAccounts.length === 0 ? (
                        <p className="text-slate-400 text-center py-8">هیچ هزینه‌ای ثبت نشده است</p>
                      ) : (
                        <table className="w-full text-sm text-right">
                          <tbody className="divide-y divide-rose-100/50">
                            {currentPnlData.expenseAccounts.map(acc => (
                              <tr key={acc.name} className="hover:bg-rose-50/50 transition-colors">
                                <td className="py-3 px-2 text-slate-700">{acc.name}</td>
                                <td className="py-3 px-2 text-rose-700 font-bold font-mono">{acc.balance.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                    <div className="bg-rose-50 p-4 border-t border-rose-100 flex justify-between items-center font-bold text-lg">
                      <span className="text-rose-800">جمع کل هزینه‌ها:</span>
                      <span className="text-rose-600 font-mono">{currentPnlData.totalExpense.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* سود/زیان خالص */}
                <div className={\`p-6 rounded-2xl border-2 \${netProfit >= 0 ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-rose-50 border-rose-500 text-rose-800'} flex flex-col md:flex-row justify-between items-center gap-4\`}>
                  <h3 className="text-2xl font-black">{netProfit >= 0 ? 'سود خالص' : 'زیان خالص'}</h3>
                  <span className="text-3xl font-black font-mono">
                    {Math.abs(netProfit).toLocaleString()} <span className="text-lg font-normal">تومان</span>
                  </span>
                </div>
              </div>
            );
          })()}
`;

content = content.replace('      </main>', pnlViewCode + '\n      </main>');

fs.writeFileSync('src/App.tsx', content);
