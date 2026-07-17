import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_ui = """                    <label className="text-xs font-bold text-slate-600">
                      نام دسته جدید
                    </label>
                    <input
                      type="text"
                      value={newLedgerName}
                      onChange={(e) => setNewLedgerName(e.target.value)}
                      placeholder={getPlaceholderExample(groupId)}
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                    />"""

new_ui = """                    <label className="text-xs font-bold text-slate-600">
                      نام دسته جدید
                    </label>
                    <input
                      type="text"
                      value={newLedgerName}
                      onChange={(e) => setNewLedgerName(e.target.value)}
                      placeholder={getPlaceholderExample(groupId)}
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                    />
                    <label className="text-xs font-bold text-slate-600 mt-2">
                      کد حساب کل (اختیاری)
                    </label>
                    <input
                      type="text"
                      value={newLedgerCode}
                      onChange={(e) => setNewLedgerCode(e.target.value)}
                      placeholder="کد یکتا، مثلا 10"
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 font-mono"
                      dir="ltr"
                    />"""

content = content.replace(old_ui, new_ui)

with open('src/App.tsx', 'w') as f:
    f.write(content)
