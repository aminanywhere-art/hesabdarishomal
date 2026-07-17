import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

old_debit = """                        {getFilteredSubsidiaries('debit').map(sub => (
                          <option key={sub.id} value={sub.id}>{sub.name}</option>
                        ))}"""

new_debit = """                        {db?.subsidiaries?.filter(sub => {
                          const gId = Number(db.ledgers.find(l => l.id === sub.ledgerId)?.groupId);
                          if (txTab === 'receive') return gId === 1; // فقط دارایی‌ها (بانک/صندوق)
                          if (txTab === 'pay') return gId === 2 || gId === 5; // فقط بدهی‌ها و هزینه‌ها
                          if (txTab === 'transfer') return gId === 1; // فقط دارایی‌ها
                          return false;
                        }).map(sub => (
                          <option key={sub.id} value={sub.id}>{sub.name}</option>
                        ))}"""

code = code.replace(old_debit, new_debit)

old_credit = """                        {getFilteredSubsidiaries('credit').map(sub => (
                          <option key={sub.id} value={sub.id}>{sub.name}</option>
                        ))}"""

new_credit = """                        {db?.subsidiaries?.filter(sub => {
                          const gId = Number(db.ledgers.find(l => l.id === sub.ledgerId)?.groupId);
                          if (txTab === 'receive') return gId === 2 || gId === 3 || gId === 4; // بدهی، سرمایه، درآمد
                          if (txTab === 'pay') return gId === 1; // فقط دارایی‌ها (بانک/صندوق)
                          if (txTab === 'transfer') return gId === 1; // فقط دارایی‌ها
                          return false;
                        }).map(sub => (
                          <option key={sub.id} value={sub.id}>{sub.name}</option>
                        ))}"""

code = code.replace(old_credit, new_credit)

with open('src/App.tsx', 'w') as f:
    f.write(code)

