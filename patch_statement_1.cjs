const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Add 'statement' to activeView type
content = content.replace(
  '"dashboard" | "accounts" | "transactions" | "inventory" | "invoices"',
  '"dashboard" | "accounts" | "transactions" | "inventory" | "invoices" | "statement"'
);

// 2. Add state variables for the statement view
const stateHookPos = content.indexOf('const [activeView, setActiveView]');
const statementStates = `
  const [statementAccountId, setStatementAccountId] = useState("");
  const [statementStartDate, setStatementStartDate] = useState("");
  const [statementEndDate, setStatementEndDate] = useState("");
`;
content = content.slice(0, stateHookPos) + statementStates + content.slice(stateHookPos);

// 3. Add the button in the navigation tabs
const invoiceButtonStr = `<button
              onClick={() => setActiveView("invoices")}
              className={\`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 \${activeView === "invoices" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}\`}
            >
              🧾 فاکتور و کالا
            </button>`;

const statementButtonStr = `${invoiceButtonStr}
            <button
              onClick={() => setActiveView("statement")}
              className={\`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 \${activeView === "statement" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}\`}
            >
              📊 کارت حساب
            </button>`;

content = content.replace(invoiceButtonStr, statementButtonStr);

fs.writeFileSync('src/App.tsx', content);
console.log("Patch 1 done");
