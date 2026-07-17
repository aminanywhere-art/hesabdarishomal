const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace the onChange and value for txFilterStartDate
const txStartRegex = /value=\{txFilterStartDate \? new Date\(txFilterStartDate\) : null\}\s*onChange=\{\(date: any\) => \{[\s\S]*?\}\}/g;
content = content.replace(txStartRegex, `value={txFilterStartDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (txFilterEndDate && newDate > txFilterEndDate) {
                          alert('خطا: "از تاریخ" نمیتواند بعد از "تا تاریخ" باشد.');
                          return;
                        }
                        setTxFilterStartDate(newDate);
                      }}`);

// Replace the onChange and value for txFilterEndDate
const txEndRegex = /value=\{txFilterEndDate \? new Date\(txFilterEndDate\) : null\}\s*onChange=\{\(date: any\) => \{[\s\S]*?\}\}/g;
content = content.replace(txEndRegex, `value={txFilterEndDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (txFilterStartDate && newDate < txFilterStartDate) {
                          alert('خطا: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
                          return;
                        }
                        setTxFilterEndDate(newDate);
                      }}`);

fs.writeFileSync('src/App.tsx', content);
