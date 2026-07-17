const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');
content = content.replace(
    '<div className="min-h-screen print:bg-white print:p-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-purple-100 font-sans text-slate-800 dir-rtl flex flex-col" dir="rtl">',
    '<div className="min-h-screen print:min-h-0 print:h-auto print:block print:bg-white print:p-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-purple-100 font-sans text-slate-800 dir-rtl flex flex-col" dir="rtl">'
);
fs.writeFileSync('src/App.tsx', content);
