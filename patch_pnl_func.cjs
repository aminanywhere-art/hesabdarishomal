const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const pnlFunc = `
  const generatePnlReport = (startDate: string, endDate: string) => {
    if (!db) return { totalIncome: 0, totalExpense: 0, incomeAccounts: [], expenseAccounts: [] };

    let incomeAccsMap = new Map<string, { name: string, balance: number }>();
    let expenseAccsMap = new Map<string, { name: string, balance: number }>();

    const getAccountNameAndRoot = (id: string): { name: string, rootCategory: string } | null => {
        if (id === 'income') return { name: 'درآمدهای عمومی', rootCategory: 'income' };
        if (id === 'expense') return { name: 'هزینه‌های عمومی', rootCategory: 'expense' };
        if (['cash', 'bank', 'inventory', 'asset', 'liability', 'equity', 'capital'].includes(id)) return null;
        
        const acc = (db?.customAccounts || []).find((a: any) => String(a.id) === String(id));
        if (acc && (acc.rootCategory === 'income' || acc.rootCategory === 'expense')) {
            return { name: acc.name, rootCategory: acc.rootCategory };
        }
        return null;
    };

    const processEntry = (accountId: string, debit: number, credit: number, date: string) => {
        if (startDate && date < startDate) return;
        if (endDate && date > endDate) return;

        const info = getAccountNameAndRoot(accountId);
        if (!info) return;

        if (info.rootCategory === 'income') {
            const net = credit - debit;
            if (!incomeAccsMap.has(accountId)) {
                incomeAccsMap.set(accountId, { name: info.name, balance: 0 });
            }
            incomeAccsMap.get(accountId)!.balance += net;
        } else if (info.rootCategory === 'expense') {
            const net = debit - credit;
            if (!expenseAccsMap.has(accountId)) {
                expenseAccsMap.set(accountId, { name: info.name, balance: 0 });
            }
            expenseAccsMap.get(accountId)!.balance += net;
        }
    };

    (db?.transactions || []).forEach((tx: any) => {
        if (tx.type === 'journal' && tx.rows) {
            tx.rows.forEach((r: any) => {
                processEntry(r.accountId, Number(r.debit || 0), Number(r.credit || 0), tx.date);
            });
        } else {
            processEntry(tx.debitAccountId, Number(tx.amount || 0), 0, tx.date);
            processEntry(tx.creditAccountId, 0, Number(tx.amount || 0), tx.date);
        }
    });

    const incomeAccounts = Array.from(incomeAccsMap.values()).filter(a => a.balance !== 0);
    const expenseAccounts = Array.from(expenseAccsMap.values()).filter(a => a.balance !== 0);

    const totalIncome = incomeAccounts.reduce((sum, a) => sum + a.balance, 0);
    const totalExpense = expenseAccounts.reduce((sum, a) => sum + a.balance, 0);

    return { incomeAccounts, expenseAccounts, totalIncome, totalExpense };
  };

  const generateAccountStatement =`;

content = content.replace('  const generateAccountStatement =', pnlFunc);
fs.writeFileSync('src/App.tsx', content);
