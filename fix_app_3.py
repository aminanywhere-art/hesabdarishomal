import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# Add Persian words for txAmount
# Right after:
#  placeholder="0" className="bg-white border border-slate-200 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" dir="ltr" required min="1" />
new_tx_input = """ placeholder="0" className="bg-white border border-slate-200 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" dir="ltr" required min="1" />
                    {txAmount && !isNaN(Number(txAmount)) && <p className="text-xs text-slate-500 mt-1">{numberToPersianWords(Number(txAmount))} {db?.profile?.currency || 'تومان'}</p>}
"""
code = code.replace(
    ' placeholder="0" className="bg-white border border-slate-200 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" dir="ltr" required min="1" />',
    new_tx_input
)


# Edit and Trash buttons for Subsidiary Accounts
# Wait, I need to know how Subsidiary accounts are rendered to add Edit and Delete icons.
