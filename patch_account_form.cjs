const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const targetButtons = `<div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                    <button 
                      type="button"
                      className={\`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors \${accountLevel === 'kol' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-500 hover:text-slate-700'}\`}
                      onClick={() => { setAccountLevel('kol'); setCustomAccCategory(''); }}
                    >
                      حساب کل
                    </button>
                    <button 
                      type="button"
                      className={\`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors \${accountLevel === 'moein' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-500 hover:text-slate-700'}\`}
                      onClick={() => { setAccountLevel('moein'); setCustomAccCategory(''); }}
                    >
                      حساب معین
                    </button>
                    <button 
                      type="button"
                      className={\`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors \${accountLevel === 'tafsili' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-500 hover:text-slate-700'}\`}
                      onClick={() => { setAccountLevel('tafsili'); setCustomAccCategory(''); }}
                    >
                      حساب تفصیلی
                    </button>
                  </div>`;

const newButtons = `<div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                    {isAdminMode && (
                      <>
                    <button 
                      type="button"
                      className={\`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors \${accountLevel === 'kol' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-500 hover:text-slate-700'}\`}
                      onClick={() => { setAccountLevel('kol'); setCustomAccCategory(''); }}
                    >
                      حساب کل
                    </button>
                    <button 
                      type="button"
                      className={\`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors \${accountLevel === 'moein' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-500 hover:text-slate-700'}\`}
                      onClick={() => { setAccountLevel('moein'); setCustomAccCategory(''); }}
                    >
                      حساب معین
                    </button>
                      </>
                    )}
                    <button 
                      type="button"
                      className={\`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors \${accountLevel === 'tafsili' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-500 hover:text-slate-700'}\`}
                      onClick={() => { setAccountLevel('tafsili'); setCustomAccCategory(''); }}
                    >
                      حساب تفصیلی
                    </button>
                  </div>`;

content = content.replace(targetButtons, newButtons);

const oldInit = `const [accountLevel, setAccountLevel] = useState("kol");`;
const newInit = `const [accountLevel, setAccountLevel] = useState("tafsili");`;
content = content.replace(oldInit, newInit);

fs.writeFileSync('src/App.tsx', content);
