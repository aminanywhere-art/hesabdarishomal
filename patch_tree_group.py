import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_group = """                      <details key={groupId} className="group bg-white rounded-2xl shadow-sm border border-slate-200 [&_summary::-webkit-details-marker]:hidden">
                        <summary className="cursor-pointer flex justify-between items-center p-4 outline-none">
                          <div className="flex items-center gap-3">
                            <span className="text-slate-400 transition-transform group-open:rotate-90">▶</span>
                            <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                            <h3 className="font-bold text-lg text-slate-800">{groupNames[groupId as keyof typeof groupNames]}</h3>
                          </div>"""

new_group = """                      <details key={groupId} className="group bg-white rounded-2xl shadow-sm border border-slate-200 [&_summary::-webkit-details-marker]:hidden border-r-4 border-r-indigo-500">
                        <summary className="cursor-pointer flex justify-between items-center p-4 outline-none">
                          <div className="flex items-center gap-3">
                            <span className="text-slate-400 transition-transform group-open:rotate-90">▶</span>
                            <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center"><Wallet className="w-4 h-4" /></span>
                            <h3 className="font-bold text-lg text-slate-800">{groupNames[groupId as keyof typeof groupNames]}</h3>
                          </div>"""

content = content.replace(old_group, new_group)

with open('src/App.tsx', 'w') as f:
    f.write(content)

