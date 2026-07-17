const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
    '{statementAccountId ? (\n                  <>\n                  <div className="overflow-x-auto rounded-xl border border-slate-200">',
    '{statementAccountId ? (\n                  <div className="overflow-x-auto rounded-xl border border-slate-200">'
);

fs.writeFileSync('src/App.tsx', content);
