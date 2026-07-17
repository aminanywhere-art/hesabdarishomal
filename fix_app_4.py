import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# Add Trash2 to imports if not there
if 'Trash2' not in code:
    code = re.sub(r'(import {.*?)(\s*} from "lucide-react")', r'\1, Trash2\2', code)

# We need to implement delete logic for subsidiaries
# Let's add handleEditSub and handleDeleteSub
# Before: const handleAccountSubmit = (e: React.FormEvent) => {
handlers = """
  const handleEditSub = (id) => {
    const sub = db.subsidiaries.find(s => s.id === id);
    if (sub) {
      setSubName(sub.name);
      setEditingSubId(sub.id);
      const ledger = db.ledgers.find(l => l.id === sub.ledgerId);
      if (ledger) {
        setGroupId(ledger.groupId);
        setLedgerId(ledger.id);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDeleteSub = (id) => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید این حساب را حذف کنید؟')) {
      deleteSubsidiary(db, id);
      setDb(getDB());
    }
  };
"""

code = code.replace("  const handleAccountSubmit = (e: React.FormEvent) => {", handlers + "\n  const handleAccountSubmit = (e: React.FormEvent) => {")

# Add icons to subsidiary card
# Before:
# <Tag className="w-3.5 h-3.5 text-emerald-500" />
# {sub.name}
# </p>
# </div>

sub_card_old = """<p className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                                            <Tag className="w-3.5 h-3.5 text-emerald-500" />
                                            {sub.name}
                                          </p>
                                        </div>"""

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

print('Done python script 4')
