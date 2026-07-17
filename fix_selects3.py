import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

old_debit = """                        {db?.subsidiaries?.filter(sub => {
                          const gId = Number(db.ledgers.find(l => l.id === sub.ledgerId)?.groupId);
                          if (txTab === 'receive') return gId === 1; // فقط دارایی‌ها (بانک/صندوق)
                          if (txTab === 'pay') return gId === 2 || gId === 5; // فقط بدهی‌ها و هزینه‌ها
                          if (txTab === 'transfer') return gId === 1; // فقط دارایی‌ها
                          return false;
                        }).map(sub => (
                          <option key={sub.id} value={sub.id}>{sub.name}</option>
                        ))}"""

new_debit = """                        {(db?.ledgers || []).map(ledger => {
                          const groupId = Number(ledger.groupId);
                          let showGroup = false;
                          if (txTab === 'receive' && groupId === 1) showGroup = true;
                          if (txTab === 'pay' && (groupId === 2 || groupId === 5)) showGroup = true;
                          if (txTab === 'transfer' && groupId === 1) showGroup = true;

                          if (!showGroup) return null;

                          const subsInLedger = (db?.subsidiaries || []).filter(sub => sub.ledgerId === ledger.id);
                          if (subsInLedger.length === 0) return null;

                          return (
                            <optgroup key={ledger.id} label={`--- ${ledger.name} ---`}>
                              {subsInLedger.map(sub => (
                                <option key={sub.id} value={sub.id}>{sub.name}</option>
                              ))}
                            </optgroup>
                          );
                        })}"""

code = code.replace(old_debit, new_debit)

old_credit = """                        {db?.subsidiaries?.filter(sub => {
                          const gId = Number(db.ledgers.find(l => l.id === sub.ledgerId)?.groupId);
                          if (txTab === 'receive') return gId === 2 || gId === 3 || gId === 4; // بدهی، سرمایه، درآمد
                          if (txTab === 'pay') return gId === 1; // فقط دارایی‌ها (بانک/صندوق)
                          if (txTab === 'transfer') return gId === 1; // فقط دارایی‌ها
                          return false;
                        }).map(sub => (
                          <option key={sub.id} value={sub.id}>{sub.name}</option>
                        ))}"""

new_credit = """                        {(db?.ledgers || []).map(ledger => {
                          const groupId = Number(ledger.groupId);
                          let showGroup = false;
                          if (txTab === 'receive' && (groupId === 2 || groupId === 3 || groupId === 4)) showGroup = true;
                          if (txTab === 'pay' && groupId === 1) showGroup = true;
                          if (txTab === 'transfer' && groupId === 1) showGroup = true;

                          if (!showGroup) return null;

                          const subsInLedger = (db?.subsidiaries || []).filter(sub => sub.ledgerId === ledger.id);
                          if (subsInLedger.length === 0) return null;

                          return (
                            <optgroup key={ledger.id} label={`--- ${ledger.name} ---`}>
                              {subsInLedger.map(sub => (
                                <option key={sub.id} value={sub.id}>{sub.name}</option>
                              ))}
                            </optgroup>
                          );
                        })}"""

code = code.replace(old_credit, new_credit)

with open('src/App.tsx', 'w') as f:
    f.write(code)

