import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_ledger = """                                <summary className="cursor-pointer flex justify-between items-center p-3 outline-none hover:bg-slate-100 transition-colors rounded-xl">
                                  <div className="flex items-center gap-2">
                                    <span className="text-slate-400 text-sm transition-transform group-open/ledger:rotate-90">▶</span>
                                    <span className="text-blue-500 font-bold flex items-center gap-1"><FolderOpen className="w-4 h-4" /> {ledger.name}</span>
                                  </div>"""

new_ledger = """                                <summary className="cursor-pointer flex justify-between items-center p-3 outline-none hover:bg-slate-100 transition-colors rounded-xl border-r-4 border-r-blue-500">
                                  <div className="flex items-center gap-2">
                                    <span className="text-slate-400 text-sm transition-transform group-open/ledger:rotate-90">▶</span>
                                    <span className="text-blue-700 font-bold flex items-center gap-1"><BookOpen className="w-4 h-4" /> {ledger.name}</span>
                                  </div>"""

old_sub = """                                          <summary className="cursor-pointer flex justify-between items-center p-3 outline-none hover:bg-slate-50 transition-colors rounded-lg">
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
                                            </div>"""

new_sub = """                                          <summary className="cursor-pointer flex justify-between items-center p-3 outline-none hover:bg-slate-50 transition-colors rounded-lg border-r-4 border-r-emerald-500">
                                            <div className="flex items-center gap-2">
                                              {tafsilis.length > 0 ? (
                                                <span className="text-slate-400 text-xs transition-transform group-open/sub:rotate-90">▶</span>
                                              ) : (
                                                <span className="w-3"></span>
                                              )}
                                              <span className="text-emerald-700 font-bold flex items-center gap-2 text-sm">
                                                <FolderOpen className="w-4 h-4" />
                                                {sub.name}
                                              </span>
                                            </div>"""

old_tafsili = """                                                <div key={t.id} className="flex justify-between items-center bg-white p-2.5 rounded border border-slate-100 shadow-sm">
                                                  <span className="text-slate-600 flex items-center gap-2 text-sm font-medium">
                                                    <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                                                    {t.name}
                                                  </span>"""

new_tafsili = """                                                <div key={t.id} className="flex justify-between items-center bg-white p-2.5 rounded border border-slate-100 shadow-sm border-r-4 border-r-purple-500">
                                                  <span className="text-purple-700 font-bold flex items-center gap-2 text-sm">
                                                    <FileText className="w-4 h-4" />
                                                    {t.name}
                                                  </span>"""

content = content.replace(old_ledger, new_ledger)
content = content.replace(old_sub, new_sub)
content = content.replace(old_tafsili, new_tafsili)

with open('src/App.tsx', 'w') as f:
    f.write(content)

