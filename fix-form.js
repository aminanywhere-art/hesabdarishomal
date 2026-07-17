import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Account form gap
content = content.replace(
  '<form onSubmit={handleAccountSubmit} className="flex flex-col gap-4">',
  '<form onSubmit={handleAccountSubmit} className="flex flex-col gap-3">'
);

// reduce inputs padding
content = content.replace(
  /className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm/g,
  'className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm'
);
content = content.replace(
  /className="bg-white border border-slate-200 rounded-xl p-3 text-sm/g,
  'className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm'
);

fs.writeFileSync('src/App.tsx', content);
