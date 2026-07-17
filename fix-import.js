import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// Fix the import error
content = content.replace("import { Info, getDB, addLedger", "import { getDB, addLedger");
content = content.replace("import { LayoutDashboard,", "import { Info, LayoutDashboard,");

fs.writeFileSync('src/App.tsx', content);
