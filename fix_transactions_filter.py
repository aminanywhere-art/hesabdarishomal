import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Add states
state_injection = """  const [txFilterStartDate, setTxFilterStartDate] = useState("");
  const [txFilterEndDate, setTxFilterEndDate] = useState("");
  const [txFilterAccountId, setTxFilterAccountId] = useState("");"""
code = code.replace("  const [txToDelete, setTxToDelete] = useState<string | null>(null);", state_injection + "\n  const [txToDelete, setTxToDelete] = useState<string | null>(null);")

# 2. Add filtering logic before mapping
old_tx_list_start = """                        {(db.transactions || [])
                          .slice()
                          .reverse()
                          .map((t) => ("""

new_tx_list_start = """                        {(db.transactions || [])
                          .filter((t) => {
                            if (txFilterStartDate) {
                              const start = new Date(txFilterStartDate).setHours(0, 0, 0, 0);
                              if (t.date < start) return false;
                            }
                            if (txFilterEndDate) {
                              const end = new Date(txFilterEndDate).setHours(23, 59, 59, 999);
                              if (t.date > end) return false;
                            }
                            if (txFilterAccountId) {
                              if (
                                t.debitAccountId !== txFilterAccountId &&
                                t.creditAccountId !== txFilterAccountId
                              )
                                return false;
                            }
                            return true;
                          })
                          .slice()
                          .reverse()
                          .map((t) => ("""
code = code.replace(old_tx_list_start, new_tx_list_start)

# 3. Add UI for filters
old_tx_header = """              <div className="p-5 border-b border-slate-100 bg-white flex justify-between items-center shrink-0">
                <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
                  <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                  لیست تراکنش‌های اخیر
                </h2>
              </div>
              <div className="p-4 md:p-6">"""

new_tx_header = """              <div className="p-5 border-b border-slate-100 bg-white shrink-0">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
                    <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                    لیست تراکنش‌های اخیر
                  </h2>
                </div>
                
                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">از تاریخ</label>
                    <input
                      type="date"
                      value={txFilterStartDate}
                      onChange={(e) => setTxFilterStartDate(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">تا تاریخ</label>
                    <input
                      type="date"
                      value={txFilterEndDate}
                      onChange={(e) => setTxFilterEndDate(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">طرف حساب</label>
                    <select
                      value={txFilterAccountId}
                      onChange={(e) => setTxFilterAccountId(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700"
                    >
                      <option value="">همه حساب‌ها</option>
                      {db.subsidiaries.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="p-4 md:p-6 pt-0 md:pt-0">"""
code = code.replace(old_tx_header, new_tx_header)

with open('src/App.tsx', 'w') as f:
    f.write(code)

