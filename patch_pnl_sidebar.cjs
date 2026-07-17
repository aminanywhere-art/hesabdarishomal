const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const sidebarButton = `
            <button
              onClick={() => setActiveView("statement")}
              className={\`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 \${activeView === "statement" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}\`}
            >
              📊 کارت حساب
            </button>
            <button
              onClick={() => setActiveView("pnl")}
              className={\`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 \${activeView === "pnl" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}\`}
            >
              📉 سود و زیان
            </button>
`;

content = content.replace(
  /<button\s*onClick=\{\(\) => setActiveView\("statement"\)\}[\s\S]*?<\/button>/,
  sidebarButton
);

fs.writeFileSync('src/App.tsx', content);
