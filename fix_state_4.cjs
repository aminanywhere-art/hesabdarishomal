const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Insert the observer inside the component
const observerCode = `  useEffect(() => {
    if (statementStartDate && statementEndDate) {
      const normalizeDate = (dateStr: string) => {
        if (!dateStr) return 0;
        const englishNum = dateStr.replace(/[۰-۹]/g, (d: string) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
        return parseInt(englishNum.replace(/\\//g, ''), 10);
      };

      const start = normalizeDate(statementStartDate);
      const end = normalizeDate(statementEndDate);

      if (start > 0 && end > 0 && end < start) {
        alert('خطای منطقی: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
        setStatementEndDate(''); 
      }
    }
  }, [statementStartDate, statementEndDate]);

`;

// Find where to insert it, maybe right before the return statement of App or right after the state declarations
// Actually, it's easier to put it after we declare statementEndDate.

content = content.replace(
  'const [appliedStatementFilters, setAppliedStatementFilters] = useState({ accountId: "", startDate: "", endDate: "" });',
  'const [appliedStatementFilters, setAppliedStatementFilters] = useState({ accountId: "", startDate: "", endDate: "" });\n' + observerCode
);

fs.writeFileSync('src/App.tsx', content);
