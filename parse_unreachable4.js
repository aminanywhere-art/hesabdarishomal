import fs from 'fs';

const content = fs.readFileSync('src/App.tsx', 'utf8');
const lines = content.split('\n');

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('return') && !line.includes('return (') && !line.includes('=> return') && !line.includes('=> { return')) {
        // Let's print out lines that have a return, and the next line to see if there's anything after.
        let isBlockReturn = false;
        // simplistic check: if it's the only thing on the line, let's see the next line.
        if (line.trim().startsWith('return')) {
             if (i + 1 < lines.length) {
                 const nextLine = lines[i+1].trim();
                 if (nextLine && nextLine !== '}' && nextLine !== ')' && nextLine !== ']' && nextLine !== '</>' && !nextLine.startsWith('</') && !nextLine.startsWith('//')) {
                     // console.log(`Return at ${i+1}: ${line.trim()} -> Next: ${nextLine}`);
                 }
             }
        }
    }
}
console.log("Regex check complete.");
