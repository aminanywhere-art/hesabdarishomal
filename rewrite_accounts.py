import re

with open('src/App.tsx', 'r') as f:
    lines = f.readlines()

first_start = 1884
first_end = 2099
second_start = 2573
second_end = 2748

tree_lines = lines[second_start + 2 : second_end]

wrapper_start = """          {activeView === "accounts" && (
            <div className="flex flex-col lg:flex-row gap-6 items-start w-full mt-6 animate-in fade-in slide-in-from-bottom-4">
              <div className="w-full lg:w-2/3 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
"""
wrapper_middle = """              </div>
              <div className="w-full lg:w-1/3 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 sticky top-6">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <span className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">➕</span>
                  تعریف حساب اختصاصی (سریع)
                </h3>
                
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-slate-700">نام حساب (کامل)</label>
                    <input 
                      type="text" 
                      placeholder="مثلاً: دارایی‌های غیرجاری، هزینه اینترنت..."
                      className="w-full p-3.5 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none bg-slate-50 focus:bg-white text-sm transition-all"
                      value={customAccName || ''}
                      onChange={e => setCustomAccName(e.target.value)}
                    />
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-slate-700">گروه حساب</label>
                    <select 
                      className="w-full p-3.5 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none bg-slate-50 focus:bg-white text-sm transition-all"
                      value={customAccCategory || 'asset'}
                      onChange={e => setCustomAccCategory(e.target.value)}
                    >
                      <option value="asset">دارایی‌ها</option>
                      <option value="liability">بدهی‌ها</option>
                      <option value="equity">سرمایه</option>
                      <option value="income">درآمدها</option>
                      <option value="expense">هزینه‌ها</option>
                    </select>
                  </div>
                  
                  <button 
                    onClick={() => {
                      if (!customAccName.trim()) return;
                      const newAcc = { id: 'cust_' + Date.now(), name: customAccName, category: customAccCategory || 'asset' };
                      const newDb = { ...db, customAccounts: [...(db.customAccounts || []), newAcc] };
                      setDb(newDb);
                      localStorage.setItem('GL_Business_DB', JSON.stringify(newDb));
                      setCustomAccName('');
                      alert('حساب با موفقیت ذخیره شد!');
                    }}
                    className="w-full mt-4 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all flex justify-center items-center gap-2"
                  >
                    <span>💾</span> ذخیره حساب
                  </button>
                </div>
              </div>
            </div>
          )}
"""

new_lines = []
for i in range(len(lines)):
    if i == first_start:
        pass # skip first block
    elif i > first_start and i <= first_end:
        pass
    elif i == second_start:
        new_lines.append(wrapper_start)
        new_lines.extend(tree_lines)
        new_lines.append(wrapper_middle)
    elif i > second_start and i <= second_end:
        pass
    else:
        new_lines.append(lines[i])

with open('src/App.tsx', 'w') as f:
    f.write(''.join(new_lines))

