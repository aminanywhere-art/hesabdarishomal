const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Hide Sidebar
content = content.replace(
  '<aside className="w-full lg:w-72 shrink-0 sticky top-24 bg-white/60 backdrop-blur-2xl rounded-[2rem] border border-white/80 shadow-[0_8px_30px_rgb(99,102,241,0.08)] p-4 flex flex-col gap-4">',
  '<aside className="w-full lg:w-72 shrink-0 sticky top-24 bg-white/60 backdrop-blur-2xl rounded-[2rem] border border-white/80 shadow-[0_8px_30px_rgb(99,102,241,0.08)] p-4 flex flex-col gap-4 print:hidden">'
);

// We need to hide the filter form in statement view too
const oldStatementFilters = '<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">';
const newStatementFilters = '<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 print:hidden">';
content = content.replace(oldStatementFilters, newStatementFilters);

// We should hide the header. Let's find it.
const topHeader = '<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 bg-white/60 backdrop-blur-2xl p-4 lg:p-6 rounded-[2rem] border border-white/80 shadow-sm">';
const topHeaderNew = '<header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 bg-white/60 backdrop-blur-2xl p-4 lg:p-6 rounded-[2rem] border border-white/80 shadow-sm print:hidden">';
content = content.replace(topHeader, topHeaderNew);

// What about padding of the main container? It might look weird if we don't fix it.
// <div className="min-h-screen bg-[#f8fafc] text-slate-800 p-4 lg:p-8 font-sans selection:bg-indigo-100 selection:text-indigo-900 transition-colors duration-500" dir="rtl">
content = content.replace(/className="min-h-screen ([^"]+)"/g, 'className="min-h-screen print:bg-white print:p-0 $1"');

fs.writeFileSync('src/App.tsx', content);
