import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Add getSubAccountGroupId helper
helper_code = '''
  const getSubAccountGroupId = (subId: string) => {
    const sub = db?.subsidiaries.find(s => s.id === subId);
    if (!sub) return null;
    const ledger = db?.ledgers.find(l => l.id === sub.ledgerId);
    return ledger ? ledger.groupId : null;
  };

  const handleTxSubmit = (e: React.FormEvent) => {'''

code = code.replace('  const handleTxSubmit = (e: React.FormEvent) => {', helper_code)

# 2. Update txDebitId map
old_debit_map = '''                        {db.subsidiaries.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}'''

new_debit_map = '''                        {db?.subsidiaries
                          .filter((s) => txTab === "transfer" ? getSubAccountGroupId(s.id) === 1 : true)
                          .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}'''

# Wait, since there are two exact matches, I need to be careful.
# Let's replace the first one for txDebitId, and second one for txCreditId.

parts = code.split(old_debit_map)
if len(parts) == 3:
    new_credit_map = '''                        {db?.subsidiaries
                          .filter((s) => getSubAccountGroupId(s.id) === 1)
                          .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}'''
    code = parts[0] + new_debit_map + parts[1] + new_credit_map + parts[2]
else:
    print("Error: could not find exact maps")

with open('src/App.tsx', 'w') as f:
    f.write(code)
