import fs from 'fs';
import ts from 'typescript';

const sourceText = fs.readFileSync('src/App.tsx', 'utf8');
const sourceFile = ts.createSourceFile(
  'App.tsx',
  sourceText,
  ts.ScriptTarget.Latest,
  true
);

function checkUnreachable(node) {
  let hasReturn = false;
  ts.forEachChild(node, child => {
    if (hasReturn) {
        const { line } = sourceFile.getLineAndCharacterOfPosition(child.getStart());
        console.log(`Unreachable node at line ${line + 1}: ${ts.SyntaxKind[child.kind]}`);
    }
    if (ts.isReturnStatement(child)) {
      hasReturn = true;
    }
  });
  ts.forEachChild(node, checkUnreachable);
}

checkUnreachable(sourceFile);
console.log("Check complete.");
