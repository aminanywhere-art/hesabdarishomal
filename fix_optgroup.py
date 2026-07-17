import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_select1 = """                          return (
                            <optgroup key={ledger.id} label={`--- ${ledger.name} ---`}>
                              {subsInLedger.map(sub => {
                                const relatedTafsilis = (db?.tafsilis || []).filter(t => t.subsidiaryId === sub.id);
                                
                                if (relatedTafsilis.length > 0) {
                                  return (
                                    <optgroup key={sub.id} label={`معین: ${sub.name}`}>
                                      {relatedTafsilis.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                      ))}
                                    </optgroup>
                                  );
                                }
                                
                                // در صورتی که تفصیلی نداشته باشد (پشتیبانی از دیتای قدیمی)
                                return <option key={sub.id} value={sub.id}>{sub.name}</option>;
                              })}
                            </optgroup>
                          );"""

new_select1 = """                          return (
                            <React.Fragment key={ledger.id}>
                              <option disabled className="font-bold text-slate-800 bg-slate-100">--- {ledger.name} ---</option>
                              {subsInLedger.map(sub => {
                                const relatedTafsilis = (db?.tafsilis || []).filter(t => t.subsidiaryId === sub.id);
                                
                                if (relatedTafsilis.length > 0) {
                                  return (
                                    <React.Fragment key={sub.id}>
                                      <option disabled className="font-semibold text-slate-600 bg-slate-50">&nbsp;&nbsp;معین: {sub.name}</option>
                                      {relatedTafsilis.map(t => (
                                        <option key={t.id} value={t.id}>&nbsp;&nbsp;&nbsp;&nbsp;{t.name}</option>
                                      ))}
                                    </React.Fragment>
                                  );
                                }
                                
                                // در صورتی که تفصیلی نداشته باشد (پشتیبانی از دیتای قدیمی)
                                return <option key={sub.id} value={sub.id}>&nbsp;&nbsp;{sub.name}</option>;
                              })}
                            </React.Fragment>
                          );"""

content = content.replace(old_select1, new_select1)

with open('src/App.tsx', 'w') as f:
    f.write(content)
