const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// The replacement was:
// '                    </table>\n' + printFooter + '\n                ) : ('
// We need to add `</>` after the print footer.

content = content.replace(
    '{statementAccountId ? (\n                  <div className="overflow-x-auto rounded-xl border border-slate-200">',
    '{statementAccountId ? (\n                  <>\n                  <div className="overflow-x-auto rounded-xl border border-slate-200">'
);

content = content.replace(
    '                      <p className="mb-8">مهر و امضای گیرنده / مشتری</p>\n                      <p>_________________</p>\n                    </div>\n                  </div>\n                ) : (',
    '                      <p className="mb-8">مهر و امضای گیرنده / مشتری</p>\n                      <p>_________________</p>\n                    </div>\n                  </div>\n                  </>\n                ) : ('
);

fs.writeFileSync('src/App.tsx', content);
