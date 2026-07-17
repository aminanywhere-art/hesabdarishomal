import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Replace txDebitId logic
old_debit = """                        {(db?.ledgers || []).map(ledger => {
                          const groupId = Number(ledger.groupId);
                          const name = ledger.name || "";
                          const isInventory = name.includes("موجودی") || name.includes("مواد") || name.includes("کالا") || name.includes("تجهیزات") || name.includes("ماشین");
                          
                          let showGroup = false;
                          // Receive: واریز به (فقط بانک/صندوق)
                          if (txTab === 'receive' && groupId === 1 && !isInventory) showGroup = true;
                          // Pay: بابت (فقط هزینه‌ها و خرید کالا/تجهیزات)
                          if (txTab === 'pay' && (groupId === 5 || (groupId === 1 && isInventory))) showGroup = true;
                          // Transfer: واریز به (فقط بانک/صندوق)
                          if (txTab === 'transfer' && groupId === 1 && !isInventory) showGroup = true;

                          if (!showGroup) return null;"""

new_debit = """                        {(db?.ledgers || []).map(ledger => {
                          const groupId = Number(ledger.groupId);
                          const name = ledger.name || "";
                          const isInventory = name.includes("موجودی") || name.includes("مواد") || name.includes("کالا") || name.includes("تجهیزات") || name.includes("ماشین");
                          
                          let showGroup = false;
                          // Receive: واریز به (فقط بانک/صندوق)
                          if (txTab === 'receive' && groupId === 1 && !isInventory) showGroup = true;
                          // Pay: بابت (فقط هزینه‌ها، پرداخت بدهی‌ها، و خرید کالا/تجهیزات)
                          if (txTab === 'pay' && (groupId === 5 || groupId === 2 || (groupId === 1 && isInventory))) showGroup = true;
                          // Transfer: واریز به (فقط بانک/صندوق)
                          if (txTab === 'transfer' && groupId === 1 && !isInventory) showGroup = true;

                          if (!showGroup) return null;"""

code = code.replace(old_debit, new_debit)

with open('src/App.tsx', 'w') as f:
    f.write(code)

