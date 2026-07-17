const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');
content = content.replace(
    'onClick={() => window.print()} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-indigo-700 shadow-lg flex items-center gap-2"',
    'onClick={(e) => { e.preventDefault(); setTimeout(() => window.print(), 100); }} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-indigo-700 shadow-lg flex items-center gap-2"'
);
fs.writeFileSync('src/App.tsx', content);
