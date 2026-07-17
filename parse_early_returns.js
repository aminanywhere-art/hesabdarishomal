import fs from 'fs';
import ts from 'typescript';

const sourceText = fs.readFileSync('src/App.tsx', 'utf8');
const sourceFile = ts.createSourceFile(
  'App.tsx',
  sourceText,
  ts.ScriptTarget.Latest,
  true
);

// Search for any IfStatement that directly contains a return statement and exists at the top level of the App component.

function getAppBody(node) {
    if (ts.isFunctionDeclaration(node) && node.name && node.name.text === 'App') {
        return node.body;
    }
    return ts.forEachChild(node, getAppBody);
}

const appBody = getAppBody(sourceFile);
if (appBody) {
    let statements = appBody.statements;
    for (let i = 0; i < statements.length; i++) {
        let stmt = statements[i];
        if (ts.isIfStatement(stmt)) {
            let isEarlyReturn = false;
            if (ts.isReturnStatement(stmt.thenStatement)) {
                isEarlyReturn = true;
            } else if (ts.isBlock(stmt.thenStatement)) {
                for (let inner of stmt.thenStatement.statements) {
                     if (ts.isReturnStatement(inner)) {
                          isEarlyReturn = true;
                          break;
                     }
                }
            }
            if (isEarlyReturn) {
                const { line } = sourceFile.getLineAndCharacterOfPosition(stmt.getStart());
                console.log(`Early return at line ${line + 1}`);
            }
        }
    }
}
