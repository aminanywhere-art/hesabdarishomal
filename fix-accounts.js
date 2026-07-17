import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

const targetSection = `          {activeView === 'accounts' && (
            <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col min-h-0 animate-in fade-in slide-in-from-bottom-4">
              <div className="p-5 border-b border-slate-100 bg-white flex justify-between items-center shrink-0">
                <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
                  <FolderOpen className="w-5 h-5 text-blue-600" />
                  لیست درختواره حساب‌ها
                </h2>
                <span className="text-[10px] bg-slate-100 text-slate-500 px-3 py-1 rounded-full font-bold">بروزرسانی لحظه‌ای</span>
              </div>
              
              <div className="flex-1 overflow-y-auto p-3 md:p-6 no-scrollbar space-y-3 md:space-y-4" id="accountsTree">
                {db.groups.map(group => {
                  const ledgers = db.ledgers.filter(l => l.groupId === group.id);
                  if (ledgers.length === 0) return null;
                  
                  const isExpanded = expandedGroup === group.id;

                  return (
                    <div key={group.id} className="border border-slate-100 rounded-2xl overflow-hidden transition-all shadow-sm">
                      <button 
                        onClick={() => setExpandedGroup(isExpanded ? null : group.id)}
                        className="w-full flex items-center justify-between p-5 bg-white hover:bg-slate-50 transition-colors text-right"
                      >
                        <div className="flex items-center gap-3 font-bold text-slate-800 text-base md:text-lg">
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                          {group.label}
                        </div>
                        <div className="bg-slate-100 p-1.5 rounded-full">
                          {isExpanded ? <ChevronUp className="text-slate-500 w-5 h-5" /> : <ChevronDown className="text-slate-500 w-5 h-5" />}
                        </div>
                      </button>
                      
                      {isExpanded && (
                        <div className="p-5 bg-slate-50/50 space-y-5 border-t border-slate-100">
                          {ledgers.map(ledger => {
                            const subs = db.subsidiaries.filter(s => s.ledgerId === ledger.id);
                            return (
                              <div key={ledger.id} className="pr-4 border-r-[3px] border-blue-200">
                                <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2 text-sm md:text-base">
                                  <FolderOpen className="w-4 h-4 text-blue-600" />
                                  {ledger.name}
                                </h4>
                                {subs.length > 0 ? (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
                                    {subs.map(sub => (
                                      <div key={sub.id} className="bg-white border border-slate-200 rounded-xl p-3 md:p-4 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between group">
                                        <div>
                                          <p className="text-[10px] text-slate-400 font-bold mb-1.5">{ledger.name}</p>
                                          <p className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                                            <Tag className="w-3.5 h-3.5 text-emerald-500" />
                                            {sub.name}
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button onClick={() => handleEditSub(sub.id)} className="flex-1 text-xs font-bold flex justify-center items-center gap-1 text-blue-700 hover:text-white transition-colors bg-blue-50 hover:bg-blue-600 py-1.5 rounded-lg">
                                            <Edit className="w-3.5 h-3.5" />
                                            ویرایش
                                          </button>
                                          <button onClick={() => handleDeleteSub(sub.id)} className="flex-1 text-xs font-bold flex justify-center items-center gap-1 text-red-700 hover:text-white transition-colors bg-red-50 hover:bg-red-600 py-1.5 rounded-lg">
                                            <Trash2 className="w-3.5 h-3.5" />
                                            حذف
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-sm font-medium text-slate-400 pr-6">بدون آیتم</p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {db.subsidiaries.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60 min-h-[200px]">
                    <div className="text-4xl mb-2">📂</div>
                    <p>هنوز حسابی ثبت نشده است</p>
                  </div>
                )}
              </div>
            </div>
          )}`;

const replacement = `          {activeView === 'accounts' && (
            <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex justify-between items-center px-2">
                <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
                  <FolderOpen className="w-5 h-5 text-blue-600" />
                  لیست درختواره حساب‌ها
                </h2>
                <span className="text-[10px] bg-white border border-slate-200 text-slate-500 px-3 py-1 rounded-full font-bold shadow-sm">بروزرسانی لحظه‌ای</span>
              </div>
              
              <div className="flex flex-col gap-4" id="accountsTree">
                {db.groups.map(group => {
                  const ledgers = db.ledgers.filter(l => l.groupId === group.id);
                  if (ledgers.length === 0) return null;
                  
                  const isExpanded = expandedGroup === group.id;

                  return (
                    <div key={group.id} className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden transition-all">
                      <button 
                        onClick={() => setExpandedGroup(isExpanded ? null : group.id)}
                        className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-slate-50 transition-colors text-right"
                      >
                        <div className="flex items-center gap-3 font-bold text-slate-800 text-base md:text-lg">
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                          {group.label}
                        </div>
                        <div className="bg-slate-100 p-2 rounded-full">
                          {isExpanded ? <ChevronUp className="text-slate-500 w-5 h-5" /> : <ChevronDown className="text-slate-500 w-5 h-5" />}
                        </div>
                      </button>
                      
                      {isExpanded && (
                        <div className="p-4 md:p-5 bg-slate-50 border-t border-slate-100 space-y-5">
                          {ledgers.map(ledger => {
                            const subs = db.subsidiaries.filter(s => s.ledgerId === ledger.id);
                            return (
                              <div key={ledger.id} className="pr-4 border-r-[3px] border-blue-200">
                                <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2 text-sm md:text-base">
                                  <FolderOpen className="w-4 h-4 text-blue-600" />
                                  {ledger.name}
                                </h4>
                                {subs.length > 0 ? (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
                                    {subs.map(sub => (
                                      <div key={sub.id} className="bg-white border border-slate-200 rounded-xl p-3 md:p-4 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between group">
                                        <div>
                                          <p className="text-[10px] text-slate-400 font-bold mb-1.5">{ledger.name}</p>
                                          <p className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                                            <Tag className="w-3.5 h-3.5 text-emerald-500" />
                                            {sub.name}
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button onClick={() => handleEditSub(sub.id)} className="flex-1 text-xs font-bold flex justify-center items-center gap-1 text-blue-700 hover:text-white transition-colors bg-blue-50 hover:bg-blue-600 py-1.5 rounded-lg">
                                            <Edit className="w-3.5 h-3.5" />
                                            ویرایش
                                          </button>
                                          <button onClick={() => handleDeleteSub(sub.id)} className="flex-1 text-xs font-bold flex justify-center items-center gap-1 text-red-700 hover:text-white transition-colors bg-red-50 hover:bg-red-600 py-1.5 rounded-lg">
                                            <Trash2 className="w-3.5 h-3.5" />
                                            حذف
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-sm font-medium text-slate-400 pr-6">بدون آیتم</p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {db.subsidiaries.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60 min-h-[200px]">
                    <div className="text-4xl mb-2">📂</div>
                    <p>هنوز حسابی ثبت نشده است</p>
                  </div>
                )}
              </div>
            </div>
          )}`;

content = content.replace(targetSection, replacement);
fs.writeFileSync('src/App.tsx', content);
