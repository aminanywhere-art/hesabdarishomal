const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');
content = content.replace(
    '<div className="overflow-x-auto rounded-xl border border-slate-200">',
    '<div className="overflow-x-auto print:overflow-visible rounded-xl border border-slate-200 print:border-none">'
);
fs.writeFileSync('src/App.tsx', content);
