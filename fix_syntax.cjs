const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  /<Trash2 className="w-4 h-4" \/>\s*<\/button>\s*<\/div>\s*<\/summary>/,
  '<Trash2 className="w-4 h-4" />\n                           </button>\n                             </>\n                           )}\n                        </div>\n                      </summary>'
);

fs.writeFileSync('src/App.tsx', content);
