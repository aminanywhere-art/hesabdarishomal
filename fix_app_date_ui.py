import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_ui = """                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">
                      مبلغ ({db?.profile?.currency || "تومان"})
                    </label>"""

new_ui = """                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">تاریخ ثبت</label>
                    <div className="flex gap-2 w-full" dir="ltr">
                      <select value={txYear} onChange={(e) => setTxYear(e.target.value)} className="w-1/3 p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-center font-mono">
                        {[...Array(15)].map((_, i) => <option key={i} value={1400 + i}>{1400 + i}</option>)}
                      </select>
                      <select value={txMonth} onChange={(e) => setTxMonth(e.target.value)} className="w-1/3 p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-center" dir="rtl">
                        {['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'].map((m, i) => (
                          <option key={i+1} value={String(i+1).padStart(2, '0')}>{m}</option>
                        ))}
                      </select>
                      <select value={txDay} onChange={(e) => setTxDay(e.target.value)} className="w-1/3 p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-center font-mono">
                        {[...Array(31)].map((_, i) => <option key={i+1} value={String(i+1).padStart(2, '0')}>{String(i+1).padStart(2, '0')}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">
                      مبلغ ({db?.profile?.currency || "تومان"})
                    </label>"""

content = content.replace(old_ui, new_ui)

with open('src/App.tsx', 'w') as f:
    f.write(content)
