import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { parse } from '@vue/compiler-sfc';
import { computed, reactive } from 'vue';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const shared = require('@pksep/zod-shared');

/** Executes the real modal calculations with reactive state and shared material conversion. */
function modalCalculations(
  state,
  calculate = shared.calculateComplectationReadiness
) {
  const file = new URL(
    '../src/components/Sclad/Complect/ModalAddWaybill.vue',
    import.meta.url
  );
  const script = parse(readFileSync(file, 'utf8')).descriptor.scriptSetup
    .content;
  const ast = ts.createSourceFile(
    'modal.ts',
    script,
    ts.ScriptTarget.Latest,
    true
  );
  const names = [
    'materialRows',
    'getPrecentComplect',
    'getCbedReadiness',
    'getDetalReadiness',
    'complectationReadiness'
  ];
  const declarations = ast.statements.filter(
    statement =>
      ts.isVariableStatement(statement) &&
      statement.declarationList.declarations.some(declaration =>
        names.includes(declaration.name.getText(ast))
      )
  );
  const body = declarations.map(statement => statement.getText(ast)).join('\n');
  const material = shared.createComplectationMaterialCalculations(() => ({
    count: state.myCount,
    rows: state.materialPok.concat(state.material)
  }));
  const dependencies = {
    state,
    computed,
    moreMinusNum: shared.moreMinusNum,
    calculateComplectationReadiness: calculate,
    ...material
  };
  const executable = ts.transpile(`${body}\nreturn { ${names.join(', ')} };`, {
    target: ts.ScriptTarget.ES2022
  });

  return new Function(...Object.keys(dependencies), executable)(
    ...Object.values(dependencies)
  );
}

test('modal uses own quantity for overall and child readiness, excluding reserved stock', () => {
  const state = reactive({
    myCount: 10,
    cbed: [],
    detal: Array.from({ length: 10 }, (_, id) => ({
      id,
      kolForIzd: 1,
      quantity: id === 0 ? 15 : 0,
      in_kit: id === 0 ? 5 : 0
    })),
    material: [],
    materialPok: []
  });
  const calculation = modalCalculations(state);

  assert.equal(calculation.getPrecentComplect(), 10);
  assert.equal(calculation.getDetalReadiness(state.detal[0]), 100);
  state.detal[0].quantity = 14;
  assert.equal(calculation.getDetalReadiness(state.detal[0]), 90);
  assert.equal(calculation.getPrecentComplect(), 9);
  state.myCount = 20;
  assert.equal(calculation.getDetalReadiness(state.detal[0]), 45);
  state.myCount = 0;
  assert.equal(calculation.getPrecentComplect(), 0);
});

test('modal averages eight child percentages despite unequal quantities per parent', () => {
  const state = reactive({
    myCount: 3,
    cbed: [],
    detal: [1, 1, 8, 1, 1, 4, 2].map((kolForIzd, id) => ({
      id,
      kolForIzd,
      quantity: id === 2 ? 444 : 0,
      in_kit: id === 2 ? 24 : 0
    })),
    material: [{ id: 100, kolForIzd: 1, quantity: 0, in_kit: 0, measureId: 1 }],
    materialPok: []
  });

  const calculation = modalCalculations(state);
  assert.equal(calculation.getPrecentComplect(), 13);
  state.detal[2].quantity = 36;
  assert.equal(calculation.getPrecentComplect(), 6);
});

test('one material stock cannot cover both purchased and material specification rows twice', () => {
  const item = { id: 1, kolForIzd: 1, quantity: 10, in_kit: 0, measureId: 1 };
  const state = reactive({
    myCount: 10,
    cbed: [],
    detal: [],
    material: [{ ...item }],
    materialPok: [{ ...item }]
  });

  assert.equal(modalCalculations(state).getPrecentComplect(), 50);
});

test('production task modal uses last operation marks rather than warehouse receipts', () => {
  const path = new URL(
    '../src/components/Production/extensions/use-table-production-task-modal.ts',
    import.meta.url
  );
  const source = readFileSync(path, 'utf8');
  const ast = ts.createSourceFile(
    'positions.ts',
    source,
    ts.ScriptTarget.Latest,
    true
  );
  const body = ast.statements
    .filter(
      statement =>
        !ts.isImportDeclaration(statement) && !ts.isExportAssignment(statement)
    )
    .map(statement => statement.getText(ast))
    .join('\n');
  const dependencies = {
    ...shared,
    getLocalDate: () => '-',
    getTimeFromMinute: () => '-',
    getTimeToProductionMyQuantity: () => 0
  };
  const entries = Object.entries(dependencies).filter(
    ([name]) => name !== 'default'
  );
  const executable = ts.transpile(
    `${body}\nreturn useTableProductionTaskModal();`,
    { target: ts.ScriptTarget.ES2022 }
  );
  const calculation = new Function(
    ...entries.map(([name]) => name),
    executable
  )(...entries.map(([, value]) => value));
  const operations = [
    {
      idx: 2,
      marks: [{ kol: 9, quantity_shipped: 0, brak: false, ban: false }]
    },
    {
      idx: 1,
      marks: [{ kol: 10, quantity_shipped: 0, brak: false, ban: false }]
    }
  ];
  const item = {
    id: 1,
    kolvo_shipments: 10,
    kolvo_create: 0,
    cbed: { id: 1, name: 'Сборка', techProcesses: { operations } }
  };

  assert.equal(
    calculation.getTableItem(item, shared.StockOrderType.ass).readness,
    90
  );
});

test('modal caches aggregate readiness and invalidates it on stock, quantity and child changes', () => {
  const state = reactive({
    myCount: 10,
    cbed: [],
    material: [],
    materialPok: [],
    loading: false,
    detal: [{ id: 1, kolForIzd: 1, quantity: 5, in_kit: 0 }]
  });
  let calls = 0;
  const calculation = modalCalculations(state, needs => {
    calls += 1;
    return shared.calculateComplectationReadiness(needs);
  });

  assert.equal(calculation.complectationReadiness.value, 50);
  assert.equal(calculation.complectationReadiness.value, 50);
  state.loading = true;
  assert.equal(calculation.complectationReadiness.value, 50);
  assert.equal(calls, 1);
  state.detal[0].quantity = 9;
  assert.equal(calculation.complectationReadiness.value, 90);
  state.myCount = 20;
  assert.equal(calculation.complectationReadiness.value, 45);
  state.detal.push({ id: 2, kolForIzd: 1, quantity: 0, in_kit: 0 });
  assert.equal(calculation.complectationReadiness.value, 23);
  state.materialPok.push({
    id: 3,
    kolForIzd: 1,
    quantity: 20,
    in_kit: 0,
    measureId: 1
  });
  assert.equal(calculation.complectationReadiness.value, 48);
  state.materialPok[0].in_kit = 20;
  assert.equal(calculation.complectationReadiness.value, 15);
  assert.equal(calls, 6);
});
