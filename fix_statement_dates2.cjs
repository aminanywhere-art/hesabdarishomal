const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace the onChange and value for statementStartDate
const startBlockRegex = /value=\{statementStartDate \? new Date\(statementStartDate\) : null\}\s*onChange=\{\(date\) => \{[^}]*\}\}/g;
content = content.replace(startBlockRegex, `value={statementStartDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (statementEndDate && newDate > statementEndDate) {
                          alert('خطا: "از تاریخ" نمیتواند بعد از "تا تاریخ" باشد.');
                          return;
                        }
                        setStatementStartDate(newDate);
                      }}`);

// Replace the onChange and value for statementEndDate
const endBlockRegex = /value=\{statementEndDate \? new Date\(statementEndDate\) : null\}\s*onChange=\{\(date\) => \{[^}]*\}\}/g;
content = content.replace(endBlockRegex, `value={statementEndDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (statementStartDate && newDate < statementStartDate) {
                          alert('خطا: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
                          return;
                        }
                        setStatementEndDate(newDate);
                      }}`);

fs.writeFileSync('src/App.tsx', content);
