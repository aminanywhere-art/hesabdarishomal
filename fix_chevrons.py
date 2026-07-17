import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Replace group arrow
content = content.replace(
    '<span className="bg-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-sm transition-transform group-open:rotate-90">▶</span>',
    '<span className="text-indigo-500 transition-transform duration-300 group-open:-rotate-90"><ChevronLeft className="w-5 h-5" /></span>'
)

# Replace ledger arrow
content = content.replace(
    '<span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-xs transition-transform group-open/ledger:rotate-90">▶</span>',
    '<span className="text-slate-400 transition-transform duration-300 group-open/ledger:-rotate-90"><ChevronLeft className="w-4 h-4" /></span>'
)

with open('src/App.tsx', 'w') as f:
    f.write(content)
