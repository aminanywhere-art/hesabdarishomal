import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_button = """                <button
                  type="submit"
                  disabled={!groupId || (!subName && !(selectedSubsidiaryId && newTafsiliName))}
                  className={`mt-2 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 ${editingSubId ? "bg-orange-500 hover:bg-orange-600" : "bg-blue-600 hover:bg-blue-700"}`}
                >
                  {editingSubId ? (
                    <Edit className="w-4 h-4" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  {editingSubId ? "ویرایش حساب" : "ذخیره حساب"}
                </button>"""

new_button = """                <button
                  type="submit"
                  disabled={!groupId || (!subName && !(selectedSubsidiaryId && newTafsiliName) && !editingLedgerId)}
                  className={`mt-2 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 ${(editingSubId || editingLedgerId || editingTafsiliId) ? "bg-orange-500 hover:bg-orange-600" : "bg-blue-600 hover:bg-blue-700"}`}
                >
                  {(editingSubId || editingLedgerId || editingTafsiliId) ? (
                    <Edit className="w-4 h-4" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  {(editingSubId || editingLedgerId || editingTafsiliId) ? "ویرایش حساب" : "ذخیره حساب"}
                </button>"""

content = content.replace(old_button, new_button)

with open('src/App.tsx', 'w') as f:
    f.write(content)
