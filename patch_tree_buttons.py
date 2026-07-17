import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_ledger_summary = """                                <summary className="cursor-pointer flex justify-between items-center p-3 outline-none hover:bg-slate-100 transition-colors rounded-xl">
                                  <div className="flex items-center gap-2">
                                    <span className="text-slate-400 text-sm transition-transform group-open/ledger:rotate-90">▶</span>
                                    <span className="text-blue-500 font-bold flex items-center gap-1"><FolderOpen className="w-4 h-4" /> {ledger.name}</span>
                                  </div>
                                </summary>"""

new_ledger_summary = """                                <summary className="cursor-pointer flex justify-between items-center p-3 outline-none hover:bg-slate-100 transition-colors rounded-xl">
                                  <div className="flex items-center gap-2">
                                    <span className="text-slate-400 text-sm transition-transform group-open/ledger:rotate-90">▶</span>
                                    <span className="text-blue-500 font-bold flex items-center gap-1"><FolderOpen className="w-4 h-4" /> {ledger.name}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleEditLedger(ledger);
                                        document.getElementById("account-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
                                      }}
                                      className="p-1.5 text-blue-500 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                      title="ویرایش کل"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setLedgerToDelete(ledger.id);
                                      }}
                                      className="p-1.5 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                      title="حذف کل"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </summary>"""

old_tafsili = """                                                  <div className="flex items-center gap-1">
                                                    {/* Can add edit/delete for tafsili here if needed in future */}
                                                  </div>"""

new_tafsili = """                                                  <div className="flex items-center gap-1">
                                                    <button
                                                      onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditTafsili(t);
                                                        document.getElementById("account-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
                                                      }}
                                                      className="p-1 text-blue-500 hover:bg-blue-100 rounded transition-colors"
                                                      title="ویرایش تفصیلی"
                                                    >
                                                      <Edit className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                      onClick={(e) => {
                                                        e.stopPropagation();
                                                        setTafsiliToDelete(t.id);
                                                      }}
                                                      className="p-1 text-red-500 hover:bg-red-100 rounded transition-colors"
                                                      title="حذف تفصیلی"
                                                    >
                                                      <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                  </div>"""

content = content.replace(old_ledger_summary, new_ledger_summary)
content = content.replace(old_tafsili, new_tafsili)

with open('src/App.tsx', 'w') as f:
    f.write(content)

