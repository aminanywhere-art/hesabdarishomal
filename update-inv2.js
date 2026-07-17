import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

const newField = `                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-600">نقطه سفارش</label>
                      <input 
                        type="number" 
                        value={invMinQty} 
                        onChange={e => setInvMinQty(e.target.value)} 
                        placeholder="حداقل" 
                        className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 transition-colors" 
                        min="0"
                      />
                    </div>`;

content = content.replace(
  '                      />\n                    </div>\n                    \n                    <div className="md:col-span-5 flex items-center justify-between mt-2">',
  '                      />\n' + newField + '\n                    \n                    <div className="md:col-span-5 flex items-center justify-between mt-2">'
);

fs.writeFileSync('src/App.tsx', content);
