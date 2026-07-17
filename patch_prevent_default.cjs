const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const target = `  const handleProfileClick = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    const now = Date.now();`;

const replacement = `  const handleProfileClick = (e: any) => {
    e.stopPropagation();
    const now = Date.now();`;

content = content.replace(target, replacement);

fs.writeFileSync('src/App.tsx', content);
