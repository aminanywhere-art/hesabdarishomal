const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// Fix the login screen
content = content.replace(
    '          </div>\n                  </>\n                ) : (',
    '          </div>\n                ) : ('
);

// Fix the statement screen 1
content = content.replace(
    '{statementAccountId ? (\n                  <>\n',
    '{statementAccountId ? (\n'
);

// Fix the statement screen 2
const toReplace = `                    </div>
                  </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60 min-h-[200px]">`;

const replacement = `                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60 min-h-[200px]">`;

content = content.replace(toReplace, replacement);

fs.writeFileSync('src/App.tsx', content);
