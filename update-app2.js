import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Change section padding to be optimized as requested: "پدینگ (padding) و مارجین‌های هدر و بخش بالایی صفحه را کمتر و جمع‌وجورتر کن."
// And make it "flex-1 overflow-hidden flex flex-col gap-4 md:gap-5" (Wait, they want scrolling in lists, so the lists already have overflow-y-auto).
content = content.replace(
  '<section className="flex-1 p-4 md:p-8 overflow-hidden flex flex-col gap-6">',
  '<section className="flex-1 p-3 md:p-5 overflow-hidden flex flex-col gap-4 md:gap-5">'
);

// 2. Reduce header height
content = content.replace(
  '<header className="h-[72px] md:h-[88px] bg-slate-900',
  '<header className="h-[60px] md:h-[72px] bg-slate-900'
);
content = content.replace(
  'h-[72px] md:h-[88px]', // find another one just in case
  'h-[60px] md:h-[72px]'
);

// 3. Add Back Button above views
const backButtonHtml = `
          {activeView !== 'dashboard' && (
            <div className="shrink-0 animate-in fade-in slide-in-from-right-4">
              <button 
                onClick={() => setActiveView('dashboard')}
                className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-bold text-sm bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm hover:shadow-md active:scale-95"
              >
                <ArrowRight className="w-4 h-4" />
                بازگشت به داشبورد
              </button>
            </div>
          )}
`;

content = content.replace(
  '{/* Top Metrics Cards (Dashboard) */}',
  backButtonHtml + '\n          {/* Top Metrics Cards (Dashboard) */}'
);

fs.writeFileSync('src/App.tsx', content);
