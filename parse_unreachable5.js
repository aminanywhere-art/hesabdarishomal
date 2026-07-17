import fs from 'fs';

const content = fs.readFileSync('src/App.tsx', 'utf8');
const lines = content.split('\n');

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // check for early returns in same line like "if (a) return; doSomething();"
    if (line.includes('return;') || line.includes('return ')) {
         const parts = line.split('return');
         if (parts.length > 1) {
             const afterReturn = parts[1].trim();
             // check if there's a semicolon and then more statements
             const match = afterReturn.match(/^[^;]+;\s*(.+)$/);
             if (match && match[1] && !match[1].startsWith('}') && !match[1].startsWith('//')) {
                 console.log(`Potential unreachable after return at ${i+1}: ${line.trim()}`);
             }
         }
    }
}
console.log("Regex line check complete.");
