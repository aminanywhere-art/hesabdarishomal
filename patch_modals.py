import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_modals = """      {/* مودال حذف حساب (درختواره) */}
      {subToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">
              تایید حذف حساب
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              آیا از حذف این حساب مطمئن هستید؟
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setSubToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                انصراف
              </button>
              <button
                onClick={() => {
                  handleDeleteSubAccount(subToDelete);
                  setSubToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}"""

new_modals = """      {/* مودال حذف حساب (درختواره) */}
      {subToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">
              تایید حذف حساب معین
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              آیا از حذف این حساب مطمئن هستید؟ تراکنش‌های مرتبط ممکن است تحت تاثیر قرار گیرند.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setSubToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                انصراف
              </button>
              <button
                onClick={() => {
                  handleDeleteSubAccount(subToDelete);
                  setSubToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}
      
      {ledgerToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">
              تایید حذف حساب کل
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              آیا از حذف این حساب مطمئن هستید؟ تمامی حساب‌های معین و تفصیلی زیرمجموعه آن نیز نامعتبر خواهند شد.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setLedgerToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                انصراف
              </button>
              <button
                onClick={() => {
                  handleDeleteLedger(ledgerToDelete);
                  setLedgerToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}

      {tafsiliToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">
              تایید حذف حساب تفصیلی
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              آیا از حذف این حساب مطمئن هستید؟
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setTafsiliToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                انصراف
              </button>
              <button
                onClick={() => {
                  handleDeleteTafsili(tafsiliToDelete);
                  setTafsiliToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}"""

content = content.replace(old_modals, new_modals)

with open('src/App.tsx', 'w') as f:
    f.write(content)

