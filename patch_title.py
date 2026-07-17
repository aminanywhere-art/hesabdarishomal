import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_title = """              <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-700">
                  {editingSubId ? "ویرایش حساب" : "تعریف حساب جدید"}
                </h3>
                {editingSubId && (
                  <button
                    onClick={() => {
                      setEditingSubId(null);
                      setSubName("");
                      setLedgerId("");
                    }}
                    className="text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    لغو ویرایش
                  </button>
                )}
              </div>"""

new_title = """              <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-700">
                  {(editingSubId || editingLedgerId || editingTafsiliId) ? "ویرایش حساب" : "تعریف حساب جدید"}
                </h3>
                {(editingSubId || editingLedgerId || editingTafsiliId) && (
                  <button
                    onClick={() => {
                      setEditingSubId(null);
                      setEditingLedgerId(null);
                      setEditingTafsiliId(null);
                      setSubName("");
                      setLedgerId("");
                      setNewLedgerName("");
                      setNewTafsiliName("");
                      setSelectedSubsidiaryId("");
                    }}
                    className="text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    لغو ویرایش
                  </button>
                )}
              </div>"""

content = content.replace(old_title, new_title)

with open('src/App.tsx', 'w') as f:
    f.write(content)
