const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace header account title logic
const oldAccountTitleRegex = /\{statementAccountId === 'cash' \? 'صندوق \(نقد\)' :[\s\S]*?statementAccountId === 'bank' \? 'حساب‌های بانکی' :[\s\S]*?statementAccountId === 'inventory' \? 'موجودی کالا' :[\s\S]*?statementAccountId === 'expense' \? 'هزینه‌ها' :[\s\S]*?statementAccountId === 'income' \? 'درآمدها' :[\s\S]*?statementAccountId === 'capital' \? 'سرمایه' :[\s\S]*?\[\.\.\.\(db\?\.customAccounts \|\| \[\]\), \.\.\.\(db\?\.ledgers \|\| \[\]\), \.\.\.\(db\?\.subsidiaries \|\| \[\]\), \.\.\.\(db\?\.tafsilis \|\| \[\]\)\]\.find\(a => a\.id === statementAccountId\)\?\.name \|\| 'ناشناخته'\s*\}/;

const newAccountTitle = `{appliedStatementFilters.accountId === 'cash' ? 'صندوق (نقد)' :
                           appliedStatementFilters.accountId === 'bank' ? 'حساب‌های بانکی' :
                           appliedStatementFilters.accountId === 'inventory' ? 'موجودی کالا' :
                           appliedStatementFilters.accountId === 'expense' ? 'هزینه‌ها' :
                           appliedStatementFilters.accountId === 'income' ? 'درآمدها' :
                           appliedStatementFilters.accountId === 'capital' ? 'سرمایه' :
                           [...(db?.customAccounts || []), ...(db?.ledgers || []), ...(db?.subsidiaries || []), ...(db?.tafsilis || [])].find(a => a.id === appliedStatementFilters.accountId)?.name || 'ناشناخته'
                          }`;

content = content.replace(oldAccountTitleRegex, newAccountTitle);

// Replace header dates
const oldHeaderDates = /\{\(statementStartDate \|\| statementEndDate\) && \(\s*<div className="w-full text-sm font-bold mt-2">\s*<span>از تاریخ: \{statementStartDate \|\| "ابتدا"\} <\/span>\s*<span>--- تا تاریخ: \{statementEndDate \|\| "انتها"\}<\/span>\s*<\/div>\s*\)\}/;

const newHeaderDates = `{(appliedStatementFilters.startDate || appliedStatementFilters.endDate) && (
                      <div className="w-full text-sm font-bold mt-2">
                        <span>از تاریخ: {appliedStatementFilters.startDate || "ابتدا"} </span>
                        <span>--- تا تاریخ: {appliedStatementFilters.endDate || "انتها"}</span>
                      </div>
                    )}`;

content = content.replace(oldHeaderDates, newHeaderDates);

fs.writeFileSync('src/App.tsx', content);
