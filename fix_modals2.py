import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

modals_ui = """      )}

      {/* مودال حذف تراکنش */}
      {txToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">تایید حذف تراکنش</h3>
            <p className="text-sm text-slate-600 mb-6">آیا از حذف این تراکنش مطمئن هستید؟</p>
            <div className="flex gap-3">
              <button onClick={() => setTxToDelete(null)} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold">انصراف</button>
              <button onClick={() => { deleteTransactionFn(txToDelete); setTxToDelete(null); }} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold">بله، حذف کن</button>
            </div>
          </div>
        </div>
      )}

      {/* مودال حذف حساب (درختواره) */}
      {subToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">تایید حذف حساب</h3>
            <p className="text-sm text-slate-600 mb-6">آیا از حذف این حساب مطمئن هستید؟</p>
            <div className="flex gap-3">
              <button onClick={() => setSubToDelete(null)} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold">انصراف</button>
              <button onClick={() => { handleDeleteSubAccount(subToDelete); setSubToDelete(null); }} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold">بله، حذف کن</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;"""

code = re.sub(r'      \)\}\s*<\/div>\s*<\/div>\s*\)\}\s*<\/div>\s*\);\s*\}\s*export default App;', r'      )}\n        </div>\n      )}\n    </div>\n  );\n}\n\nexport default App;', code)
code = re.sub(r'    <\/div>\s*\);\s*\}\s*export default App;', modals_ui, code)

with open('src/App.tsx', 'w') as f:
    f.write(code)
