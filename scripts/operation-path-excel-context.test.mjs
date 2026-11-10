import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const shared = require('@pksep/zod-shared');
const source = readFileSync(
  new URL(
    '../src/extensions/excel-export/use-operation-path-excel-export.ts',
    import.meta.url
  ),
  'utf8'
);
const ast = ts.createSourceFile(
  'export.ts',
  source,
  ts.ScriptTarget.Latest,
  true
);
const declaration = ast.statements.find(
  statement =>
    ts.isVariableStatement(statement) &&
    statement.declarationList.declarations.some(
      item => item.name.getText(ast) === 'useOperationPathExcelExport'
    )
);
const { outputText } = ts.transpileModule(declaration.getText(ast), {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.CommonJS
  }
});

for (const sourceType of Object.values(
  shared.OperationPathExcelExportSourceType
)) {
  test(`Excel ${sourceType}: reads the current task at click time and preserves it through the public schema`, async () => {
    const requests = [];
    const useOperationPathExcelExport = new Function(
      'ExcelExportReportType',
      'useExcelExport',
      `${outputText}\nreturn useOperationPathExcelExport;`
    )(shared.ExcelExportReportType, () => ({
      startExcelExport: async request => {
        requests.push(shared.CreateExcelExportRequestSchema.parse(request));
        return true;
      }
    }));
    let id = 10;
    let productionTaskId = 967;
    const state = useOperationPathExcelExport(
      sourceType,
      () => id,
      () => productionTaskId
    );

    assert.equal(await state.exportOperationPathToExcel(), true);
    assert.equal(requests[0].filters.productionTaskId, 967);
    productionTaskId = 968;
    await state.exportOperationPathToExcel();
    assert.equal(requests[1].filters.productionTaskId, 968);
    productionTaskId = null;
    await state.exportOperationPathToExcel();
    assert.equal(requests[2].filters.productionTaskId, undefined);
    id = null;
    assert.equal(await state.exportOperationPathToExcel(), false);
    assert.equal(requests.length, 3);

    const legacy = useOperationPathExcelExport(sourceType, () => 10);
    await legacy.exportOperationPathToExcel();
    assert.equal(requests[3].filters.productionTaskId, undefined);
  });
}
