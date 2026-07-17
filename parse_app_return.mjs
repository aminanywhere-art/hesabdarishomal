import fs from 'fs';
import ts from 'typescript';

const sourceText = fs.readFileSync('src/App.tsx', 'utf8');
const sourceFile = ts.createSourceFile(
  'App.tsx',
  sourceText,
  ts.ScriptTarget.Latest,
  true
);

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
        if (ts.isReturnStatement(stmt)) {
             const { line } = sourceFile.getLineAndCharacterOfPosition(stmt.getStart());
             console.log(`Top-level return at line ${line + 1}`);
             if (i < statements.length - 1) {
                  console.log(`There are ${statements.length - i - 1} statements AFTER this return!`);
             }
        }
    }
}
