const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');
content = content.replace(
    'onClick={() => window.print()}\n                    className="flex items-center gap-2 bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2.5 rounded-xl font-bold transition-colors print:hidden"\n                  >\n                    🖨️ چاپ گزارش',
    'type="button"\n                    onClick={(e) => { e.preventDefault(); window.print(); }}\n                    className="flex items-center gap-2 bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2.5 rounded-xl font-bold transition-colors print:hidden"\n                  >\n                    🖨️ چاپ گزارش'
);
fs.writeFileSync('src/App.tsx', content);
