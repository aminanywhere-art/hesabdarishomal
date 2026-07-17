import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Alert fixing
const oldAlert = `<div className="text-sm text-amber-400 bg-amber-900/30 p-3 rounded-lg border border-amber-500/30 text-center leading-relaxed">
                  برای ثبت تراکنش، ابتدا باید حساب‌های خود را در بخش «حساب‌ها» تعریف کنید.
                </div>`;
const newAlert = `<div className="text-sm text-blue-800 bg-blue-50 p-4 rounded-2xl border border-blue-200 text-right leading-relaxed flex items-center gap-3">
                  <div className="bg-blue-100 p-2 rounded-full shrink-0">
                    <Info className="w-5 h-5 text-blue-700" />
                  </div>
                  <span>برای ثبت تراکنش، ابتدا باید حساب‌های خود را در بخش «حساب‌ها» تعریف کنید.</span>
                </div>`;
content = content.replace(oldAlert, newAlert);

// We need to import Info if not already imported
if (!content.includes('Info,')) {
    content = content.replace('import { ', 'import { Info, ');
}

// 2. Accordions fix
// Replace the accordion wrapper
content = content.replace(
  /className="bg-white rounded-\[2rem\] shadow-sm border border-slate-100 overflow-hidden transition-all"/g,
  'className="bg-white rounded-[2rem] shadow-sm transition-all h-auto"'
);
content = content.replace(
  /className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden transition-all"/g,
  'className="bg-white rounded-3xl shadow-sm transition-all h-auto"'
);

// Fix button rounded corners and padding
content = content.replace(
  /className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-slate-50 transition-colors text-right"/g,
  'className={`w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors text-right ${isExpanded ? "rounded-t-[2rem]" : "rounded-[2rem]"}`}'
);

// Fix expanded area rounded corners
content = content.replace(
  /<div className="p-4 md:p-5 bg-slate-50 border-t border-slate-100 space-y-5">/g,
  '<div className="p-5 bg-slate-50 border-t border-slate-100 space-y-5 rounded-b-[2rem]">'
);

fs.writeFileSync('src/App.tsx', content);
