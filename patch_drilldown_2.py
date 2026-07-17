import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. State
state_old = "const [trialLevel, setTrialLevel] = useState<'group' | 'ledger' | 'moein' | 'tafsili'>('ledger');"
state_new = "const [trialLevel, setTrialLevel] = useState<'group' | 'ledger' | 'moein' | 'tafsili'>('ledger');\n  const [drillPath, setDrillPath] = useState<{level: string, id: any, name: string}[]>([]);"
content = content.replace(state_old, state_new)

# 2. click handler
panel_old = """onClick={() => setTrialLevel(lvl.id as any)}"""
panel_new = """onClick={() => { setTrialLevel(lvl.id as any); setDrillPath([]); }}"""
content = content.replace(panel_old, panel_new)

# 3. Breadcrumb
breadcrumb = """              {/* پنل سمت چپ (جدول دادهها) */}
              <div className="flex-1 flex flex-col bg-white overflow-hidden">
                <div className="overflow-auto flex-1 p-4">
                  {drillPath.length > 0 && (
                    <div className="flex items-center gap-2 mb-3 bg-slate-50 p-2 rounded-lg border border-slate-200 text-sm">
                      <span className="font-bold text-slate-500">مسیر فیلتر:</span>
                      {drillPath.map((node, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          {idx > 0 && <span className="text-slate-400">/</span>}
                          <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md font-bold">{node.name}</span>
                        </div>
                      ))}
                      <button onClick={() => {
                        const prev = drillPath.slice(0, -1);
                        setDrillPath(prev);
                        if(prev.length === 0) setTrialLevel('group');
                        else setTrialLevel(prev[prev.length-1].level === 'group' ? 'ledger' : prev[prev.length-1].level === 'ledger' ? 'moein' : 'tafsili');
                      }} className="mr-auto text-red-500 hover:bg-red-50 px-2 py-1 rounded font-bold transition-colors">بازگشت ⮌</button>
                    </div>
                  )}
                  <table className="w-full text-right border-collapse text-sm">"""
content = content.replace("""              {/* پنل سمت چپ (جدول دادهها) */}
              <div className="flex-1 flex flex-col bg-white overflow-hidden">
                <div className="overflow-auto flex-1 p-4">
                  <table className="w-full text-right border-collapse text-sm">""", breadcrumb)


# 4. Filters and Clickable Rows
table_body_old = """                    <tbody>
                      {(() => {
                        let rows: any[] = [];
                        const txs = db?.transactions || [];

                        if (trialLevel === 'group') {
                          [1, 2, 3, 4, 5].forEach(groupId => {
                            const groupNames = { 1: 'دارایی‌ها', 2: 'بدهی‌ها', 3: 'سرمایه', 4: 'درآمدها', 5: 'هزینه‌ها' };
                            const groupLedgers = (db?.ledgers || []).filter(l => Number(l.groupId) === groupId);
                            
                            let deb = 0; let cred = 0;
                            groupLedgers.forEach(ledger => {
                              const subs = (db?.subsidiaries || []).filter(s => s.ledgerId === ledger.id);
                              subs.forEach(sub => {
                                const tafs = (db?.tafsilis || []).filter(t => String(t.subsidiaryId) === String(sub.id));
                                txs.forEach(tx => {
                                  if (String(tx.debitAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                                  if (String(tx.creditAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                                });
                              });
                            });
                            
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ code: groupId, name: groupNames[groupId as keyof typeof groupNames], deb, cred, balDeb, balCred });
                            }
                          });
                        }
                        else if (trialLevel === 'ledger') {
                          (db?.ledgers || []).forEach(ledger => {
                            let deb = 0; let cred = 0;
                            // پیدا کردن تمام معینها و تفصیلیهای زیرمجموعه این کل
                            const subs = (db?.subsidiaries || []).filter(s => s.ledgerId === ledger.id);
                            subs.forEach(sub => {
                              const tafs = (db?.tafsilis || []).filter(t => String(t.subsidiaryId) === String(sub.id));
                              txs.forEach(tx => {
                                if (String(tx.debitAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                                if (String(tx.creditAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                              });
                            });
                            
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ code: ledger.code || '-', name: ledger.name, deb, cred, balDeb, balCred });
                            }
                          });
                        } 
                        else if (trialLevel === 'moein') {
                          (db?.subsidiaries || []).forEach(sub => {
                            let deb = 0; let cred = 0;
                            const tafs = (db?.tafsilis || []).filter(t => String(t.subsidiaryId) === String(sub.id));
                            txs.forEach(tx => {
                              if (String(tx.debitAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                              if (String(tx.creditAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                            });
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ code: '-', name: sub.name, deb, cred, balDeb, balCred });
                            }
                          });
                        }
                        else if (trialLevel === 'tafsili') {
                          (db?.tafsilis || []).forEach(taf => {
                            let deb = 0; let cred = 0;
                            txs.forEach(tx => {
                              if (String(tx.debitAccountId) === String(taf.id)) deb += Number(tx.amount);
                              if (String(tx.creditAccountId) === String(taf.id)) cred += Number(tx.amount);
                            });
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ code: '-', name: taf.name, deb, cred, balDeb, balCred });
                            }
                          });
                        }

                        // رندر کردن سطرها
                        return rows.length > 0 ? rows.map((row, i) => (
                          <tr key={i} className="border-b border-slate-100 hover:bg-blue-50 transition-colors">
                            <td className="border border-slate-200 p-2 text-center font-mono text-slate-500">{row.code}</td>
                            <td className="border border-slate-200 p-2 font-bold text-slate-700">{row.name}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono">{row.deb > 0 ? row.deb.toLocaleString() : '-'}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono">{row.cred > 0 ? row.cred.toLocaleString() : '-'}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono text-red-600 font-bold">{row.balDeb > 0 ? row.balDeb.toLocaleString() : '-'}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono text-green-600 font-bold">{row.balCred > 0 ? row.balCred.toLocaleString() : '-'}</td>
                          </tr>
                        )) : (
                          <tr><td colSpan={6} className="p-8 text-center text-slate-400">سطری برای نمایش وجود ندارد.</td></tr>
                        );
                      })()}
                    </tbody>"""

table_body_new = """                    <tbody>
                      {(() => {
                        let rows: any[] = [];
                        const txs = db?.transactions || [];

                        if (trialLevel === 'group') {
                          [1, 2, 3, 4, 5].forEach(groupId => {
                            const groupNames = { 1: 'دارایی‌ها', 2: 'بدهی‌ها', 3: 'سرمایه', 4: 'درآمدها', 5: 'هزینه‌ها' };
                            const groupLedgers = (db?.ledgers || []).filter(l => Number(l.groupId) === groupId);
                            
                            let deb = 0; let cred = 0;
                            groupLedgers.forEach(ledger => {
                              const subs = (db?.subsidiaries || []).filter(s => s.ledgerId === ledger.id);
                              subs.forEach(sub => {
                                const tafs = (db?.tafsilis || []).filter(t => String(t.subsidiaryId) === String(sub.id));
                                txs.forEach(tx => {
                                  if (String(tx.debitAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                                  if (String(tx.creditAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                                });
                              });
                            });
                            
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: groupId, code: groupId, name: groupNames[groupId as keyof typeof groupNames], deb, cred, balDeb, balCred });
                            }
                          });
                        }
                        else if (trialLevel === 'ledger') {
                          let ledgers = db?.ledgers || [];
                          const groupFilter = drillPath.find(p => p.level === 'group');
                          if (groupFilter) ledgers = ledgers.filter(l => Number(l.groupId) === Number(groupFilter.id));
                          
                          ledgers.forEach(ledger => {
                            let deb = 0; let cred = 0;
                            // پیدا کردن تمام معینها و تفصیلیهای زیرمجموعه این کل
                            const subs = (db?.subsidiaries || []).filter(s => s.ledgerId === ledger.id);
                            subs.forEach(sub => {
                              const tafs = (db?.tafsilis || []).filter(t => String(t.subsidiaryId) === String(sub.id));
                              txs.forEach(tx => {
                                if (String(tx.debitAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                                if (String(tx.creditAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                              });
                            });
                            
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: ledger.id, code: ledger.code || '-', name: ledger.name, deb, cred, balDeb, balCred });
                            }
                          });
                        } 
                        else if (trialLevel === 'moein') {
                          let subsidiaries = db?.subsidiaries || [];
                          const ledgerFilter = drillPath.find(p => p.level === 'ledger');
                          if (ledgerFilter) subsidiaries = subsidiaries.filter(s => String(s.ledgerId) === String(ledgerFilter.id));
                          
                          subsidiaries.forEach(sub => {
                            let deb = 0; let cred = 0;
                            const tafs = (db?.tafsilis || []).filter(t => String(t.subsidiaryId) === String(sub.id));
                            txs.forEach(tx => {
                              if (String(tx.debitAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                              if (String(tx.creditAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                            });
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: sub.id, code: '-', name: sub.name, deb, cred, balDeb, balCred });
                            }
                          });
                        }
                        else if (trialLevel === 'tafsili') {
                          let tafsilis = db?.tafsilis || [];
                          const moeinFilter = drillPath.find(p => p.level === 'moein');
                          if (moeinFilter) tafsilis = tafsilis.filter(t => String(t.subsidiaryId) === String(moeinFilter.id));
                          
                          tafsilis.forEach(taf => {
                            let deb = 0; let cred = 0;
                            txs.forEach(tx => {
                              if (String(tx.debitAccountId) === String(taf.id)) deb += Number(tx.amount);
                              if (String(tx.creditAccountId) === String(taf.id)) cred += Number(tx.amount);
                            });
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: taf.id, code: '-', name: taf.name, deb, cred, balDeb, balCred });
                            }
                          });
                        }

                        // رندر کردن سطرها
                        return rows.length > 0 ? rows.map((row, i) => (
                          <tr 
                            key={i} 
                            className="border-b border-slate-100 hover:bg-blue-50 transition-colors cursor-pointer"
                            onClick={() => {
                              if (trialLevel === 'group') {
                                setDrillPath([...drillPath, {level: 'group', id: row.id, name: row.name}]);
                                setTrialLevel('ledger');
                              } else if (trialLevel === 'ledger') {
                                setDrillPath([...drillPath, {level: 'ledger', id: row.id, name: row.name}]);
                                setTrialLevel('moein');
                              } else if (trialLevel === 'moein') {
                                setDrillPath([...drillPath, {level: 'moein', id: row.id, name: row.name}]);
                                setTrialLevel('tafsili');
                              }
                            }}
                          >
                            <td className="border border-slate-200 p-2 text-center font-mono text-slate-500">{row.code}</td>
                            <td className="border border-slate-200 p-2 font-bold text-slate-700">{row.name}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono">{row.deb > 0 ? row.deb.toLocaleString() : '-'}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono">{row.cred > 0 ? row.cred.toLocaleString() : '-'}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono text-red-600 font-bold">{row.balDeb > 0 ? row.balDeb.toLocaleString() : '-'}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono text-green-600 font-bold">{row.balCred > 0 ? row.balCred.toLocaleString() : '-'}</td>
                          </tr>
                        )) : (
                          <tr><td colSpan={6} className="p-8 text-center text-slate-400">سطری برای نمایش وجود ندارد.</td></tr>
                        );
                      })()}
                    </tbody>"""

content = content.replace(table_body_old, table_body_new)

with open('src/App.tsx', 'w') as f:
    f.write(content)

