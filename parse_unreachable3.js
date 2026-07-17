import fs from 'fs';
import ts from 'typescript';

const sourceText = fs.readFileSync('src/App.tsx', 'utf8');
const sourceFile = ts.createSourceFile(
  'App.tsx',
  sourceText,
  ts.ScriptTarget.Latest,
  true
);

function checkAllBlocks(node) {
  if (ts.isBlock(node) || ts.isCaseClause(node) || ts.isDefaultClause(node)) {
    let hasReturn = false;
    for (const statement of node.statements) {
      if (hasReturn) {
          const { line, character } = sourceFile.getLineAndCharacterOfPosition(statement.getStart());
          console.log(`Unreachable statement at line ${line + 1}: ${ts.SyntaxKind[statement.kind]}`);
      }
      if (ts.isReturnStatement(statement) || ts.isBreakStatement(statement) || ts.isContinueStatement(statement) || ts.isThrowStatement(statement)) {
          hasReturn = true;
      }
    }
  }
  ts.forEachChild(node, checkAllBlocks);
}

checkAllBlocks(sourceFile);
console.log("TS Block check complete.");
