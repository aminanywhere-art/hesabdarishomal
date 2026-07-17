const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// I will just replace the exact problematic structure using a custom logic.

const tableDivStart = '<div className="overflow-x-auto rounded-xl border border-slate-200">';
const footerDiv = '<div className="hidden print:flex print:justify-between print:mt-12 print:text-sm print:font-bold">';
const endOfFooterDiv = '                  </div>\n                ) : (';

// Check where these are
const idx1 = content.lastIndexOf('{statementAccountId ? (');
const idx2 = content.indexOf(tableDivStart, idx1);
const idx3 = content.indexOf(footerDiv, idx2);
const idx4 = content.indexOf('</div>', idx3 + footerDiv.length); 
// wait, footerDiv contains nested divs. The end of footer is right before `) : (`.

let newContent = content.slice(0, idx1) + '{statementAccountId ? (\n                  <>\n' + content.slice(idx1 + 24, idx3) + content.slice(idx3);
// now find `) : (` after idx3
const idx5 = newContent.indexOf(') : (', idx3);
const beforeIdx5 = newContent.lastIndexOf('</div>', idx5);
newContent = newContent.slice(0, beforeIdx5 + 6) + '\n                  </>\n                ' + newContent.slice(idx5);

fs.writeFileSync('src/App.tsx', newContent);
