const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const tableEndPos = content.indexOf('</table>');
if (tableEndPos !== -1) {
    const afterTable = content.indexOf('</div>', tableEndPos);
    
    const signatureFooter = `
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
                  </div>
`;
    content = content.slice(0, afterTable + 6) + signatureFooter + content.slice(afterTable + 6);
}

const headerIconPos = content.indexOf('<div className="flex items-center gap-4">');
if (headerIconPos !== -1) {
    // Determine account name
    
    const printHeader = `
                  <div className="hidden print:flex print:flex-col print:items-center print:mb-6 print:border-b print:pb-4 print:w-full">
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
    content = content.slice(0, headerIconPos) + printHeader + content.slice(headerIconPos);
}

// Make sure top bar in statement view is hidden in print
content = content.replace('<div className="flex items-center justify-between mb-8">', '<div className="flex items-center justify-between mb-8 print:hidden">');

// We also need to fix `<div className="bg-white rounded-[2rem] p-6 lg:p-8 shadow-sm border border-slate-100">` to not have shadow/border/rounded in print.
content = content.replace('<div className="bg-white rounded-[2rem] p-6 lg:p-8 shadow-sm border border-slate-100">', '<div className="bg-white rounded-[2rem] print:rounded-none p-6 lg:p-8 print:p-0 shadow-sm print:shadow-none border border-slate-100 print:border-none">');

fs.writeFileSync('src/App.tsx', content);
