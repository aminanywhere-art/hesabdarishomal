import fs from 'fs';
import ts from 'typescript';

const sourceText = fs.readFileSync('src/App.tsx', 'utf8');
const sourceFile = ts.createSourceFile(
  'App.tsx',
  sourceText,
  ts.ScriptTarget.Latest,
  true
);

function checkBlocks(node) {
  if (ts.isBlock(node)) {
    let hasReturn = false;
    for (const statement of node.statements) {
      if (hasReturn) {
          const { line } = sourceFile.getLineAndCharacterOfPosition(statement.getStart());
          console.log(`Unreachable statement at line ${line + 1}: ${ts.SyntaxKind[statement.kind]}`);
      }
      if (ts.isReturnStatement(statement) || ts.isBreakStatement(statement) || ts.isContinueStatement(statement)) {
          hasReturn = true;
      }
    }
  }
  ts.forEachChild(node, checkBlocks);
}

checkBlocks(sourceFile);
console.log("Block check complete.");
