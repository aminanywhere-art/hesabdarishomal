const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// The exact string they want for the statement print button
content = content.replace(
    'onClick={() => { try { window.print(); } catch(err) { alert("لطفاً برنامه را در یک تب جدید باز کنید."); } }}',
    'onClick={() => window.print()}'
);
content = content.replace(
    'onClick={() => { try { window.print(); } catch(err) { alert("لطفاً برنامه را در یک تب جدید باز کنید."); } }}',
    'onClick={() => window.print()}'
);

fs.writeFileSync('src/App.tsx', content);
