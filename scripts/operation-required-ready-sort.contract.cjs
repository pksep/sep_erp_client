const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');
const { parse } = require('@vue/compiler-sfc');
const { computed } = require('vue');

/** Запускает реальные функции сортировки SFC с заданными строками и заголовками. */
function sortRows(items, sortDescRequiredTime, sortDescOrdered, sortFieldsOrder) {
  const filename = resolve(__dirname, '../src/components/ProductionTask/OperationByPTTable.vue');
  const script = parse(readFileSync(filename, 'utf8')).descriptor.scriptSetup.content;
  const source = ts.createSourceFile(filename, script, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const names = new Set(['sortedItems', 'getSortDirection', 'compareItemsByActiveSortFields', 'getItemSortValue', 'compareNullableValues']);
  const statements = source.statements.filter(statement =>
    ts.isVariableStatement(statement) && statement.declarationList.declarations.some(declaration => names.has(declaration.name.getText(source)))
  );
  assert.equal(statements.length, names.size);
  const code = ts.transpileModule(statements.map(statement => statement.getText(source)).join('\n'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  }).outputText;
  return new Function('computed', 'props', 'state', `${code}\nreturn sortedItems.value;`)(
    computed,
    { items },
    { sortDescRequiredTime, sortDescOrdered, sortFieldsOrder }
  );
}

const rows = [
  { id: 1, globalOrderIndex: 2, orderedByPt: 10, operations: [{ requiredTime: '2026-09-02' }] },
  { id: 2, globalOrderIndex: 1, orderedByPt: 5, operations: [{ requiredTime: '2026-09-02' }] },
  { id: 3, globalOrderIndex: 3, orderedByPt: 20, operations: [{ requiredTime: '2026-09-01' }] }
];

for (const descending of [false, true]) {
  test(`равные даты учитывают глобальный индекс перед количеством: descending=${descending}`, () => {
    const sorted = sortRows(rows, descending, true, ['requiredTime', 'orderedByPt']);
    assert.deepEqual(sorted.map(row => row.id), descending ? [2, 1, 3] : [3, 2, 1]);
    assert.deepEqual(rows.map(row => row.id), [1, 2, 3]);
    assert.equal(sorted.find(row => row.id === 1).operations, rows[0].operations);
  });
}

test('приоритет количества и выключенная дата сохраняются', () => {
  assert.deepEqual(sortRows(rows, false, true, ['orderedByPt', 'requiredTime']).map(row => row.id), [3, 1, 2]);
  assert.deepEqual(sortRows(rows, undefined, true, ['requiredTime', 'orderedByPt']).map(row => row.id), [3, 1, 2]);
  assert.equal(sortRows(rows, undefined, undefined, []), rows);
});

test('одинаковый или отсутствующий индекс сохраняет следующий критерий', () => {
  const legacyRows = rows.map(({ globalOrderIndex, ...row }) => row);
  assert.deepEqual(sortRows(legacyRows, false, true, ['requiredTime', 'orderedByPt']).map(row => row.id), [3, 1, 2]);
  const sameTaskRows = rows.map(row => ({ ...row, globalOrderIndex: 1 }));
  assert.deepEqual(sortRows(sameTaskRows, false, true, ['requiredTime', 'orderedByPt']).map(row => row.id), [3, 1, 2]);
});
