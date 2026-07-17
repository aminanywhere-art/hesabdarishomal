const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// There's one more fix! If txFilterStartDate and statementStartDate are empty strings, `new Date("")` is Invalid Date!
content = content.replace(/value={statementStartDate \? new Date\(statementStartDate\) : null}/g, "value={statementStartDate ? new Date(statementStartDate) : null}");

fs.writeFileSync('src/App.tsx', content);
