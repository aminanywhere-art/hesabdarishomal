const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Exactly what the user asked for in statementEndDate and statementStartDate
content = content.replace(
    /value=\{statementStartDate \? new Date\(statementStartDate\) : null\}[\s\S]*?onChange=\{\(date\) => \{[\s\S]*?\}\}/g,
    `value={statementStartDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (statementEndDate && newDate > statementEndDate) {
                          alert('خطا: "از تاریخ" نمیتواند بعد از "تا تاریخ" باشد.');
                          return;
                        }
                        setStatementStartDate(newDate);
                      }}`
);

content = content.replace(
    /value=\{statementEndDate \? new Date\(statementEndDate\) : null\}[\s\S]*?onChange=\{\(date\) => \{[\s\S]*?\}\}/g,
    `value={statementEndDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (statementStartDate && newDate < statementStartDate) {
                          alert('خطا: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
                          return;
                        }
                        setStatementEndDate(newDate);
                      }}`
);

fs.writeFileSync('src/App.tsx', content);
