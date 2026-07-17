const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/setStatementStartDate\(date \? date\.format\(\) : ""\);/g, 'setStatementStartDate(date ? date.toDate().toISOString() : "");');
content = content.replace(/setStatementEndDate\(date \? date\.format\(\) : ""\);/g, 'setStatementEndDate(date ? date.toDate().toISOString() : "");');

// Also update the value binding
content = content.replace(/value={statementStartDate}/g, 'value={statementStartDate ? new Date(statementStartDate) : null}');
content = content.replace(/value={statementEndDate}/g, 'value={statementEndDate ? new Date(statementEndDate) : null}');

fs.writeFileSync('src/App.tsx', content);
