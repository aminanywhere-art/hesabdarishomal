import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. invQty
invQty_old = """                      onChange={(e) => {
                        const val = e.target.value.replace(/,/g, "");
                        if (!isNaN(Number(val))) setInvQty(val);
                      }}"""
invQty_new = """                      onChange={(e) => {
                        let val = e.target.value;
                        val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                        val = val.replace(/[^0-9]/g, "");
                        if (!isNaN(Number(val))) setInvQty(val);
                      }}"""
content = content.replace(invQty_old, invQty_new)

# 2. invMinQty
invMinQty_old = """                      onChange={(e) => {
                        const val = e.target.value.replace(/,/g, "");
                        if (!isNaN(Number(val))) setInvMinQty(val);
                      }}"""
invMinQty_new = """                      onChange={(e) => {
                        let val = e.target.value;
                        val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                        val = val.replace(/[^0-9]/g, "");
                        if (!isNaN(Number(val))) setInvMinQty(val);
                      }}"""
content = content.replace(invMinQty_old, invMinQty_new)

# pattern="[0-9]*" removal for invQty and invMinQty
content = content.replace('pattern="[0-9]*"', '')

# 3. pPrice
pPrice_old = """<input type="number" placeholder="قیمت فروش (تومان)" value={pPrice} onChange={e=>setPPrice(e.target.value)} className="p-2.5 border border-slate-200 rounded-xl font-mono text-center focus:ring-2 focus:ring-indigo-500 outline-none" dir="ltr" />"""
pPrice_new = """<input type="text" inputMode="numeric" placeholder="قیمت فروش (تومان)" value={pPrice} onChange={e => { let val = e.target.value; val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString()); val = val.replace(/[^0-9]/g, ''); setPPrice(val); }} className="p-2.5 border border-slate-200 rounded-xl font-mono text-center focus:ring-2 focus:ring-indigo-500 outline-none" dir="ltr" />"""
content = content.replace(pPrice_old, pPrice_new)

with open('src/App.tsx', 'w') as f:
    f.write(content)

