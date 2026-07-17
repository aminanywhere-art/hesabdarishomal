const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace DatePicker with CustomDatePicker in the statement view section
const targetStr = `
                    <DatePicker
                      value={statementStartDate}
`;

content = content.replace(/<DatePicker\n\s+value={statementStartDate}/g, `<CustomDatePicker
                      value={statementStartDate}`);
                      
content = content.replace(/<DatePicker\n\s+value={statementEndDate}/g, `<CustomDatePicker
                      value={statementEndDate}`);

fs.writeFileSync('src/App.tsx', content);
