const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const printHeader = `                  <div className="hidden print:flex print:flex-col print:items-center print:mb-6 print:border-b print:pb-4 print:w-full">
                    <h2 className="text-2xl font-bold mb-4">گزارش گردش حساب</h2>
                    <div className="flex justify-between w-full text-sm font-bold">
                      <div>
                        <span>نام حساب: </span>
                        <span>
                          {statementAccountId === 'cash' ? 'صندوق (نقد)' :
                           statementAccountId === 'bank' ? 'حساب‌های بانکی' :
                           statementAccountId === 'inventory' ? 'موجودی کالا' :
                           statementAccountId === 'expense' ? 'هزینه‌ها' :
                           statementAccountId === 'income' ? 'درآمدها' :
                           statementAccountId === 'capital' ? 'سرمایه' :
                           [...(db?.customAccounts || []), ...(db?.ledgers || []), ...(db?.subsidiaries || []), ...(db?.tafsilis || [])].find(a => a.id === statementAccountId)?.name || 'ناشناخته'
                          }
                        </span>
                      </div>
                      <div>
                        <span>تاریخ تهیه گزارش: </span>
                        <span>{new Date().toLocaleDateString("fa-IR")}</span>
                      </div>
                    </div>
                    {(statementStartDate || statementEndDate) && (
                      <div className="w-full text-sm font-bold mt-2">
                        <span>از تاریخ: {statementStartDate ? new Date(statementStartDate).toLocaleDateString("fa-IR") : 'ابتدا'} </span>
                        <span>--- تا تاریخ: {statementEndDate ? new Date(statementEndDate).toLocaleDateString("fa-IR") : 'انتها'}</span>
                      </div>
                    )}
                  </div>
`;

content = content.replace(
    '<div className="flex items-center justify-between mb-8 print:hidden">',
    printHeader + '                  <div className="flex items-center justify-between mb-8 print:hidden">'
);


const printFooter = `                  </div>
                  <div className="hidden print:flex print:justify-between print:mt-12 print:text-sm print:font-bold">
                    <div className="text-center">
                      <p className="mb-8">تهیه کننده</p>
                      <p>_________________</p>
                    </div>
                    <div className="text-center">
                      <p className="mb-8">تأیید مدیر مالی</p>
                      <p>_________________</p>
                    </div>
                    <div className="text-center">
                      <p className="mb-8">مهر و امضای گیرنده / مشتری</p>
                      <p>_________________</p>
                    </div>
                  </div>`;

// Find the exact place to put the footer in the statement view.
// It's after `</table>` and before `) : (` in the statement view.
// Let's replace the EXACT `</table>\n                  </div>\n                ) : (` which is at the end of the statement table block.
content = content.replace(
    '                    </table>\n                  </div>\n                ) : (',
    '                    </table>\n' + printFooter + '\n                ) : ('
);

fs.writeFileSync('src/App.tsx', content);
