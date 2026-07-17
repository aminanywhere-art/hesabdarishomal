import fs from 'fs';
import ts from 'typescript';

const sourceText = fs.readFileSync('dist/assets/index-D-Nx2ntV.js', 'utf8');
const sourceFile = ts.createSourceFile(
  'index.js',
  sourceText,
  ts.ScriptTarget.Latest,
  true
);

function visit(node) {
  if (ts.isBlock(node)) {
    let hasReturn = false;
    for (const statement of node.statements) {
      if (hasReturn) {
          console.log(`\n--- UNREACHABLE STATEMENT: ---`);
          console.log(statement.getText().substring(0, 500));
          console.log(`------------------------------`);
      }
      if (ts.isReturnStatement(statement) || ts.isBreakStatement(statement) || ts.isContinueStatement(statement)) {
          hasReturn = true;
      }
    }
  }
  ts.forEachChild(node, visit);
}
visit(sourceFile);
