import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Add toggle in profile
const toggleHtml = `                <div className="pt-4 border-t border-slate-100 flex flex-col gap-4">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Package className="w-5 h-5 text-blue-600" />
                    افزونه‌ها
                  </h3>
                  <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <div>
                      <p className="font-bold text-slate-800 text-sm">فعال‌سازی سیستم انبار</p>
                      <p className="text-xs text-slate-500 mt-1">مدیریت موجودی کالاها و مواد اولیه</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={profileEnableInventory} onChange={(e) => setProfileEnableInventory(e.target.checked)} />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-[22px] peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
`;

content = content.replace('                <button \n                  type="submit" \n                  className="mt-2 bg-blue-600 hover:bg-blue-700', toggleHtml + '                <button \n                  type="submit" \n                  className="mt-2 bg-blue-600 hover:bg-blue-700');

// 2. Add "انبار من" tab to Sidebar
const invTabHtml = `
            {db.profile?.enableInventory && (
              <button 
                onClick={() => setActiveView('inventory')}
                className={\`flex-1 py-2.5 px-2 text-xs md:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 \${activeView === 'inventory' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}\`}
              >
                <Package className="w-4 h-4 hidden sm:block" />
                انبار من
              </button>
            )}
`;
content = content.replace('              تراکنش‌ها\n            </button>\n          </div>', '              تراکنش‌ها\n            </button>' + invTabHtml + '          </div>');

// 3. Remove Add Transaction buttons from Dashboard & Dashboard link to transactions
content = content.replace(`              <button 
                onClick={() => { setActiveView('transactions'); setTxTab('receive'); }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                <PlusCircle className="w-5 h-5" />
                ثبت دریافت جدید
              </button>
              
              <button 
                onClick={() => { setActiveView('transactions'); setTxTab('pay'); }}
                className="bg-red-600 hover:bg-red-700 text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                <PlusCircle className="w-5 h-5" />
                ثبت پرداخت جدید
              </button>`, '');

content = content.replace(`                  <button onClick={() => setActiveView('transactions')} className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors">
                    مشاهده همه
                  </button>`, '');

fs.writeFileSync('src/App.tsx', content);
