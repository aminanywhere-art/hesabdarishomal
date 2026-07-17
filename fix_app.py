import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Add subToDelete state
if 'const [subToDelete, setSubToDelete] = useState<string | null>(null);' not in code:
    code = code.replace(
        'const [txToDelete, setTxToDelete] = useState<string | null>(null);',
        'const [txToDelete, setTxToDelete] = useState<string | null>(null);\n  const [subToDelete, setSubToDelete] = useState<string | null>(null);'
    )

# 2. Fix handleDeleteSubAccount logic
old_handle_delete_sub = r'''  const handleDeleteSubAccount = \(subId: string\) => \{.*?if \(window.confirm\("آیا از حذف این حساب مطمئن هستید؟"\)\) \{.*?if \(db\) \{.*?db.subsidiaries = db.subsidiaries.filter\(\(sub\) => sub.id !== subId\);.*?localStorage.setItem\("gl_business_db", JSON.stringify\(db\)\);.*?setDb\(\{ \.\.\.db \}\);.*?\}[\s\S]*?\}[\s\S]*?\};'''
new_handle_delete_sub = """  const handleDeleteSubAccount = (subId: string) => {
    if (db) {
      db.subsidiaries = db.subsidiaries.filter((sub) => sub.id !== subId);
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb({ ...db });
    }
  };"""
code = re.sub(old_handle_delete_sub, new_handle_delete_sub, code, flags=re.DOTALL)

# Also fix the localStorage key inside delete sub account to be GL_Business_DB.
code = code.replace('localStorage.setItem("gl_business_db", JSON.stringify(db));', 'localStorage.setItem("GL_Business_DB", JSON.stringify(db));')

# 3. Add id="account-form" to account form container
code = code.replace(
    '<div className="bg-white p-5 md:p-8 rounded-3xl border border-slate-100 shadow-sm">',
    '<div id="account-form" className="bg-white p-5 md:p-8 rounded-3xl border border-slate-100 shadow-sm">'
)

# 4. Fix Tree Buttons (put back Edit button)
old_tree_buttons = """                                        <div
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteSubAccount(sub.id);
                                          }}
                                          className="cursor-pointer p-2 hover:bg-red-50 rounded-full"
                                        >
                                          <Trash2
                                            size={16}
                                            className="text-red-400"
                                          />
                                        </div>"""

new_tree_buttons = """                                        <div className="flex items-center gap-1">
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleEditSubAccount(sub);
                                              document.getElementById('account-form')?.scrollIntoView({behavior: 'smooth', block: 'start'});
                                            }}
                                            className="p-1.5 text-blue-500 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                            title="ویرایش"
                                          >
                                            <Edit className="w-4 h-4" />
                                          </button>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setSubToDelete(sub.id);
                                            }}
                                            className="p-1.5 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                            title="حذف"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        </div>"""
code = code.replace(old_tree_buttons, new_tree_buttons)

# 5. Add id="tx-form" (if missing)
# Wait, let's see if tx-form was added correctly before.
# It seems `fix_final.py` replaced `<div className="bg-white rounded-[2rem] p-5 md:p-8 shadow-sm">` with `tx-form`. Wait, let's check tx form.
# The tx form is: `<div className="bg-white p-4 md:p-5 rounded-3xl border border-slate-100 shadow-sm">`

code = code.replace(
    '<div className="bg-white p-4 md:p-5 rounded-3xl border border-slate-100 shadow-sm">',
    '<div id="tx-form" className="bg-white p-4 md:p-5 rounded-3xl border border-slate-100 shadow-sm">'
)

# 6. Add subToDelete Modal
modal_ui_sub = """
      {subToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="font-bold text-lg text-slate-800 mb-2">تایید حذف حساب</h3>
            <p className="text-sm text-slate-600 mb-6">آیا از حذف این حساب مطمئن هستید؟ تمام تراکنش‌های مرتبط نیز حذف خواهند شد.</p>
            <div className="flex gap-3">
              <button onClick={() => setSubToDelete(null)} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors">انصراف</button>
              <button onClick={() => { handleDeleteSubAccount(subToDelete); setSubToDelete(null); }} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-colors">بله، حذف کن</button>
            </div>
          </div>
        </div>
      )}
"""
if 'subToDelete && (' not in code:
    code = code.replace(
        '{txToDelete && (',
        modal_ui_sub + '\n      {txToDelete && ('
    )

with open('src/App.tsx', 'w') as f:
    f.write(code)
