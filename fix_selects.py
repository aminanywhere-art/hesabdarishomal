import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_map = """{subsInLedger.map(sub => (
                                <option key={sub.id} value={sub.id}>{sub.name}</option>
                              ))}"""

new_map = """{subsInLedger.map(sub => {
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
                              })}"""

content = content.replace(old_map, new_map)

with open('src/App.tsx', 'w') as f:
    f.write(content)

