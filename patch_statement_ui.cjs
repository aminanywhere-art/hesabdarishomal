const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace the header to add the print button
const oldHeader = `                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">کارت حساب (دفتر)</h2>
                    <p className="text-slate-500 text-sm mt-1">مشاهده ریز گردش و مانده حساب</p>
                  </div>
                </div>`;

const newHeader = `                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
                      <Activity className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">کارت حساب (دفتر)</h2>
                      <p className="text-slate-500 text-sm mt-1">مشاهده ریز گردش و مانده حساب</p>
                    </div>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2.5 rounded-xl font-bold transition-colors print:hidden"
                  >
                    🖨️ چاپ گزارش
                  </button>
                </div>`;

content = content.replace(oldHeader, newHeader);

// Now for the reset filters button and date pickers
const oldDateFilters = `                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-2">تا تاریخ:</label>
                    <CustomDatePicker
                      value={statementEndDate ? new Date(statementEndDate) : null}
                      onChange={(date) => {
                        setStatementEndDate(date ? date.toDate().toISOString() : "");
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                </div>`;

const newDateFilters = `                  <div>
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
                      value={statementEndDate ? new Date(statementEndDate) : null}
                      onChange={(date) => {
                        setStatementEndDate(date ? date.toDate().toISOString() : "");
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                </div>`;

content = content.replace(oldDateFilters, newDateFilters);

// Now the table part (remove .filter and add previous balance row)
const oldTableBodyStart = `                      <tbody className="divide-y divide-slate-100">
                        {currentStatement.length > 0 ? (
                          currentStatement
                            .filter(r => (!statementStartDate || r.date >= statementStartDate) && (!statementEndDate || r.date <= statementEndDate))
                            .map((row, index) => (
                              <tr key={index} className="hover:bg-slate-50/50 transition-colors">`;

const newTableBodyStart = `                      <tbody className="divide-y divide-slate-100">
                        {currentStatementData.prevRaw !== 0 || statementStartDate ? (
                          <tr className="bg-amber-50/50 hover:bg-amber-50 transition-colors">
                            <td className="p-4 text-slate-500">-</td>
                            <td className="p-4 text-slate-700" dir="ltr">-</td>
                            <td className="p-4 text-slate-700">-</td>
                            <td className="p-4 text-slate-700 font-bold">مانده نقل از قبل</td>
                            <td className="p-4 text-emerald-600 font-medium">-</td>
                            <td className="p-4 text-rose-600 font-medium">-</td>
                            <td className="p-4 text-slate-800 font-bold">{Number(currentStatementData.previousBalance).toLocaleString()}</td>
                            <td className="p-4 text-slate-500 font-medium">{currentStatementData.previousBalanceType}</td>
                          </tr>
                        ) : null}
                        {currentStatement.length > 0 ? (
                          currentStatement
                            .map((row, index) => (
                              <tr key={index} className="hover:bg-slate-50/50 transition-colors">`;

content = content.replace(oldTableBodyStart, newTableBodyStart);

// Lastly, fix the footer sums
const oldTableFooter = `                        <tr className="bg-slate-50 font-bold border-t-2 border-slate-200">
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
                        </tr>`;

const newTableFooter = `                        <tr className="bg-slate-50 font-bold border-t-2 border-slate-200">
                          <td colSpan={4} className="p-4 text-left text-slate-700">جمع گردش دوره:</td>
                          <td className="p-4 text-emerald-600">
                            {currentStatement.reduce((sum, r) => sum + r.debit, 0).toLocaleString()}
                          </td>
                          <td className="p-4 text-rose-600">
                            {currentStatement.reduce((sum, r) => sum + r.credit, 0).toLocaleString()}
                          </td>
                          <td className="p-4 text-slate-800">
                            {currentStatement.length > 0 
                               ? Number(currentStatement[currentStatement.length - 1].balance).toLocaleString() 
                               : Number(currentStatementData.previousBalance).toLocaleString()}
                          </td>
                          <td className="p-4 text-slate-500">
                            {currentStatement.length > 0 
                               ? currentStatement[currentStatement.length - 1].balanceType 
                               : currentStatementData.previousBalanceType}
                          </td>
                        </tr>`;

content = content.replace(oldTableFooter, newTableFooter);

fs.writeFileSync('src/App.tsx', content);
