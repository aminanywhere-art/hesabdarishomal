import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# The block to remove
block_to_remove = """          {activeView === "inventory" && (
            <div className="bg-slate-50 border border-slate-100 p-4 md:p-5 rounded-2xl">
              <h3 className="text-sm font-bold text-slate-700 mb-4">
                تعریف کالای جدید
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!invName || !invUnit || !invQty) return;
                  addInventoryItem(
                    db,
                    invName,
                    invUnit,
                    Number(invQty),
                    invMinQty ? Number(invMinQty) : undefined,
                  );
                  setDb(getDB());
                  setInvName("");
                  setInvUnit("");
                  setInvQty("");
                  setInvMinQty("");
                  setInvSuccessMsg("کالا با موفقیت به انبار اضافه شد!");
                  setTimeout(() => setInvSuccessMsg(""), 3000);
                }}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end mb-4"
              >
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600">
                    نام کالا
                  </label>
                  <input
                    type="text"
                    value={invName}
                    onChange={(e) => setInvName(e.target.value)}
                    placeholder="مثلاً: سیمان تیپ ۲"
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600">
                    واحد
                  </label>
                  <input
                    type="text"
                    value={invUnit}
                    onChange={(e) => setInvUnit(e.target.value)}
                    placeholder="مثلاً: پاکت"
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600">
                    موجودی اولیه
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={
                      invQty
                        ? Number(
                            invQty.toString().replace(/,/g, ""),
                          ).toLocaleString()
                        : ""
                    }
                    onChange={(e) => {
                      const val = e.target.value.replace(/,/g, "");
                      if (!isNaN(Number(val))) setInvQty(val);
                    }}
                    placeholder="0"
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                    min="0"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600">
                    نقطه سفارش
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={
                      invMinQty
                        ? Number(
                            invMinQty.toString().replace(/,/g, ""),
                          ).toLocaleString()
                        : ""
                    }
                    onChange={(e) => {
                      const val = e.target.value.replace(/,/g, "");
                      if (!isNaN(Number(val))) setInvMinQty(val);
                    }}
                    placeholder="حداقل"
                    className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    min="0"
                  />
                </div>
                <div className="sm:col-span-2 md:col-span-4 flex items-center justify-between mt-2">
                  <p className="text-xs font-bold text-emerald-600">
                    {invSuccessMsg}
                  </p>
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
          )}
"""

if block_to_remove in content:
    content = content.replace(block_to_remove, "")
else:
    print("Could not find the block to remove")

# New block to add to the main section
target_location = """          {activeView === "inventory" && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col animate-in fade-in slide-in-from-bottom-4">"""

new_form_block = """          {activeView === "inventory" && (
            <div className="animate-in fade-in slide-in-from-bottom-4 space-y-4">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm w-full">
                <h3 className="font-bold text-lg text-slate-800 border-b pb-3 mb-4">📦 تعریف کالای جدید</h3>
                
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!invName || !invUnit || !invQty) return;
                    addInventoryItem(
                      db,
                      invName,
                      invUnit,
                      Number(invQty),
                      invMinQty ? Number(invMinQty) : undefined,
                    );
                    setDb(getDB());
                    setInvName("");
                    setInvUnit("");
                    setInvQty("");
                    setInvMinQty("");
                    setInvSuccessMsg("کالا با موفقیت به انبار اضافه شد!");
                    setTimeout(() => setInvSuccessMsg(""), 3000);
                  }} 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
                >
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-bold text-slate-600">نام کالا</label>
                    <input 
                      type="text" 
                      value={invName}
                      onChange={(e) => setInvName(e.target.value)}
                      placeholder="مثلاً: سیمان تیپ ۲"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all" 
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-bold text-slate-600">واحد</label>
                    <input 
                      type="text" 
                      value={invUnit}
                      onChange={(e) => setInvUnit(e.target.value)}
                      placeholder="مثلاً: پاکت"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all text-center" 
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-bold text-slate-600">موجودی اولیه</label>
                    <input 
                      type="text" 
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={
                        invQty
                          ? Number(
                              invQty.toString().replace(/,/g, ""),
                            ).toLocaleString()
                          : ""
                      }
                      onChange={(e) => {
                        const val = e.target.value.replace(/,/g, "");
                        if (!isNaN(Number(val))) setInvQty(val);
                      }}
                      placeholder="0"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all text-center font-mono" 
                      required
                      min="0"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-bold text-slate-600">نقطه سفارش</label>
                    <input 
                      type="text" 
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={
                        invMinQty
                          ? Number(
                              invMinQty.toString().replace(/,/g, ""),
                            ).toLocaleString()
                          : ""
                      }
                      onChange={(e) => {
                        const val = e.target.value.replace(/,/g, "");
                        if (!isNaN(Number(val))) setInvMinQty(val);
                      }}
                      placeholder="حداقل"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all text-center font-mono" 
                      min="0"
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={!invName || !invUnit || !invQty}
                    className="w-full h-[46px] bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <span>➕ ثبت کالا</span>
                  </button>
                  {invSuccessMsg && (
                    <p className="text-xs font-bold text-emerald-600 lg:col-span-5 text-center mt-1">
                      {invSuccessMsg}
                    </p>
                  )}
                </form>
              </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col">"""

if target_location in content:
    content = content.replace(target_location, new_form_block)
else:
    print("Could not find target location")

with open('src/App.tsx', 'w') as f:
    f.write(content)

