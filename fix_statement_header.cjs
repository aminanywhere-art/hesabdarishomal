const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Fix the header where it displays the date
content = content.replace(
    /<span>از تاریخ: \{statementStartDate \? new Date\(statementStartDate\)\.toLocaleDateString\("fa-IR"\) : 'ابتدا'\} <\/span>/g,
    '<span>از تاریخ: {statementStartDate || "ابتدا"} </span>'
);

content = content.replace(
    /<span>--- تا تاریخ: \{statementEndDate \? new Date\(statementEndDate\)\.toLocaleDateString\("fa-IR"\) : 'انتها'\}<\/span>/g,
    '<span>--- تا تاریخ: {statementEndDate || "انتها"}</span>'
);

fs.writeFileSync('src/App.tsx', content);
