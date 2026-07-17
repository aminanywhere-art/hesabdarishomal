import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# invNumber
invNum_old = """<input type="text" placeholder="شماره فاکتور" value={invNumber} onChange={e=>setInvNumber(e.target.value)}"""
invNum_new = """<input type="text" inputMode="numeric" placeholder="شماره فاکتور" value={invNumber} onChange={e => { let val = e.target.value; val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString()); val = val.replace(/[^0-9]/g, ''); setInvNumber(val); }}"""
content = content.replace(invNum_old, invNum_new)

# purNumber
purNum_old = """<input type="text" placeholder="شماره فاکتور" value={purNumber} onChange={e=>setPurNumber(e.target.value)}"""
purNum_new = """<input type="text" inputMode="numeric" placeholder="شماره فاکتور" value={purNumber} onChange={e => { let val = e.target.value; val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString()); val = val.replace(/[^0-9]/g, ''); setPurNumber(val); }}"""
content = content.replace(purNum_old, purNum_new)

# selectedItems.qty
qty_old = """<input type="number" value={item.qty} onChange={e => {
                                  selectedItems[index].qty = Number(e.target.value);
                                  setSelectedItems([...selectedItems]);
                                }}"""
qty_new = """<input type="text" inputMode="numeric" value={item.qty} onChange={e => {
                                  let val = e.target.value;
                                  val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                                  val = val.replace(/[^0-9]/g, '');
                                  selectedItems[index].qty = Number(val);
                                  setSelectedItems([...selectedItems]);
                                }}"""
content = content.replace(qty_old, qty_new)

# purSelectedItems.qty
purQty_old = """<input type="number" value={item.qty} onChange={e => {
                                  purSelectedItems[index].qty = Number(e.target.value);
                                  setPurSelectedItems([...purSelectedItems]);
                                }}"""
purQty_new = """<input type="text" inputMode="numeric" value={item.qty} onChange={e => {
                                  let val = e.target.value;
                                  val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                                  val = val.replace(/[^0-9]/g, '');
                                  purSelectedItems[index].qty = Number(val);
                                  setPurSelectedItems([...purSelectedItems]);
                                }}"""
content = content.replace(purQty_old, purQty_new)

# purSelectedItems.price
purPrice_old = """<input type="number" value={item.price} onChange={e => {
                                  purSelectedItems[index].price = Number(e.target.value);
                                  setPurSelectedItems([...purSelectedItems]);
                                }}"""
purPrice_new = """<input type="text" inputMode="numeric" value={item.price} onChange={e => {
                                  let val = e.target.value;
                                  val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                                  val = val.replace(/[^0-9]/g, '');
                                  purSelectedItems[index].price = Number(val);
                                  setPurSelectedItems([...purSelectedItems]);
                                }}"""
content = content.replace(purPrice_old, purPrice_new)

with open('src/App.tsx', 'w') as f:
    f.write(content)

