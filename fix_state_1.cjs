const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  'const [statementEndDate, setStatementEndDate] = useState("");',
  `const [statementEndDate, setStatementEndDate] = useState("");
  const [appliedStatementFilters, setAppliedStatementFilters] = useState({ accountId: "", startDate: "", endDate: "" });`
);

content = content.replace(
  'const currentStatementData = generateAccountStatement(statementAccountId, statementStartDate, statementEndDate);',
  'const currentStatementData = generateAccountStatement(appliedStatementFilters.accountId, appliedStatementFilters.startDate, appliedStatementFilters.endDate);'
);

fs.writeFileSync('src/App.tsx', content);
