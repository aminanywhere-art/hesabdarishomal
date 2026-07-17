import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Add txToDelete state
code = code.replace(
    'const [txTab, setTxTab] = useState<TransactionType>("receive");',
    'const [txToDelete, setTxToDelete] = useState<string | null>(null);\n  const [txTab, setTxTab] = useState<TransactionType>("receive");'
)

# 2. Modify deleteTransactionFn
old_delete = """  const deleteTransactionFn = (id: string) => {
    if (window.confirm("آیا از حذف این تراکنش مطمئن هستید؟")) {
      const newDb = { ...db, transactions: (db.transactions || []).filter(t => t.id !== id) };
      localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
      setDb(newDb);
    }
  };"""

new_delete = """  const deleteTransactionFn = (id: string) => {
    if (!db) return;
    const newDb = { ...db, transactions: (db.transactions || []).filter(t => t.id !== id) };
    localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
    setDb(newDb);
  };"""

code = code.replace(old_delete, new_delete)

# 3. Add Modal UI at the end
modal_ui = """
      {txToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="font-bold text-lg text-slate-800 mb-2">تایید حذف قطعی</h3>
            <p className="text-sm text-slate-600 mb-6">آیا از حذف این تراکنش مطمئن هستید؟ این کار غیرقابل بازگشت است.</p>
            <div className="flex gap-3">
              <button onClick={() => setTxToDelete(null)} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors">انصراف</button>
              <button onClick={() => { deleteTransactionFn(txToDelete); setTxToDelete(null); }} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-colors">بله، حذف کن</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;"""
code = code.replace('    </div>\n  );\n}\n\nexport default App;', modal_ui)

# 4. Modify edit and delete buttons in the list, and add id="tx-form"
code = code.replace(
    '<div className="bg-white rounded-[2rem] p-5 md:p-8 shadow-sm">',
    '<div id="tx-form" className="bg-white rounded-[2rem] p-5 md:p-8 shadow-sm">'
)

old_buttons = """                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => editTransactionFn(t.id)}
                                    className="text-blue-500 hover:bg-blue-100 hover:text-blue-700 p-2 rounded-xl transition-colors border border-transparent"
                                    title="ویرایش تراکنش"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => deleteTransactionFn(t.id)}
                                    className="text-red-500 hover:bg-red-100 hover:text-red-700 p-2 rounded-xl transition-colors border border-transparent"
                                    title="حذف تراکنش"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>"""

new_buttons = """                                <div className="flex items-center gap-2">
                                  <button 
                                    onClick={(e) => { 
                                      e.stopPropagation(); 
                                      editTransactionFn(t.id); 
                                      document.getElementById('tx-form')?.scrollIntoView({behavior: 'smooth', block: 'start'}); 
                                    }} 
                                    className="p-2 text-blue-500 hover:bg-blue-100 rounded-lg transition-colors"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={(e) => { 
                                      e.stopPropagation(); 
                                      setTxToDelete(t.id); 
                                    }} 
                                    className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>"""

code = code.replace(old_buttons, new_buttons)

with open('src/App.tsx', 'w') as f:
    f.write(code)
