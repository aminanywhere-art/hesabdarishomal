const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const targetFuncStart = 'const generateAccountStatement = (accountId) => {';
const targetFuncEnd = 'const currentStatement = generateAccountStatement(statementAccountId);';

const funcPos = content.indexOf(targetFuncStart);
const funcEndPos = content.indexOf(targetFuncEnd);

if (funcPos === -1 || funcEndPos === -1) {
    console.log("Could not find generateAccountStatement");
    process.exit(1);
}

const newFunc = `const generateAccountStatement = (accountId, startDate, endDate) => {
    if (!accountId || !db) return { entries: [], previousBalance: 0, previousBalanceType: '-' };
    
    let allEntries = [];
    (db.transactions || []).forEach(tx => {
      if (tx.type === 'journal' && tx.rows) {
        tx.rows.forEach(r => {
           if (r.accountId === accountId) {
              allEntries.push({
                txId: tx.id,
                date: tx.date,
                description: tx.description,
                debit: Number(r.debit || 0),
                credit: Number(r.credit || 0)
              });
           }
        });
      }
    });

    allEntries.sort((a, b) => {
      return (a.date || '').localeCompare(b.date || '');
    });

    let runningBalance = 0;
    let previousBalance = 0;
    
    let filteredEntries = [];
    allEntries.forEach(entry => {
       // Only filter by start date for previous balance
       if (startDate && entry.date < startDate) {
           previousBalance += (entry.debit - entry.credit);
       } else if (endDate && entry.date > endDate) {
           // ignore
       } else {
           filteredEntries.push(entry);
       }
    });

    runningBalance = previousBalance;

    let entries = filteredEntries.map(entry => {
      runningBalance += (entry.debit - entry.credit);
      let balanceType = 'بد';
      let absBalance = runningBalance;
      if (runningBalance < 0) {
         balanceType = 'بس';
         absBalance = Math.abs(runningBalance);
      } else if (runningBalance === 0) {
         balanceType = '-';
      }
      return {
        ...entry,
        balance: absBalance,
        balanceType
      };
    });
    
    let previousBalanceType = 'بد';
    let prevAbsBalance = previousBalance;
    if (previousBalance < 0) {
        previousBalanceType = 'بس';
        prevAbsBalance = Math.abs(previousBalance);
    } else if (previousBalance === 0) {
        previousBalanceType = '-';
    }

    return { entries, previousBalance: prevAbsBalance, previousBalanceType, prevRaw: previousBalance };
  };

  const currentStatementData = generateAccountStatement(statementAccountId, statementStartDate, statementEndDate);
  const currentStatement = currentStatementData.entries;
`;

content = content.slice(0, funcPos) + newFunc + content.slice(funcEndPos + targetFuncEnd.length);
fs.writeFileSync('src/App.tsx', content);
console.log("Updated generateAccountStatement");
