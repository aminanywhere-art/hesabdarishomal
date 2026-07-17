import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Profile modal UI
# In the original file, it looks like:
# {isProfileModalOpen && (
#   <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-center items-center p-4">
#     <div className="bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden animate-in zoom-in-95">

code = code.replace(
    '<div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-center items-center p-4">',
    '<div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-center items-end md:items-center p-0 md:p-4">'
)
code = code.replace(
    '<div className="bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden animate-in zoom-in-95">',
    '<div className="bg-white w-full max-w-md rounded-t-3xl md:rounded-3xl shadow-xl overflow-hidden animate-in zoom-in-95 max-h-[85vh] flex flex-col">'
)

code = code.replace(
    '<form onSubmit={handleProfileSubmit} className="p-6 flex flex-col gap-5">',
    '<form onSubmit={handleProfileSubmit} className="flex flex-col flex-1 overflow-hidden">\n<div className="overflow-y-auto flex-1 p-4 pb-10 flex flex-col gap-5">'
)

# And the submit button inside the form was:
# <div className="flex gap-2 pt-2">
# Let's see if we can safely wrap it.
code = code.replace(
    '<div className="flex gap-2 pt-2">',
    '</div>\n<div className="p-4 border-t border-slate-100 flex gap-2 bg-slate-50 pt-2">'
)

# 2. Currency Setting
code = code.replace(
    'const [profileEnableInventory, setProfileEnableInventory] = useState(false);',
    'const [profileEnableInventory, setProfileEnableInventory] = useState(false);\n  const [profileCurrency, setProfileCurrency] = useState(\'تومان\');'
)
code = code.replace(
    'setProfileEnableInventory(database.profile.enableInventory || false);',
    'setProfileEnableInventory(database.profile.enableInventory || false);\n        setProfileCurrency(database.profile.currency || \'تومان\');'
)
code = code.replace(
    'enableInventory: profileEnableInventory',
    'enableInventory: profileEnableInventory,\n      currency: profileCurrency'
)

currency_ui = """
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-600">واحد پول</label>
                <div className="relative">
                  <select value={profileCurrency} onChange={e => setProfileCurrency(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-800">
                    <option value="تومان">تومان</option>
                    <option value="ریال">ریال</option>
                  </select>
                </div>
              </div>
"""
code = code.replace(
    '              <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">',
    currency_ui + '\n              <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">'
)

# 3. Currency usage and formatting
code = code.replace(">تومان</span>", ">{db?.profile?.currency || 'تومان'}</span>")
code = code.replace("> تومان</span>", "> {db?.profile?.currency || 'تومان'}</span>")
code = code.replace(" + ' تومان'", " + ' ' + (db?.profile?.currency || 'تومان')")
code = code.replace('} تومان<', '} {db?.profile?.currency || \'تومان\'}<')
code = code.replace('toLocaleString() + " تومان"', 'toLocaleString() + " " + (db?.profile?.currency || "تومان")')
code = code.replace('toLocaleString()} تومان<', 'toLocaleString()} {db?.profile?.currency || "تومان"}<')
code = code.replace('مبلغ (تومان)', 'مبلغ ({db?.profile?.currency || \'تومان\'})')

# 4. Helper function
helper_code = """
export function numberToPersianWords(number) {
  if (number === 0) return 'صفر';
  if (!number) return '';
  
  const ones = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
  const tens = ['', 'ده', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
  const hundreds = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
  const scales = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون'];
  const elevenToNineteen = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];

  function convertLessThanOneThousand(n) {
    if (n === 0) return '';
    let res = '';
    const h = Math.floor(n / 100);
    const remainder = n % 100;
    
    if (h > 0) res += hundreds[h] + ' و ';
    
    if (remainder >= 10 && remainder <= 19) {
      res += elevenToNineteen[remainder - 10] + ' و ';
    } else {
      const t = Math.floor(remainder / 10);
      const o = remainder % 10;
      if (t > 0) res += tens[t] + ' و ';
      if (o > 0) res += ones[o] + ' و ';
    }
    return res.slice(0, -3);
  }

  let result = '';
  let scaleIdx = 0;
  let num = Math.abs(parseInt(number));
  
  while (num > 0) {
    const chunk = num % 1000;
    if (chunk > 0) {
      const chunkStr = convertLessThanOneThousand(chunk);
      const scaleStr = scales[scaleIdx] ? ' ' + scales[scaleIdx] : '';
      result = chunkStr + scaleStr + (result ? ' و ' + result : '');
    }
    num = Math.floor(num / 1000);
    scaleIdx++;
  }
  
  return result;
}
"""

code = code.replace("import React, { useState, useEffect } from 'react';", "import React, { useState, useEffect } from 'react';\n" + helper_code)

# Tx amount input formatting
# Let's replace the txAmount input in the UI securely.
# Looking at original: 
# <input type="number" value={txAmount} onChange={e => setTxAmount(e.target.value)} placeholder="0" className="bg-white border border-slate-200 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" dir="ltr" required min="1" />
new_tx_input = """<input 
  type="text" 
  value={txAmount ? Number(txAmount.toString().replace(/,/g, '')).toLocaleString() : ''} 
  onChange={e => {
    const val = e.target.value.replace(/,/g, '');
    if (!isNaN(Number(val))) setTxAmount(val);
  }} 
  placeholder="0" className="bg-white border border-slate-200 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" dir="ltr" required 
/>
{txAmount && !isNaN(Number(txAmount)) && <p className="text-xs text-slate-500 mt-1">{numberToPersianWords(Number(txAmount))} {db?.profile?.currency || 'تومان'}</p>}
"""

code = code.replace(
    '<input type="number" value={txAmount} onChange={e => setTxAmount(e.target.value)} placeholder="0" className="bg-white border border-slate-200 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" dir="ltr" required min="1" />',
    new_tx_input
)

# 4. Subsidiary icons
sub_card_new = """<div className="flex justify-between items-start">
                                          <div className="flex-1">
                                            <p className="text-[10px] text-slate-400 font-bold mb-1.5">{ledger.name}</p>
                                            <p className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                                              <Tag className="w-3.5 h-3.5 text-emerald-500" />
                                              {sub.name}
                                            </p>
                                          </div>
                                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity mr-2">
                                            <button onClick={() => handleEditSub(sub.id)} className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors" title="ویرایش">
                                              <Edit className="w-3.5 h-3.5" />
                                            </button>
                                            <button onClick={() => handleDeleteSub(sub.id)} className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors" title="حذف">
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        </div>"""

code = re.sub(
    r'<div>\s*<p className="text-\[10px\] text-slate-400 font-bold mb-1\.5">\{ledger\.name\}</p>\s*<p className="text-sm font-bold text-slate-700 flex items-center gap-1\.5">\s*<Tag className="w-3\.5 h-3\.5 text-emerald-500" />\s*\{sub\.name\}\s*</p>\s*</div>',
    sub_card_new,
    code,
    flags=re.DOTALL
)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(code)

print('Done python script fix 5')
