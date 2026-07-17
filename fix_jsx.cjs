const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const target = `{statementAccountId ? (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">`;
                  
const replacement = `{statementAccountId ? (
                  <>
                  <div className="overflow-x-auto rounded-xl border border-slate-200">`;
                  
content = content.replace(target, replacement);

const target2 = `                    <div className="text-center">
                      <p className="mb-8">مهر و امضای گیرنده / مشتری</p>
                      <p>_________________</p>
                    </div>
                  </div>
                ) : (`;

const replacement2 = `                    <div className="text-center">
                      <p className="mb-8">مهر و امضای گیرنده / مشتری</p>
                      <p>_________________</p>
                    </div>
                  </div>
                  </>
                ) : (`;

content = content.replace(target2, replacement2);

fs.writeFileSync('src/App.tsx', content);
