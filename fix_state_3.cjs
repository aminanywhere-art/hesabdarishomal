const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace the table render condition
content = content.replace(
    /\{statementAccountId \? \(/g,
    '{appliedStatementFilters.accountId ? ('
);

// We need to add a button next to the input dates.
const dateBlockRegex = /<div>\s*<div className="flex items-center justify-between mb-2">\s*<label className="text-sm font-bold text-slate-700 block">تا تاریخ:<\/label>\s*\{\(statementStartDate \|\| statementEndDate\) && \(\s*<button\s*onClick=\{[^}]*\}\s*className="text-xs text-rose-500 hover:text-rose-600 font-bold transition-colors print:hidden"\s*>\s*✕ حذف فیلترها\s*<\/button>\s*\)\}\s*<\/div>\s*<CustomDatePicker[\s\S]*?\/>\s*<\/div>\s*<\/div>/;

const replacementBlock = `<div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-bold text-slate-700 block">تا تاریخ:</label>
                      {(statementStartDate || statementEndDate) && (
                        <button
                          onClick={() => { 
                             setStatementStartDate(""); 
                             setStatementEndDate("");
                          }}
                          className="text-xs text-rose-500 hover:text-rose-600 font-bold transition-colors print:hidden"
                        >
                          ✕ حذف فیلترها
                        </button>
                      )}
                    </div>
                    <CustomDatePicker
                      value={statementEndDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (statementStartDate && newDate < statementStartDate) {
                          alert('خطا: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
                          return;
                        }
                        setStatementEndDate(newDate);
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                  <div className="md:col-span-3 flex justify-end print:hidden">
                    <button
                      onClick={() => setAppliedStatementFilters({ accountId: statementAccountId, startDate: statementStartDate, endDate: statementEndDate })}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-lg"
                    >
                      <span>🔍</span> نمایش گزارش
                    </button>
                  </div>
                </div>`;

content = content.replace(dateBlockRegex, replacementBlock);

fs.writeFileSync('src/App.tsx', content);
