import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Root Layout
content = content.replace(
  '<div className="h-[100dvh] w-full flex flex-col overflow-hidden bg-slate-50 font-sans" dir="rtl">',
  '<div className="h-[100dvh] w-full flex flex-col overflow-hidden bg-slate-50 font-sans text-slate-800" dir="rtl">'
);
content = content.replace(
  '<section className="flex-1 p-3 md:p-5 overflow-hidden flex flex-col gap-4 md:gap-5">',
  '<section className="flex-1 overflow-y-auto p-3 pb-24 md:p-5 md:pb-5 flex flex-col gap-4 md:gap-5">'
);

// 2. Compress Header & Nav
// tabs font size
content = content.replace(
  /text-xs md:text-sm/g,
  'text-sm'
);
// padding of aside
content = content.replace(
  '<aside className="w-full md:w-80 bg-white border-l border-slate-100 text-slate-800 p-6 flex flex-col gap-6 overflow-y-auto no-scrollbar shrink-0 shadow-sm z-10">',
  '<aside className="w-full md:w-80 bg-white border-l border-slate-100 text-slate-800 p-3 md:p-6 flex flex-col gap-4 md:gap-6 overflow-y-auto no-scrollbar shrink-0 shadow-sm z-10">'
);
// padding of header is already px-4 md:px-8. Change to px-3?
content = content.replace(
  'px-4 md:px-8',
  'px-3 md:px-8'
);

// 3. Dashboard
// Remove blue box
content = content.replace(
  /<div className="bg-blue-50\/50 p-5 rounded-3xl border border-blue-100\/50">[\s\S]*?<\/div>/,
  ''
);
// Stats cards grid on mobile: grid-cols-2
content = content.replace(
  '<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">',
  '<div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">'
);
// Make font sizes of numbers smaller on mobile: text-2xl -> text-lg md:text-2xl
content = content.replace(
  /text-2xl font-black/g,
  'text-lg md:text-2xl font-black'
);

// 4. Forms & Lists
// Forms padding is p-5, make it p-4 md:p-5
content = content.replace(
  /<div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">/g,
  '<div className="bg-white p-4 md:p-5 rounded-3xl border border-slate-100 shadow-sm">'
);
// Tree lists padding
// In accounts tree:
content = content.replace(
  '<div className="flex-1 overflow-y-auto p-4 md:p-6 no-scrollbar space-y-4" id="accountsTree">',
  '<div className="flex-1 overflow-y-auto p-3 md:p-6 no-scrollbar space-y-3 md:space-y-4" id="accountsTree">'
);

fs.writeFileSync('src/App.tsx', content);
