import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_group = """                  <details key={groupId} className="group border-2 border-slate-100 rounded-2xl bg-slate-50 shadow-sm [&_summary::-webkit-details-marker]:hidden">"""
new_group = """                  <details key={groupId} className="group border-2 border-slate-100 rounded-2xl bg-slate-50 shadow-sm [&_summary::-webkit-details-marker]:hidden border-r-4 border-r-indigo-500">"""

old_ledger = """                        <details key={ledger.id} className="group/ledger bg-white rounded-xl shadow-sm border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
                          <summary className="cursor-pointer flex justify-between items-center p-3 list-none outline-none hover:bg-slate-50 transition-colors rounded-xl">"""
new_ledger = """                        <details key={ledger.id} className="group/ledger bg-white rounded-xl shadow-sm border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
                          <summary className="cursor-pointer flex justify-between items-center p-3 list-none outline-none hover:bg-slate-50 transition-colors rounded-xl border-r-4 border-r-blue-500">"""

old_sub = """                              <details key={sub.id} className="group/sub bg-slate-50 rounded-lg border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
                                <summary className="cursor-pointer flex justify-between items-center p-2.5 list-none outline-none hover:bg-slate-100 transition-colors rounded-lg">"""
new_sub = """                              <details key={sub.id} className="group/sub bg-slate-50 rounded-lg border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
                                <summary className="cursor-pointer flex justify-between items-center p-2.5 list-none outline-none hover:bg-slate-100 transition-colors rounded-lg border-r-4 border-r-emerald-500">"""

old_tafsili = """                                      <div key={t.id} className="flex justify-between items-center bg-white p-2 rounded text-sm shadow-sm">"""
new_tafsili = """                                      <div key={t.id} className="flex justify-between items-center bg-white p-2 rounded text-sm shadow-sm border-r-4 border-r-purple-500">"""

content = content.replace(old_group, new_group)
content = content.replace(old_ledger, new_ledger)
content = content.replace(old_sub, new_sub)
content = content.replace(old_tafsili, new_tafsili)

with open('src/App.tsx', 'w') as f:
    f.write(content)

