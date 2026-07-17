const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Fix print button 1 (Statement)
content = content.replace(
    'onClick={(e) => { e.preventDefault(); setTimeout(() => { try { window.print(); } catch(err) { alert("لطفاً برنامه را در یک تب جدید باز کنید."); } }, 100); }}',
    'onClick={() => { try { window.print(); } catch(err) { alert("لطفاً برنامه را در یک تب جدید باز کنید."); } }}'
);

// Fix print button 2 (Invoice)
content = content.replace(
    'onClick={(e) => { e.preventDefault(); setTimeout(() => window.print(), 100); }}',
    'onClick={() => { try { window.print(); } catch(err) { alert("لطفاً برنامه را در یک تب جدید باز کنید."); } }}'
);

fs.writeFileSync('src/App.tsx', content);
