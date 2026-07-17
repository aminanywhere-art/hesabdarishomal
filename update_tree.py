import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

start_str = '              <div className="flex flex-col gap-4" id="accountsTree">'
end_str = '                {db.subsidiaries.length === 0 && ('

start_idx = content.find(start_str)
end_idx = content.find(end_str, start_idx)

old_tree = content[start_idx:end_idx]

new_tree = """              <div className="flex flex-col gap-4" id="accountsTree">
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map(groupId => {
                    const groupNames = { 1: 'دارایی‌ها', 2: 'بدهی‌ها', 3: 'سرمایه', 4: 'درآمدها', 5: 'هزینه‌ها' };
                    const groupLedgers = (db?.ledgers || []).filter(l => Number(l.groupId) === groupId);
                    if (groupLedgers.length === 0) return null;

                    return (
                      <details key={groupId} className="group bg-white rounded-2xl shadow-sm border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
                        <summary className="cursor-pointer flex justify-between items-center p-4 outline-none">
                          <div className="flex items-center gap-3">
                            <span className="text-slate-400 transition-transform group-open:rotate-90">▶</span>
                            <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                            <h3 className="font-bold text-lg text-slate-800">{groupNames[groupId as keyof typeof groupNames]}</h3>
                          </div>
                        </summary>
                        
                        <div className="p-4 pt-0 space-y-3 border-t border-slate-100 mt-2 flex flex-col">
                          {groupLedgers.map(ledger => {
                            const subs = (db?.subsidiaries || []).filter(s => s.ledgerId === ledger.id);
                            
                            return (
                              <details key={ledger.id} className="group/ledger bg-slate-50 rounded-xl border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
                                <summary className="cursor-pointer flex justify-between items-center p-3 outline-none hover:bg-slate-100 transition-colors rounded-xl">
                                  <div className="flex items-center gap-2">
                                    <span className="text-slate-400 text-sm transition-transform group-open/ledger:rotate-90">▶</span>
                                    <span className="text-blue-500 font-bold flex items-center gap-1"><FolderOpen className="w-4 h-4" /> {ledger.name}</span>
                                  </div>
                                </summary>

                                {subs.length > 0 ? (
                                  <div className="p-3 pt-0 flex flex-col space-y-2 border-t border-slate-200 mt-2 pl-4 border-r-2 border-indigo-100">
                                    {subs.map(sub => {
                                      const tafsilis = (db?.tafsilis || []).filter(t => String(t.subsidiaryId) === String(sub.id));
                                      
                                      return (
                                        <details key={sub.id} className="group/sub bg-white rounded-lg border border-slate-200 shadow-sm [&_summary::-webkit-details-marker]:hidden">
                                          <summary className="cursor-pointer flex justify-between items-center p-3 outline-none hover:bg-slate-50 transition-colors rounded-lg">
                                            <div className="flex items-center gap-2">
                                              {tafsilis.length > 0 ? (
                                                <span className="text-slate-400 text-xs transition-transform group-open/sub:rotate-90">▶</span>
                                              ) : (
                                                <span className="w-3"></span>
                                              )}
                                              <span className="text-slate-700 flex items-center gap-2 font-medium">
                                                <Tag className="w-3.5 h-3.5 text-emerald-500" />
                                                {sub.name}
                                              </span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleEditSubAccount(sub);
                                                  document
                                                    .getElementById("account-form")
                                                    ?.scrollIntoView({
                                                      behavior: "smooth",
                                                      block: "start",
                                                    });
                                                }}
                                                className="p-1.5 text-blue-500 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                                title="ویرایش معین"
                                              >
                                                <Edit className="w-4 h-4" />
                                              </button>
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  setSubToDelete(sub.id);
                                                }}
                                                className="p-1.5 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                                title="حذف معین"
                                              >
                                                <Trash2 className="w-4 h-4" />
                                              </button>
                                            </div>
                                          </summary>

                                          {tafsilis.length > 0 && (
                                            <div className="p-3 pt-0 flex flex-col space-y-2 border-t border-slate-100 mt-2 pl-4 border-r-2 border-emerald-100 bg-slate-50/50 rounded-b-lg">
                                              {tafsilis.map(t => (
                                                <div key={t.id} className="flex justify-between items-center bg-white p-2.5 rounded border border-slate-100 shadow-sm">
                                                  <span className="text-slate-600 flex items-center gap-2 text-sm font-medium">
                                                    <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                                                    {t.name}
                                                  </span>
                                                  <div className="flex items-center gap-1">
                                                    {/* Can add edit/delete for tafsili here if needed in future */}
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </details>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <div className="p-3 pt-0 border-t border-slate-200 mt-2">
                                    <p className="text-sm font-medium text-slate-400">
                                      بدون آیتم
                                    </p>
                                  </div>
                                )}
                              </details>
                            );
                          })}
                        </div>
                      </details>
                    );
                  })}
                </div>
"""

content = content.replace(old_tree, new_tree)

with open('src/App.tsx', 'w') as f:
    f.write(content)

