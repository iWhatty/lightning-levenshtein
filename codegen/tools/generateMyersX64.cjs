const { readFileSync } = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { writeOrCheckGeneratedOutputs } = require('./generated-output.cjs');

const sourcePath = path.resolve(__dirname, '../../src/myers_x64_factory.js');
const source = ts.createSourceFile(sourcePath, readFileSync(sourcePath, 'utf8'), ts.ScriptTarget.Latest, true);
const [directive, factory] = source.statements;
if (source.parseDiagnostics.length || source.statements.length !== 2 ||
    !ts.isExpressionStatement(directive) || !ts.isStringLiteral(directive.expression) || directive.expression.text !== 'use strict' ||
    !ts.isFunctionDeclaration(factory) || factory.name?.text !== 'createMyersX64' || factory.asteriskToken ||
    factory.modifiers?.length !== 1 || factory.modifiers[0].kind !== ts.SyntaxKind.ExportKeyword ||
    factory.parameters.map((parameter) => parameter.getText(source)).join(',') !== 'peq0,peq1' || !factory.body) {
  throw new Error('Expected the standalone createMyersX64 factory with two PEQ parameters');
}

const setup = factory.body.statements.slice(0, -1);
const result = factory.body.statements.at(-1);
if (setup.some((statement) => !ts.isVariableStatement(statement)) || !result ||
    !ts.isReturnStatement(result) || !result.expression || !ts.isFunctionExpression(result.expression) ||
    result.expression.asteriskToken || result.expression.modifiers?.length) {
  throw new Error('Expected createMyersX64 to return its bound kernel');
}

const kernel = result.expression;
const standalone = ts.factory.createFunctionDeclaration(
  [ts.factory.createModifier(ts.SyntaxKind.ExportKeyword)],
  undefined, 'myers_x64', undefined, kernel.parameters, undefined, kernel.body,
);
const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
const emitted = [
  '// Generated from src/myers_x64_factory.js by codegen/tools/generateMyersX64.cjs.',
  '"use strict";',
  '',
  'const peq0 = new Uint32Array(65536);',
  'const peq1 = new Uint32Array(65536);',
  '',
  ...[...setup, standalone].map((node) => printer.printNode(ts.EmitHint.Unspecified, node, source)),
  '',
].join('\n');

writeOrCheckGeneratedOutputs({
  outputs: [{ file: path.resolve(__dirname, '../../src/v2/myers_x64.js'), generated: emitted }],
  label: 'Myers X64',
  refreshCommand: 'pnpm run codegen:myersx64',
  check: process.argv.includes('--check'),
});
