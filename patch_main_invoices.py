import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

invoices_jsx = """          {activeView === "invoices" && (
            <div className="space-y-6 p-4">
              {/* بخش اول: تعریف کالا */}
              <div className="bg-white p-5 rounded-2xl border shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-4"><h3 className="font-bold text-lg text-slate-800 border-b pb-2">📦 تعریف و مدیریت کالاها</h3></div>
                <input type="text" placeholder="کد کالا" value={pCode} onChange={e=>setPCode(e.target.value)} className="p-2.5 border rounded-xl font-mono text-center" dir="ltr" />
                <input type="text" placeholder="نام کالا" value={pName} onChange={e=>setPName(e.target.value)} className="p-2.5 border rounded-xl" />
                <input type="number" placeholder="قیمت فروش (تومان)" value={pPrice} onChange={e=>setPPrice(e.target.value)} className="p-2.5 border rounded-xl font-mono text-center" dir="ltr" />
                <button onClick={() => {
                  if(!pCode || !pName || !pPrice) return alert("همه فیلدها را پر کنید");
                  if (!db.products) db.products = [];
                  db.products.push({ id: Date.now().toString(), code: pCode, name: pName, price: Number(pPrice) });
                  setPCode(''); setPName(''); setPPrice('');
                  setDb({...db});
                  localStorage.setItem("GL_Business_DB", JSON.stringify(db));
                }} className="bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors">➕ افزودن کالا</button>
                
                {/* جدول کالاها */}
                <div className="md:col-span-4 overflow-x-auto mt-2">
                  <table className="w-full text-right border-collapse text-sm">
                    <thead><tr className="bg-slate-50 text-slate-600 border-b">
                      <th className="p-2">کد کالا</th><th className="p-2">نام کالا</th><th className="p-2">قیمت پایه</th>
                    </tr></thead>
                    <tbody>
                      {(db?.products || []).map(p => (
                        <tr key={p.id} className="border-b hover:bg-slate-50"><td className="p-2 font-mono" dir="ltr">{p.code}</td><td className="p-2">{p.name}</td><td className="p-2 font-mono" dir="ltr">{p.price.toLocaleString()}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* بخش دوم: صدور فاکتور فروش */}
              <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
                <h3 className="font-bold text-lg text-slate-800 border-b pb-2">🧾 صدور فاکتور فروش جدید</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input type="text" placeholder="شماره فاکتور" value={invNumber} onChange={e=>setInvNumber(e.target.value)} className="p-2.5 border rounded-xl font-mono text-center" dir="ltr" />
                  <select value={invCustomer} onChange={e=>setInvCustomer(e.target.value)} className="p-2.5 border rounded-xl bg-white">
                    <option value="">👤 انتخاب خریدار (تفصیلی/معین دریافتنی)...</option>
                    {(db?.tafsilis || []).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    {(db?.subsidiaries || []).filter(s => !db?.tafsilis?.some(t=>t.subsidiaryId===s.id)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  
                  {/* انتخاب کالا برای افزودن به اقلام فاکتور */}
                  <select onChange={e => {
                    if(!e.target.value) return;
                    const prod = (db.products || []).find(p=>p.id===e.target.value);
                    if(prod) {
                      setSelectedItems([...selectedItems, { productId: prod.id, qty: 1, price: prod.price }]);
                    }
                    e.target.value = "";
                  }} className="p-2.5 border rounded-xl bg-slate-50 font-bold text-indigo-600">
                    <option value="">🛒 انتخاب و افزودن کالا به فاکتور...</option>
                    {(db?.products || []).map(p => <option key={p.id} value={p.id}>{p.name} ({p.price.toLocaleString()})</option>)}
                  </select>
                </div>

                {/* لیست اقلام فاکتور جاری */}
                {selectedItems.length > 0 && (
                  <div className="border rounded-xl p-3 bg-slate-50 space-y-2">
                    {selectedItems.map((item, index) => {
                      const p = (db.products || []).find(prod=>prod.id===item.productId);
                      return (
                        <div key={index} className="flex justify-between items-center bg-white p-2.5 rounded-lg shadow-sm text-sm">
                          <span className="font-bold text-slate-700">{p?.name}</span>
                          <div className="flex items-center gap-4">
                            <label className="text-slate-500">تعداد: 
                              <input type="number" value={item.qty} onChange={e => {
                                selectedItems[index].qty = Number(e.target.value);
                                setSelectedItems([...selectedItems]);
                              }} className="w-16 p-1 border rounded text-center ml-2 font-mono" dir="ltr" />
                            </label>
                            <span className="font-mono font-bold text-indigo-600" dir="ltr">{(item.qty * item.price).toLocaleString()} تومان</span>
                            <button onClick={() => setSelectedItems(selectedItems.filter((_,i)=>i!==index))} className="text-red-500 font-bold">✕</button>
                          </div>
                        </div>
                      );
                    })}
                    
                    <div className="flex justify-between items-center pt-3 border-t font-bold text-base text-slate-800">
                      <span>جمع کل فاکتور:</span>
                      <span className="font-mono text-xl text-green-600" dir="ltr">
                        {selectedItems.reduce((sum, item) => sum + (item.qty * item.price), 0).toLocaleString()} تومان
                      </span>
                    </div>

                    <button onClick={() => {
                      if(!invNumber || !invCustomer || selectedItems.length === 0) return alert("اطلاعات فاکتور ناقص است");
                      
                      // چک کردن قفل سال مالی بر اساس تاریخ جاری
                      const currentYear = new Date().toLocaleDateString('fa-IR-u-nu-latn').split('/')[0];
                      if ((db?.closedYears || []).includes(Number(currentYear))) {
                        return alert(`⛔ سال مالی ${currentYear} بسته شده است. امکان صدور فاکتور وجود ندارد.`);
                      }

                      const total = selectedItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
                      
                      // پیدا کردن حساب درآمد عملیاتی (کد ۴۰)
                      const incomeLedger = (db?.ledgers || []).find(l => String(l.code) === '40');
                      const incomeAccount = (db?.subsidiaries || []).find(s => s.ledgerId === incomeLedger?.id);

                      if(!incomeAccount) return alert("⚠️ خطای سیستم: حساب درآمد عملیاتی (کد ۴۰) تعریف نشده است.");

                      if (!db.invoices) db.invoices = [];
                      if (!db.transactions) db.transactions = [];

                      // ۱. ذخیره فاکتور
                      db.invoices.push({ id: Date.now().toString(), invoiceNumber: invNumber, customerId: invCustomer, date: new Date().toLocaleDateString('fa-IR'), items: selectedItems, totalAmount: total });

                      // ۲. ارسال خودکار سند دوبل به حسابداری
                      db.transactions.push({
                        id: "INV-" + Date.now().toString(),
                        date: new Date().toLocaleDateString('fa-IR-u-nu-latn'),
                        type: 'transfer',
                        amount: total,
                        debitAccountId: invCustomer,   // بدهکار: مشتری
                        creditAccountId: incomeAccount.id, // بستانکار: درآمد فروش کالا
                        description: `صدور خودکار فاکتور فروش شماره ${invNumber}`
                      });

                      // ریست فرم
                      setInvNumber(''); setInvCustomer(''); setSelectedItems([]);
                      setDb({...db});
                      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
                      alert("🎉 فاکتور صادر شد و سند اتوماتیک حسابداری آن با موفقیت به ثبت رسید!");
                    }} className="w-full py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-lg mt-3">💾 ثبت قطعی فاکتور و ارسال سند به حسابداری</button>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>"""

content = content.replace("        </main>", invoices_jsx)

with open('src/App.tsx', 'w') as f:
    f.write(content)
