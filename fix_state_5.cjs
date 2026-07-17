const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const targetStr = `                  </div>
                </div>

                {appliedStatementFilters.accountId ? (`;

const newStr = `                  </div>
                </div>
                
                <div className="flex justify-end mb-8 print:hidden">
                    <button
                      onClick={() => setAppliedStatementFilters({ accountId: statementAccountId, startDate: statementStartDate, endDate: statementEndDate })}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-lg"
                    >
                      <span>🔍</span> نمایش گزارش
                    </button>
                </div>

                {appliedStatementFilters.accountId ? (`;

content = content.replace(targetStr, newStr);

// Also fix `currentStatementData.prevRaw !== 0 || statementStartDate`
content = content.replace(
  '{currentStatementData.prevRaw !== 0 || statementStartDate ? (',
  '{currentStatementData.prevRaw !== 0 || appliedStatementFilters.startDate ? ('
);

fs.writeFileSync('src/App.tsx', content);
