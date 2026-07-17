const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace standard display of row.date with Jalali string
const targetRowDisplay = '<td className="p-4 text-slate-700" dir="ltr">{row.date}</td>';
content = content.replace(targetRowDisplay, '<td className="p-4 text-slate-700" dir="ltr">{new Date(row.date).toLocaleDateString("fa-IR")}</td>');

fs.writeFileSync('src/App.tsx', content);
