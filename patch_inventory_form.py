import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_form = """                className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
              >
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600">
                    نام کالا
                  </label>
                  <input
                    type="text"
                    value={invName}
                    onChange={(e) => setInvName(e.target.value)}
                    placeholder="مثلاً: سیمان تیپ ۲"
                    className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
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
                    className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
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
                    className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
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
                    className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    min="0"
                  />
                </div>
                <div className="md:col-span-5 flex items-center justify-between mt-2">"""

new_form = """                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end mb-4"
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
                <div className="sm:col-span-2 md:col-span-4 flex items-center justify-between mt-2">"""

if old_form in content:
    content = content.replace(old_form, new_form)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Success")
else:
    print("Could not find old_form")
