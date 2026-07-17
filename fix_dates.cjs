const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. statementStartDate & statementEndDate
content = content.replace(
    'onChange={(date) => {\n                        setStatementStartDate(date ? date.toDate().toISOString() : "");\n                      }}',
    'onChange={(date) => {\n                        const newStart = date ? date.toDate().toISOString() : "";\n                        if (newStart && statementEndDate && newStart > statementEndDate) {\n                          alert("خطا: «از تاریخ» نمی‌تواند بعد از «تا تاریخ» باشد.");\n                          setStatementEndDate("");\n                        }\n                        setStatementStartDate(newStart);\n                      }}'
);

content = content.replace(
    'onChange={(date) => {\n                        setStatementEndDate(date ? date.toDate().toISOString() : "");\n                      }}',
    'onChange={(date) => {\n                        const newEnd = date ? date.toDate().toISOString() : "";\n                        if (newEnd && statementStartDate && newEnd < statementStartDate) {\n                          alert("خطا: «تا تاریخ» نمی‌تواند قبل از «از تاریخ» باشد.");\n                          return;\n                        }\n                        setStatementEndDate(newEnd);\n                      }}'
);

// 2. txFilterStartDate & txFilterEndDate
content = content.replace(
    'onChange={(date: any) => setTxFilterStartDate(date ? date.toDate().toISOString() : "")}',
    'onChange={(date: any) => {\n                        const newStart = date ? date.toDate().toISOString() : "";\n                        if (newStart && txFilterEndDate && newStart > txFilterEndDate) {\n                          alert("خطا: «از تاریخ» نمی‌تواند بعد از «تا تاریخ» باشد.");\n                          setTxFilterEndDate("");\n                        }\n                        setTxFilterStartDate(newStart);\n                      }}'
);

content = content.replace(
    'onChange={(date: any) => setTxFilterEndDate(date ? date.toDate().toISOString() : "")}',
    'onChange={(date: any) => {\n                        const newEnd = date ? date.toDate().toISOString() : "";\n                        if (newEnd && txFilterStartDate && newEnd < txFilterStartDate) {\n                          alert("خطا: «تا تاریخ» نمی‌تواند قبل از «از تاریخ» باشد.");\n                          return;\n                        }\n                        setTxFilterEndDate(newEnd);\n                      }}'
);

// 3. checkFilterStartDate & checkFilterEndDate
content = content.replace(
    'onChange={(date: any) => setCheckFilterStartDate(date?.format?.(\'YYYY/MM/DD\') || \'\')}',
    'onChange={(date: any) => {\n                                    const newStart = date?.format?.(\'YYYY/MM/DD\') || \'\';\n                                    if (newStart && checkFilterEndDate && newStart > checkFilterEndDate) {\n                                      alert("خطا: «از تاریخ» نمی‌تواند بعد از «تا تاریخ» باشد.");\n                                      setCheckFilterEndDate("");\n                                    }\n                                    setCheckFilterStartDate(newStart);\n                                  }}'
);

content = content.replace(
    'onChange={(date: any) => setCheckFilterEndDate(date?.format?.(\'YYYY/MM/DD\') || \'\')}',
    'onChange={(date: any) => {\n                                    const newEnd = date?.format?.(\'YYYY/MM/DD\') || \'\';\n                                    if (newEnd && checkFilterStartDate && newEnd < checkFilterStartDate) {\n                                      alert("خطا: «تا تاریخ» نمی‌تواند قبل از «از تاریخ» باشد.");\n                                      return;\n                                    }\n                                    setCheckFilterEndDate(newEnd);\n                                  }}'
);

// 4. filterStartDate & filterEndDate
content = content.replace(
    'onChange={e => setFilterStartDate(e.target.value)}',
    'onChange={e => {\n                    const newStart = e.target.value;\n                    if (newStart && filterEndDate && newStart.length === 10 && filterEndDate.length === 10 && newStart > filterEndDate) {\n                      alert("خطا: «از تاریخ» نمی‌تواند بعد از «تا تاریخ» باشد.");\n                      setFilterEndDate("");\n                    }\n                    setFilterStartDate(newStart);\n                  }}'
);

content = content.replace(
    'onChange={e => setFilterEndDate(e.target.value)}',
    'onChange={e => {\n                    const newEnd = e.target.value;\n                    if (newEnd && filterStartDate && newEnd.length === 10 && filterStartDate.length === 10 && newEnd < filterStartDate) {\n                      alert("خطا: «تا تاریخ» نمی‌تواند قبل از «از تاریخ» باشد.");\n                      return;\n                    }\n                    setFilterEndDate(newEnd);\n                  }}'
);

fs.writeFileSync('src/App.tsx', content);
