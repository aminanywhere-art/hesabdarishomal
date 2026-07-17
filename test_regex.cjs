const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');
const match = content.match(/alert/);
console.log(match);
