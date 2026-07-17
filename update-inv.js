import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Update form submit
content = content.replace(
  'addInventoryItem(db, invName, invUnit, Number(invQty));',
  'addInventoryItem(db, invName, invUnit, Number(invQty), invMinQty ? Number(invMinQty) : undefined);'
);
content = content.replace(
  "setInvQty('');",
  "setInvQty('');\n                    setInvMinQty('');"
);

// 2. Add input field for minQuantity
// Find the input field for invQty
const invQtyRegex = /<div className="flex flex-col gap-1.5">\s*<label className="text-xs font-bold text-slate-600">موجودی اولیه<\/label>\s*<input[^>]*value={invQty}[^>]*\/>\s*<\/div>/g;

const invMinQtyHtml = `
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-600">نقطه سفارش (حداقل)</label>
                      <input 
                        type="number" 
                        value={invMinQty} 
                        onChange={e => setInvMinQty(e.target.value)} 
                        placeholder="اختیاری" 
                        className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 transition-colors" 
                        min="0"
                      />
                    </div>`;

content = content.replace(invQtyRegex, (match) => {
  return match + invMinQtyHtml;
});

// Update grid-cols for form to fit 5 items? The form is grid-cols-1 md:grid-cols-4. The name is md:col-span-2.
// Existing: name (2 cols), unit (1 col), qty (1 col).
// New: We need space for minQty. Maybe change grid-cols-1 md:grid-cols-5, name (2 cols), unit (1), qty (1), minQty (1).
content = content.replace(
  'className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">',
  'className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">'
);
content = content.replace(
  '<div className="md:col-span-4 flex items-center justify-between mt-2">',
  '<div className="md:col-span-5 flex items-center justify-between mt-2">'
);

// 3. Update the list rendering
content = content.replace(
  /<div key=\{item\.id\} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between hover:border-blue-300 transition-colors shadow-sm">/g,
  '<div key={item.id} className={`border rounded-2xl p-4 flex items-center justify-between hover:border-blue-300 transition-colors shadow-sm ${item.minQuantity !== undefined && item.quantity <= item.minQuantity ? "bg-amber-50 border-amber-200" : "bg-white border-slate-200"}`}>'
);

fs.writeFileSync('src/App.tsx', content);
