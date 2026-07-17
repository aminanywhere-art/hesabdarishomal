import fs from 'fs';
import ts from 'typescript';

const sourceText = fs.readFileSync('src/App.tsx', 'utf8');
const sourceFile = ts.createSourceFile(
  'App.tsx',
  sourceText,
  ts.ScriptTarget.Latest,
  true
);

let hasUnreachable = false;
function visit(node) {
    if (ts.isReturnStatement(node)) {
        // Just print the line number of returns
        const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
        // console.log(`Return at line ${line + 1}`);
    }
    ts.forEachChild(node, visit);
}

visit(sourceFile);
console.log("AST Parsed.");
