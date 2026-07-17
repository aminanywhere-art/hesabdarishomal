import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_group_header = """                      <h4 className="font-bold text-lg text-indigo-800 flex items-center gap-2">
                        <span className="bg-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-sm transition-transform group-open:rotate-90">▶</span>
                        <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded text-sm">گروه</span>
                        {groupNames[groupId as keyof typeof groupNames]}
                      </h4>"""

new_group_header = """                      <h4 className="font-bold text-lg text-indigo-800 flex items-center gap-2">
                        <span className="bg-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-sm transition-transform group-open:rotate-90">▶</span>
                        <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded text-sm flex items-center gap-1"><Wallet className="w-3 h-3" />گروه</span>
                        {groupNames[groupId as keyof typeof groupNames]}
                      </h4>"""

old_ledger_header = """                            <h5 className="font-bold text-slate-700 flex items-center gap-2">
                              <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-xs transition-transform group-open/ledger:rotate-90">▶</span>
                              <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-xs">کل</span>
                              {ledger.name}
                            </h5>"""

new_ledger_header = """                            <h5 className="font-bold text-slate-700 flex items-center gap-2">
                              <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-xs transition-transform group-open/ledger:rotate-90">▶</span>
                              <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded text-xs flex items-center gap-1"><BookOpen className="w-3 h-3" />کل</span>
                              {ledger.name}
                            </h5>"""

old_sub_header = """                                    <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded text-[10px]">معین</span>
                                    {sub.name}
                                  </span>"""

new_sub_header = """                                    <span className="bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded text-[10px] flex items-center gap-1"><FolderOpen className="w-3 h-3" />معین</span>
                                    {sub.name}
                                  </span>"""

old_tafsili_header = """                                          <span className="bg-purple-50 text-purple-500 px-2 py-0.5 rounded text-[10px]">تفصیلی</span>
                                          {t.name}
                                        </span>"""

new_tafsili_header = """                                          <span className="bg-purple-100 text-purple-600 px-2 py-0.5 rounded text-[10px] flex items-center gap-1"><FileText className="w-3 h-3" />تفصیلی</span>
                                          {t.name}
                                        </span>"""

content = content.replace(old_group_header, new_group_header)
content = content.replace(old_ledger_header, new_ledger_header)
content = content.replace(old_sub_header, new_sub_header)
content = content.replace(old_tafsili_header, new_tafsili_header)

with open('src/App.tsx', 'w') as f:
    f.write(content)

