import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  'className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col min-h-0 animate-in fade-in slide-in-from-bottom-4"',
  'className="bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col animate-in fade-in slide-in-from-bottom-4"'
);

content = content.replace(
  'className="flex-1 overflow-y-auto p-4 md:p-6 no-scrollbar"',
  'className="p-4 md:p-6"'
);

fs.writeFileSync('src/App.tsx', content);
