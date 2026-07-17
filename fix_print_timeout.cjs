const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');
content = content.replace(
    'onClick={(e) => { e.preventDefault(); window.print(); }}',
    'onClick={(e) => { e.preventDefault(); setTimeout(() => { try { window.print(); } catch(err) { alert("لطفاً برنامه را در یک تب جدید باز کنید."); } }, 100); }}'
);
fs.writeFileSync('src/App.tsx', content);
