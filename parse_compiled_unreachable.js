import fs from 'fs';
import ts from 'typescript';

const sourceText = fs.readFileSync('dist/assets/index-D-Nx2ntV.js', 'utf8');
const sourceFile = ts.createSourceFile(
  'index-D-Nx2ntV.js',
  sourceText,
  ts.ScriptTarget.Latest,
  true
);

function checkBlocks(node) {
  if (ts.isBlock(node)) {
    let hasReturn = false;
    for (const statement of node.statements) {
      if (hasReturn) {
          const { line, character } = sourceFile.getLineAndCharacterOfPosition(statement.getStart());
          console.log(`Unreachable statement at line ${line + 1}, col ${character + 1}: ${ts.SyntaxKind[statement.kind]}`);
      }
      if (ts.isReturnStatement(statement) || ts.isBreakStatement(statement) || ts.isContinueStatement(statement)) {
          hasReturn = true;
      }
    }
  }
  ts.forEachChild(node, checkBlocks);
}

checkBlocks(sourceFile);
console.log("Compiled block check complete.");
