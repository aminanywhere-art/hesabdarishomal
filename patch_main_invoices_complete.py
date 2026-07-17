import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

invoices_jsx = """          {activeView === "invoices" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              {/* بخش اول: تعریف کالا */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-4"><h3 className="font-bold text-lg text-slate-800 border-b pb-2 flex items-center gap-2"><Package className="w-5 h-5 text-indigo-500"/> تعریف و مدیریت کالاها</h3></div>
                <input type="text" placeholder="کد کالا" value={pCode} onChange={e=>setPCode(e.target.value)} className="p-2.5 border border-slate-200 rounded-xl font-mono text-center focus:ring-2 focus:ring-indigo-500 outline-none" dir="ltr" />
                <input type="text" placeholder="نام کالا" value={pName} onChange={e=>setPName(e.target.value)} className="p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
                <input type="number" placeholder="قیمت فروش (تومان)" value={pPrice} onChange={e=>setPPrice(e.target.value)} className="p-2.5 border border-slate-200 rounded-xl font-mono text-center focus:ring-2 focus:ring-indigo-500 outline-none" dir="ltr" />
                <button onClick={() => {
                  if(!pCode || !pName || !pPrice) return alert("همه فیلدها را پر کنید");
                  if (!db.products) db.products = [];
                  db.products.push({ id: Date.now().toString(), code: pCode, name: pName, price: Number(pPrice), stock: 0 });
                  setPCode(''); setPName(''); setPPrice('');
                  setDb({...db});
                  localStorage.setItem("GL_Business_DB", JSON.stringify(db));
                }} className="bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors">➕ افزودن کالا</button>
                
                {/* جدول کالاها */}
                <div className="md:col-span-4 overflow-x-auto mt-2">
                  <table className="w-full text-right border-collapse text-sm">
                    <thead><tr className="bg-slate-50 text-slate-600 border-b">
                      <th className="p-3 font-bold">کد کالا</th><th className="p-3 font-bold">نام کالا</th><th className="p-3 font-bold">قیمت پایه</th><th className="p-3 font-bold">موجودی انبار</th>
                    </tr></thead>
                    <tbody>
                      {(db?.products || []).map(p => (
                        <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="p-3 font-mono text-slate-500" dir="ltr">{p.code}</td>
                          <td className="p-3 font-bold text-slate-700">{p.name}</td>
                          <td className="p-3 font-mono text-green-600 font-bold" dir="ltr">{p.price.toLocaleString()}</td>
                          <td className="p-3 font-mono font-bold text-blue-600" dir="ltr">{p.stock || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* بخش دوم: صدور فاکتور فروش */}
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-2 h-full bg-green-500"></div>
                  <h3 className="font-bold text-lg text-slate-800 border-b pb-2 flex items-center gap-2 mr-3"><Receipt className="w-5 h-5 text-green-600" /> صدور فاکتور فروش جدید</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" placeholder="شماره فاکتور" value={invNumber} onChange={e=>setInvNumber(e.target.value)} className="p-2.5 border border-slate-200 rounded-xl font-mono text-center focus:ring-2 focus:ring-green-500 outline-none" dir="ltr" />
                    <select value={invCustomer} onChange={e=>setInvCustomer(e.target.value)} className="p-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-green-500 outline-none">
                      <option value="">👤 انتخاب خریدار...</option>
                      {(db?.tafsilis || []).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      {(db?.subsidiaries || []).filter(s => !db?.tafsilis?.some(t=>t.subsidiaryId===s.id)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    
                    <select onChange={e => {
                      if(!e.target.value) return;
                      const prod = (db.products || []).find(p=>p.id===e.target.value);
                      if(prod) {
                        setSelectedItems([...selectedItems, { productId: prod.id, qty: 1, price: prod.price }]);
                      }
                      e.target.value = "";
                    }} className="p-2.5 border border-slate-200 rounded-xl bg-slate-50 font-bold text-green-700 md:col-span-2 focus:ring-2 focus:ring-green-500 outline-none">
                      <option value="">🛒 انتخاب و افزودن کالا به فاکتور...</option>
                      {(db?.products || []).map(p => <option key={p.id} value={p.id}>{p.name} ({p.price.toLocaleString()})</option>)}
                    </select>
                  </div>

                  {/* لیست اقلام فاکتور جاری */}
                  {selectedItems.length > 0 && (
                    <div className="border border-green-100 rounded-xl p-3 bg-green-50/50 space-y-2">
                      {selectedItems.map((item, index) => {
                        const p = (db.products || []).find(prod=>prod.id===item.productId);
                        return (
                          <div key={index} className="flex justify-between items-center bg-white p-2.5 rounded-lg shadow-sm border border-slate-100 text-sm">
                            <span className="font-bold text-slate-700">{p?.name}</span>
                            <div className="flex items-center gap-3">
                              <label className="text-slate-500 text-xs flex items-center gap-1">تعداد: 
                                <input type="number" value={item.qty} onChange={e => {
                                  selectedItems[index].qty = Number(e.target.value);
                                  setSelectedItems([...selectedItems]);
                                }} className="w-14 p-1 border rounded text-center font-mono" dir="ltr" />
                              </label>
                              <span className="font-mono font-bold text-green-700" dir="ltr">{(item.qty * item.price).toLocaleString()} <span className="text-[10px] text-slate-400">تومان</span></span>
                              <button onClick={() => setSelectedItems(selectedItems.filter((_,i)=>i!==index))} className="text-red-500 hover:bg-red-50 p-1 rounded-md font-bold transition-colors"><Trash2 className="w-4 h-4"/></button>
                            </div>
                          </div>
                        );
                      })}
                      
                      <div className="flex justify-between items-center pt-3 mt-3 border-t border-green-200 font-bold text-base text-slate-800">
                        <span>جمع کل فاکتور:</span>
                        <span className="font-mono text-xl text-green-700" dir="ltr">
                          {selectedItems.reduce((sum, item) => sum + (item.qty * item.price), 0).toLocaleString()} <span className="text-sm">تومان</span>
                        </span>
                      </div>

                      <button onClick={() => {
                        if(!invNumber || !invCustomer || selectedItems.length === 0) return alert("اطلاعات فاکتور ناقص است");
                        
                        const currentYear = new Date().toLocaleDateString('fa-IR-u-nu-latn').split('/')[0];
                        if ((db?.closedYears || []).includes(Number(currentYear))) {
                          return alert(`⛔ سال مالی ${currentYear} بسته شده است. امکان صدور فاکتور وجود ندارد.`);
                        }

                        const total = selectedItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
                        
                        const incomeLedger = (db?.ledgers || []).find(l => String(l.code) === '40');
                        const incomeAccount = (db?.subsidiaries || []).find(s => s.ledgerId === incomeLedger?.id);

                        if(!incomeAccount) return alert("⚠️ خطای سیستم: حساب درآمد عملیاتی (کد ۴۰) تعریف نشده است.");

                        if (!db.invoices) db.invoices = [];
                        if (!db.transactions) db.transactions = [];

                        db.invoices.push({ id: Date.now().toString(), invoiceNumber: invNumber, customerId: invCustomer, date: new Date().toLocaleDateString('fa-IR'), items: selectedItems, totalAmount: total });

                        db.transactions.push({
                          id: "INV-" + Date.now().toString(),
                          date: new Date().toLocaleDateString('fa-IR-u-nu-latn'),
                          type: 'transfer',
                          amount: total,
                          debitAccountId: invCustomer,
                          creditAccountId: incomeAccount.id,
                          description: `صدور فاکتور فروش ش ${invNumber}`
                        });

                        selectedItems.forEach(item => {
                          const p = db.products.find(prod => prod.id === item.productId);
                          if (p) p.stock = (p.stock || 0) - item.qty;
                        });

                        setInvNumber(''); setInvCustomer(''); setSelectedItems([]);
                        setDb({...db});
                        localStorage.setItem("GL_Business_DB", JSON.stringify(db));
                        alert("🎉 فاکتور صادر شد، از موجودی انبار کسر شد و سند حسابداری آن با موفقیت به ثبت رسید!");
                      }} className="w-full py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-lg mt-3 flex justify-center items-center gap-2">💾 ثبت قطعی فاکتور و ارسال سند به حسابداری</button>
                    </div>
                  )}
                </div>

                {/* بخش سوم: صدور فاکتور خرید */}
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-2 h-full bg-blue-500"></div>
                  <h3 className="font-bold text-lg text-slate-800 border-b pb-2 flex items-center gap-2 mr-3"><ShoppingCart className="w-5 h-5 text-blue-600" /> 📥 صدور فاکتور خرید (ورود به انبار)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" placeholder="شماره فاکتور" value={purNumber} onChange={e=>setPurNumber(e.target.value)} className="p-2.5 border border-slate-200 rounded-xl font-mono text-center focus:ring-2 focus:ring-blue-500 outline-none" dir="ltr" />
                    <select value={purSupplier} onChange={e=>setPurSupplier(e.target.value)} className="p-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="">👤 انتخاب تامین‌کننده / فروشنده...</option>
                      {(db?.tafsilis || []).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      {(db?.subsidiaries || []).filter(s => !db?.tafsilis?.some(t=>t.subsidiaryId===s.id)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    
                    <select onChange={e => {
                      if(!e.target.value) return;
                      const prod = (db.products || []).find(p=>p.id===e.target.value);
                      if(prod) {
                        setPurSelectedItems([...purSelectedItems, { productId: prod.id, qty: 1, price: prod.price }]);
                      }
                      e.target.value = "";
                    }} className="p-2.5 border border-slate-200 rounded-xl bg-slate-50 font-bold text-blue-700 md:col-span-2 focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="">🛒 انتخاب و افزودن کالا به فاکتور خرید...</option>
                      {(db?.products || []).map(p => <option key={p.id} value={p.id}>{p.name} ({p.price.toLocaleString()})</option>)}
                    </select>
                  </div>

                  {/* لیست اقلام فاکتور خرید جاری */}
                  {purSelectedItems.length > 0 && (
                    <div className="border border-blue-100 rounded-xl p-3 bg-blue-50/50 space-y-2">
                      {purSelectedItems.map((item, index) => {
                        const p = (db.products || []).find(prod=>prod.id===item.productId);
                        return (
                          <div key={index} className="flex justify-between items-center bg-white p-2.5 rounded-lg shadow-sm border border-slate-100 text-sm">
                            <span className="font-bold text-slate-700">{p?.name}</span>
                            <div className="flex items-center gap-3">
                              <label className="text-slate-500 text-xs flex items-center gap-1">تعداد: 
                                <input type="number" value={item.qty} onChange={e => {
                                  purSelectedItems[index].qty = Number(e.target.value);
                                  setPurSelectedItems([...purSelectedItems]);
                                }} className="w-14 p-1 border rounded text-center font-mono" dir="ltr" />
                              </label>
                              <label className="text-slate-500 text-xs flex items-center gap-1">قیمت خرید: 
                                <input type="number" value={item.price} onChange={e => {
                                  purSelectedItems[index].price = Number(e.target.value);
                                  setPurSelectedItems([...purSelectedItems]);
                                }} className="w-24 p-1 border rounded text-center font-mono" dir="ltr" />
                              </label>
                              <span className="font-mono font-bold text-blue-700 hidden md:inline" dir="ltr">{(item.qty * item.price).toLocaleString()} <span className="text-[10px] text-slate-400">تومان</span></span>
                              <button onClick={() => setPurSelectedItems(purSelectedItems.filter((_,i)=>i!==index))} className="text-red-500 hover:bg-red-50 p-1 rounded-md font-bold transition-colors"><Trash2 className="w-4 h-4"/></button>
                            </div>
                          </div>
                        );
                      })}
                      
                      <div className="flex justify-between items-center pt-3 mt-3 border-t border-blue-200 font-bold text-base text-slate-800">
                        <span>جمع کل فاکتور:</span>
                        <span className="font-mono text-xl text-blue-700" dir="ltr">
                          {purSelectedItems.reduce((sum, item) => sum + (item.qty * item.price), 0).toLocaleString()} <span className="text-sm">تومان</span>
                        </span>
                      </div>

                      <button onClick={() => {
                        if(!purNumber || !purSupplier || purSelectedItems.length === 0) return alert("اطلاعات فاکتور ناقص است");
                        
                        const currentYear = new Date().toLocaleDateString('fa-IR-u-nu-latn').split('/')[0];
                        if ((db?.closedYears || []).includes(Number(currentYear))) {
                          return alert(`⛔ سال مالی ${currentYear} بسته شده است. امکان صدور فاکتور وجود ندارد.`);
                        }

                        const total = purSelectedItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
                        
                        const inventoryLedger = (db?.ledgers || []).find(l => String(l.code) === '11');
                        const inventoryAccount = (db?.subsidiaries || []).find(s => s.ledgerId === inventoryLedger?.id);

                        if(!inventoryAccount) return alert("⚠️ خطای سیستم: حساب موجودی کالا (کد ۱۱) برای شارژ انبار تعریف نشده است.");

                        if (!db.purchaseInvoices) db.purchaseInvoices = [];
                        if (!db.transactions) db.transactions = [];

                        db.purchaseInvoices.push({ id: Date.now().toString(), invoiceNumber: purNumber, customerId: purSupplier, date: new Date().toLocaleDateString('fa-IR'), items: purSelectedItems, totalAmount: total });

                        db.transactions.push({
                          id: "PINV-" + Date.now().toString(),
                          date: new Date().toLocaleDateString('fa-IR-u-nu-latn'),
                          type: 'transfer',
                          amount: total,
                          debitAccountId: inventoryAccount.id,
                          creditAccountId: purSupplier,
                          description: `خرید کالا فاکتور ش ${purNumber}`
                        });

                        purSelectedItems.forEach(item => {
                          const p = db.products.find(prod => prod.id === item.productId);
                          if (p) p.stock = (p.stock || 0) + item.qty;
                        });

                        setPurNumber(''); setPurSupplier(''); setPurSelectedItems([]);
                        setDb({...db});
                        localStorage.setItem("GL_Business_DB", JSON.stringify(db));
                        alert("✅ فاکتور خرید صادر شد، انبار شارژ شد و سند اتوماتیک ثبت گردید!");
                      }} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg mt-3 flex justify-center items-center gap-2">💾 ثبت قطعی خرید و شارژ انبار</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>"""

content = content.replace("        </section>", invoices_jsx)

with open('src/App.tsx', 'w') as f:
    f.write(content)
