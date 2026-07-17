import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_form = """                {((ledgerId && ledgerId !== "NEW") || newLedgerName) && !selectedSubsidiaryId && (
                  <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
                    <label className="text-xs font-bold text-slate-600">
                      نام حساب (معین)
                    </label>
                    <input
                      type="text"
                      value={subName}
                      onChange={(e) => setSubName(e.target.value)}
                      placeholder={getPlaceholderExample(groupId)}
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                    />
                  </div>
                )}
                {ledgerId && ledgerId !== "NEW" && !editingSubId && (
                  <>
                    <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
                      <label className="text-xs font-bold text-slate-600">
                        انتخاب حساب معین (والد)
                      </label>
                      <div className="relative">
                        <select
                          value={selectedSubsidiaryId}
                          onChange={(e) => setSelectedSubsidiaryId(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-medium"
                        >
                          <option value="">(بدون والد - تعریف معین جدید)</option>
                          {(db?.subsidiaries || []).filter(s => s.ledgerId === ledgerId).map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute left-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                    {selectedSubsidiaryId && (
                      <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
                        <label className="text-xs font-bold text-slate-600">
                          نام تفصیلی جدید
                        </label>
                        <input
                          type="text"
                          value={newTafsiliName}
                          onChange={(e) => setNewTafsiliName(e.target.value)}
                          placeholder="نام تفصیلی جدید..."
                          className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                        />
                      </div>
                    )}
                  </>
                )}"""

new_form = """                {ledgerId && ledgerId !== "NEW" && !editingSubId && (
                  <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
                    <label className="text-xs font-bold text-slate-600">
                      انتخاب حساب معین (والد)
                    </label>
                    <div className="relative">
                      <select
                        value={selectedSubsidiaryId}
                        onChange={(e) => setSelectedSubsidiaryId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-medium"
                      >
                        <option value="">(بدون والد - تعریف معین جدید)</option>
                        {(db?.subsidiaries || []).filter(s => s.ledgerId === ledgerId).map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute left-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                )}
                {((ledgerId && ledgerId !== "NEW") || newLedgerName) && !selectedSubsidiaryId && (
                  <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
                    <label className="text-xs font-bold text-slate-600">
                      نام حساب (معین)
                    </label>
                    <input
                      type="text"
                      value={subName}
                      onChange={(e) => setSubName(e.target.value)}
                      placeholder={getPlaceholderExample(groupId)}
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                    />
                  </div>
                )}
                {ledgerId && ledgerId !== "NEW" && !editingSubId && selectedSubsidiaryId && (
                  <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
                    <label className="text-xs font-bold text-slate-600">
                      نام تفصیلی جدید
                    </label>
                    <input
                      type="text"
                      value={newTafsiliName}
                      onChange={(e) => setNewTafsiliName(e.target.value)}
                      placeholder="نام تفصیلی جدید..."
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                    />
                  </div>
                )}"""

content = content.replace(old_form, new_form)

with open('src/App.tsx', 'w') as f:
    f.write(content)

