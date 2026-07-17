import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# Make sure txAmount is using type text and has formatted value.
# Also add the paragraph with numberToPersianWords.
def replacer(m):
    return f"""<div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">مبلغ ({{db?.profile?.currency || 'تومان'}})</label>
                    <input type="text" value={{txAmount ? Number(txAmount.toString().replace(/,/g, '')).toLocaleString() : ''}} onChange={{e => {{
                        const val = e.target.value.replace(/,/g, '');
                        if (!isNaN(Number(val))) setTxAmount(val);
                      }}}} placeholder="مثلاً: 10000" className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" required />
                    {{txAmount && !isNaN(Number(txAmount)) && <p className="text-xs text-slate-500 mt-1">{{numberToPersianWords(Number(txAmount.toString().replace(/,/g, '')))}} {{db?.profile?.currency || 'تومان'}}</p>}}
                  </div>"""

code = re.sub(r'<div className="flex flex-col gap-1\.5">\s*<label className="text-xs font-bold text-slate-600">مبلغ.*?</div>', replacer, code, flags=re.DOTALL)


# 4. Add Edit and Delete buttons for Subsidiaries
# First let's find the rendering of subsidiaries in the accounts view.
# It should look something like:
# <div key={s.id} className="flex justify-between items-center p-3 hover:bg-slate-50 border-b border-slate-100 last:border-0 cursor-pointer" onClick={() => handleEditSub(s.id)}>
# ...
# </div>
# Wait, currently there might not be a `handleEditSub`. Let's see how they are rendered.
