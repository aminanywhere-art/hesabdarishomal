import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Insert confirmDeleteId state
state_match = r'const \[editingSubId, setEditingSubId\] = useState<string \| null>\(null\);'
new_state = 'const [editingSubId, setEditingSubId] = useState<string | null>(null);\n  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);'
code = re.sub(state_match, new_state, code)

# 2. Modify handleDeleteSubAccount
old_func_match = r'const handleDeleteSubAccount = \(subId: string\) => \{.*?window\.confirm.*?\}\s*\};'
new_func = '''const handleDeleteSubAccount = (subId: string) => {
    if (db) {
      const updatedDb = {
        ...db,
        subsidiaries: db.subsidiaries.filter(sub => sub.id !== subId)
      };
      localStorage.setItem("GL_Business_DB", JSON.stringify(updatedDb));
      localStorage.setItem("gl_business_db", JSON.stringify(updatedDb));
      setDb(updatedDb);
      setConfirmDeleteId(null);
    }
  };'''
code = re.sub(old_func_match, new_func, code, flags=re.DOTALL)

# 3. Update the UI buttons
old_buttons_match = r'<div className="flex items-center gap-1">\s*<button\s*onClick=\{\(\) => handleEditSubAccount\(sub\)\}.*?</button>\s*<button\s*onClick=\{\(\) => handleDeleteSubAccount\(sub\.id\)\}.*?</button>\s*</div>'
new_buttons = '''<div className="flex items-center gap-1">
                                          {confirmDeleteId === sub.id ? (
                                            <>
                                              <button
                                                onClick={() => handleDeleteSubAccount(sub.id)}
                                                className="p-1.5 text-white bg-red-500 hover:bg-red-600 rounded-lg text-xs font-bold transition-colors"
                                                title="حذف قطعی"
                                              >
                                                حذف قطعی
                                              </button>
                                              <button
                                                onClick={() => setConfirmDeleteId(null)}
                                                className="p-1.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold transition-colors"
                                                title="انصراف"
                                              >
                                                انصراف
                                              </button>
                                            </>
                                          ) : (
                                            <>
                                              <button
                                                onClick={() => handleEditSubAccount(sub)}
                                                className="p-1.5 text-blue-500 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                                title="ویرایش"
                                              >
                                                <Edit className="w-4 h-4" />
                                              </button>
                                              <button
                                                onClick={() => setConfirmDeleteId(sub.id)}
                                                className="p-1.5 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                                title="حذف"
                                              >
                                                <Trash2 className="w-4 h-4" />
                                              </button>
                                            </>
                                          )}
                                        </div>'''

code = re.sub(old_buttons_match, new_buttons, code, flags=re.DOTALL)

with open('src/App.tsx', 'w') as f:
    f.write(code)
