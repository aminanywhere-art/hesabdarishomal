import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Replace txDebitId logic
old_debit = """                        {(db?.ledgers || []).map(ledger => {
                          const groupId = Number(ledger.groupId);
                          const name = ledger.name || "";
                          const isInventory = name.includes("موجودی") || name.includes("مواد") || name.includes("کالا") || name.includes("تجهیزات") || name.includes("ماشین");
                          
                          let showGroup = false;
                          // Receive (دریافت): واریز به (فقط حساب‌های پولی - گروه 1 بدون کالا)
                          if (txTab === 'receive' && groupId === 1 && !isInventory) showGroup = true;
                          // Pay (پرداخت): بابت چی (هزینه‌ها، بدهی‌ها، یا خرید دارایی/کالا)
                          if (txTab === 'pay' && (groupId === 5 || groupId === 2 || (groupId === 1 && isInventory))) showGroup = true;
                          // Transfer (انتقال): واریز به (فقط حساب‌های پولی)
                          if (txTab === 'transfer' && groupId === 1 && !isInventory) showGroup = true;

                          if (!showGroup) return null;"""

new_debit = """                        {(db?.ledgers || []).map(ledger => {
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

code = code.replace(old_debit, new_debit)

# Replace txCreditId logic
old_credit = """                        {(db?.ledgers || []).map(ledger => {
                          const groupId = Number(ledger.groupId);
                          const name = ledger.name || "";
                          const isInventory = name.includes("موجودی") || name.includes("مواد") || name.includes("کالا") || name.includes("تجهیزات") || name.includes("ماشین");

                          let showGroup = false;
                          // Receive (دریافت): بابت چی (درآمدها، سرمایه، بدهی‌ها)
                          if (txTab === 'receive' && (groupId === 4 || groupId === 3 || groupId === 2)) showGroup = true;
                          // Pay (پرداخت): پرداخت از (فقط حساب‌های پولی - گروه 1 بدون کالا)
                          if (txTab === 'pay' && groupId === 1 && !isInventory) showGroup = true;
                          // Transfer (انتقال): پرداخت از (فقط حساب‌های پولی)
                          if (txTab === 'transfer' && groupId === 1 && !isInventory) showGroup = true;

                          if (!showGroup) return null;"""

new_credit = """                        {(db?.ledgers || []).map(ledger => {
                          const groupId = Number(ledger.groupId);
                          const name = ledger.name || "";
                          const isInventory = name.includes("موجودی") || name.includes("مواد") || name.includes("کالا") || name.includes("تجهیزات") || name.includes("ماشین");

                          let showGroup = false;
                          // Receive: بابت (فقط درآمد و سرمایه)
                          if (txTab === 'receive' && (groupId === 4 || groupId === 3)) showGroup = true;
                          // Pay: پرداخت از (فقط بانک/صندوق)
                          if (txTab === 'pay' && groupId === 1 && !isInventory) showGroup = true;
                          // Transfer: پرداخت از (فقط بانک/صندوق)
                          if (txTab === 'transfer' && groupId === 1 && !isInventory) showGroup = true;

                          if (!showGroup) return null;"""

code = code.replace(old_credit, new_credit)

with open('src/App.tsx', 'w') as f:
    f.write(code)

