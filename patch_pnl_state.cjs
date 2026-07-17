const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  '"dashboard" | "accounts" | "transactions" | "inventory" | "invoices" | "statement"',
  '"dashboard" | "accounts" | "transactions" | "inventory" | "invoices" | "statement" | "pnl"'
);

const stateBlock = `  const [pnlStartDate, setPnlStartDate] = useState("");
  const [pnlEndDate, setPnlEndDate] = useState("");
  const [appliedPnlFilters, setAppliedPnlFilters] = useState({ startDate: "", endDate: "" });

  useEffect(() => {
    if (pnlStartDate && pnlEndDate) {
      const normalizeDate = (dateStr: string) => {
        if (!dateStr) return 0;
        const englishNum = dateStr.replace(/[۰-۹]/g, (d: string) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
        return parseInt(englishNum.replace(/\\//g, ''), 10);
      };

      const start = normalizeDate(pnlStartDate);
      const end = normalizeDate(pnlEndDate);

      if (start > 0 && end > 0 && end < start) {
        alert('خطای منطقی: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
        setPnlEndDate(''); 
      }
    }
  }, [pnlStartDate, pnlEndDate]);
`;

content = content.replace(
  '  const [statementEndDate, setStatementEndDate] = useState("");',
  '  const [statementEndDate, setStatementEndDate] = useState("");\n' + stateBlock
);

fs.writeFileSync('src/App.tsx', content);
