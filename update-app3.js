import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

const inventoryViewCode = `
          {activeView === 'inventory' && (
            <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col min-h-0 animate-in fade-in slide-in-from-bottom-4">
              <div className="p-4 md:p-5 border-b border-slate-100 bg-white flex justify-between items-center shrink-0">
                <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-600" />
                  مدیریت انبار
                </h2>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 md:p-5 no-scrollbar flex flex-col gap-6">
                
                <div className="bg-slate-50 border border-slate-100 p-4 md:p-5 rounded-2xl">
                  <h3 className="text-sm font-bold text-slate-700 mb-4">تعریف کالای جدید</h3>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!invName || !invUnit || !invQty) return;
                    addInventoryItem(db, invName, invUnit, Number(invQty));
                    setDb(getDB());
                    setInvName('');
                    setInvUnit('');
                    setInvQty('');
                    setInvSuccessMsg('کالا با موفقیت به انبار اضافه شد!');
                    setTimeout(() => setInvSuccessMsg(''), 3000);
                  }} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    
                    <div className="flex flex-col gap-1.5 md:col-span-2">
                      <label className="text-xs font-bold text-slate-600">نام کالا / مواد اولیه</label>
                      <input 
                        type="text" 
                        value={invName} 
                        onChange={e => setInvName(e.target.value)} 
                        placeholder="مثال: قهوه اسپرسو" 
                        className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 transition-colors" 
                        required 
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-600">واحد شمارش</label>
                      <input 
                        type="text" 
                        value={invUnit} 
                        onChange={e => setInvUnit(e.target.value)} 
                        placeholder="مثال: کیلوگرم" 
                        className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 transition-colors" 
                        required 
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-600">موجودی اولیه</label>
                      <input 
                        type="number" 
                        value={invQty} 
                        onChange={e => setInvQty(e.target.value)} 
                        placeholder="0" 
                        className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 transition-colors" 
                        required 
                        min="0"
                      />
                    </div>
                    
                    <div className="md:col-span-4 flex items-center justify-between mt-2">
                      <p className="text-xs font-bold text-emerald-600">{invSuccessMsg}</p>
                      <button 
                        type="submit" 
                        disabled={!invName || !invUnit || !invQty}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" />
                        ثبت کالا
                      </button>
                    </div>
                  </form>
                </div>
                
                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-4 border-b border-slate-100 pb-2">لیست کالاها</h3>
                  {db.inventory && db.inventory.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                      {db.inventory.slice().reverse().map(item => (
                        <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between hover:border-blue-300 transition-colors shadow-sm">
                          <div>
                            <p className="font-bold text-slate-800 text-sm mb-1">{item.name}</p>
                            <p className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded inline-block">{item.unit}</p>
                          </div>
                          <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 p-1.5 rounded-xl">
                            <button 
                              onClick={() => { updateInventoryQuantity(db, item.id, -1); setDb(getDB()); }}
                              className="w-7 h-7 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:text-red-600 hover:border-red-300 transition-colors active:scale-95"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-mono font-black text-slate-800 w-8 text-center">{item.quantity}</span>
                            <button 
                              onClick={() => { updateInventoryQuantity(db, item.id, 1); setDb(getDB()); }}
                              className="w-7 h-7 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:text-emerald-600 hover:border-emerald-300 transition-colors active:scale-95"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 text-slate-400 opacity-60 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <Package className="w-10 h-10 mb-2 opacity-50" />
                      <p className="text-sm font-medium">کالایی در انبار ثبت نشده است</p>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}
`;

content = content.replace(
  '{activeView === \'transactions\' && (',
  inventoryViewCode + '\n          {activeView === \'transactions\' && ('
);

fs.writeFileSync('src/App.tsx', content);
