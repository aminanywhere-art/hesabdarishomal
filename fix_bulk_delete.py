import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Add selectedTxs state
state_injection = """  const [txToDelete, setTxToDelete] = useState<string | null>(null);
  const [selectedTxs, setSelectedTxs] = useState<string[]>([]);"""
code = code.replace('  const [txToDelete, setTxToDelete] = useState<string | null>(null);', state_injection)

# 2. Add handleBulkDelete function
bulk_delete_fn = """  const handleBulkDelete = () => {
    if (!db || selectedTxs.length === 0) return;
    if (!window.confirm("آیا از حذف این تراکنش‌ها مطمئن هستید؟")) return;
    
    const newDb = {
      ...db,
      transactions: (db.transactions || []).filter((t) => !selectedTxs.includes(t.id)),
    };
    localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
    setDb(newDb);
    setSelectedTxs([]);
  };

  const getSubName = (id: string) => {"""
code = code.replace('  const getSubName = (id: string) => {', bulk_delete_fn)


# 3. Add filteredTxsForTable computation before return
filtered_txs_logic = """  const filteredTxsForTable = (db.transactions || [])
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
    .reverse();

  return ("""
code = code.replace('  return (', filtered_txs_logic, 1)

# 4. Modify the header to include the delete button
old_header = """                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
                    <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                    لیست تراکنش‌های اخیر
                  </h2>
                </div>"""
new_header = """                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
                    <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                    لیست تراکنش‌های اخیر
                  </h2>
                  {selectedTxs.length > 0 && (
                    <button
                      onClick={handleBulkDelete}
                      className="text-xs font-bold bg-red-100 text-red-600 hover:bg-red-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      حذف موارد انتخاب شده ({selectedTxs.length})
                    </button>
                  )}
                </div>"""
code = code.replace(old_header, new_header)

# 5. Add checkbox to table header
old_thead = """                      <thead className="text-xs font-bold text-slate-500 bg-slate-50/50">
                        <tr>
                          <th className="px-5 py-4 rounded-tr-2xl whitespace-nowrap border-b border-slate-100">
                            تاریخ ثبت
                          </th>"""
new_thead = """                      <thead className="text-xs font-bold text-slate-500 bg-slate-50/50">
                        <tr>
                          <th className="px-4 py-4 rounded-tr-2xl w-10 border-b border-slate-100">
                            <input 
                              type="checkbox" 
                              className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                              checked={filteredTxsForTable.length > 0 && selectedTxs.length === filteredTxsForTable.length}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedTxs(filteredTxsForTable.map(t => t.id));
                                } else {
                                  setSelectedTxs([]);
                                }
                              }}
                            />
                          </th>
                          <th className="px-5 py-4 whitespace-nowrap border-b border-slate-100">
                            تاریخ ثبت
                          </th>"""
code = code.replace(old_thead, new_thead)

# 6. Add checkbox to table body & use filteredTxsForTable
old_tbody = """                      <tbody className="divide-y divide-slate-50">
                        {(db.transactions || [])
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
                          .map((t) => (
                            <tr
                              key={t.id}
                              className="hover:bg-slate-50/80 transition-colors"
                            >
                              <td className="px-5 py-5 whitespace-nowrap text-xs font-medium">"""
new_tbody = """                      <tbody className="divide-y divide-slate-50">
                        {filteredTxsForTable.map((t) => (
                            <tr
                              key={t.id}
                              className="hover:bg-slate-50/80 transition-colors"
                            >
                              <td className="px-4 py-5 whitespace-nowrap">
                                <input 
                                  type="checkbox" 
                                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                                  checked={selectedTxs.includes(t.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedTxs([...selectedTxs, t.id]);
                                    } else {
                                      setSelectedTxs(selectedTxs.filter(id => id !== t.id));
                                    }
                                  }}
                                />
                              </td>
                              <td className="px-5 py-5 whitespace-nowrap text-xs font-medium">"""
code = code.replace(old_tbody, new_tbody)

with open('src/App.tsx', 'w') as f:
    f.write(code)

