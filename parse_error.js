import fs from 'fs';
import ts from 'typescript';

const sourceText = fs.readFileSync('src/App.tsx', 'utf8');
const sourceFile = ts.createSourceFile(
  'App.tsx',
  sourceText,
  ts.ScriptTarget.Latest,
  true
);

// We need to find if there is an early return inside the main App component, rather than in a nested callback or hook
// The React warning about "unreachable code after return statement" sometimes means we wrote a return statement directly inside the component body, preventing the final return from running.

function checkComponentBodyReturns(node) {
    if (ts.isFunctionDeclaration(node) && node.name && node.name.text === 'App') {
        let insideApp = true;
        
        let statements = node.body.statements;
        for (let i = 0; i < statements.length; i++) {
            let stmt = statements[i];
            if (ts.isReturnStatement(stmt)) {
                 const { line } = sourceFile.getLineAndCharacterOfPosition(stmt.getStart());
                 console.log(`Top-level Return in App at line ${line + 1}`);
                 if (i < statements.length - 1) {
                     console.log(`UNREACHABLE CODE DETECTED AFTER line ${line + 1}`);
                 }
            }
        }
    }
    ts.forEachChild(node, checkComponentBodyReturns);
}

checkComponentBodyReturns(sourceFile);
console.log("Check top level returns done");
