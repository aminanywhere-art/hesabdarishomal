import fs from 'fs';
const content = fs.readFileSync('src/App.tsx', 'utf8');

let parenCount = 0;
let braceCount = 0;

for (let i = 0; i < content.length; i++) {
    if (content[i] === '(') parenCount++;
    if (content[i] === ')') parenCount--;
    if (content[i] === '{') braceCount++;
    if (content[i] === '}') braceCount--;
}
console.log("Paren:", parenCount);
console.log("Brace:", braceCount);
