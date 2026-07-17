const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regexEnd = /onChange=\{\(date\) => \{\s*const newEnd = date \? date\.toDate\(\)\.toISOString\(\) : "";\s*if \(newEnd && statementStartDate && newEnd < statementStartDate\) \{[^}]*\}\s*setStatementEndDate\(newEnd\);\s*\}\}/g;

content = content.replace(regexEnd, `onChange={(date) => {
                        const newDate = date ? date.toDate().toISOString() : "";
                        if (statementStartDate && newDate < statementStartDate) {
                          alert('خطا: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
                          return;
                        }
                        setStatementEndDate(newDate);
                      }}`);

const regexStart = /onChange=\{\(date\) => \{\s*const newStart = date \? date\.toDate\(\)\.toISOString\(\) : "";\s*if \(newStart && statementEndDate && newStart > statementEndDate\) \{[^}]*\}\s*setStatementStartDate\(newStart\);\s*\}\}/g;

content = content.replace(regexStart, `onChange={(date) => {
                        const newDate = date ? date.toDate().toISOString() : "";
                        if (statementEndDate && newDate > statementEndDate) {
                          alert('خطا: "از تاریخ" نمیتواند بعد از "تا تاریخ" باشد.');
                          return;
                        }
                        setStatementStartDate(newDate);
                      }}`);

fs.writeFileSync('src/App.tsx', content);
