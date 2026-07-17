const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const targetBtn = '<button\\n                  onClick={() => setIsAdminMode(false)}\\n                  className="mt-1 bg-red-100 text-red-600 hover:bg-red-200 px-2 py-0.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shadow-sm"\\n                >';

const newBtn = '<button\\n                  onClick={(e) => { e.stopPropagation(); setIsAdminMode(false); }}\\n                  className="mt-1 bg-red-100 text-red-600 hover:bg-red-200 px-2 py-0.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shadow-sm"\\n                >';

content = content.replace(/<button\s*onClick=\{\(\) => setIsAdminMode\(false\)\}\s*className="mt-1 bg-red-100 text-red-600 hover:bg-red-200 px-2 py-0\.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shadow-sm"\s*>/g, newBtn);

fs.writeFileSync('src/App.tsx', content);
