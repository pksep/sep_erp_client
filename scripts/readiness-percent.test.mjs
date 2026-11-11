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

test('waybill level uses collected quantity and total warehouse demand independently of own quantity and child stock', () => {
  const state = reactive({
    myCount: 10,
    ass: { collected: 0 },
    allKolvoLeftToDo: 24,
    cbed: [],
    detal: [{ id: 1, kolForIzd: 1, quantity: 15, in_kit: 5 }],
    material: [],
    materialPok: []
  });
  const calculation = modalCalculations(state);

  assert.equal(calculation.getPrecentComplect(), 0);
  assert.equal(calculation.getDetalReadiness(state.detal[0]), 100);
  state.ass.collected = 12;
  assert.equal(calculation.getPrecentComplect(), 50);
  state.detal[0].quantity = 14;
  assert.equal(calculation.getDetalReadiness(state.detal[0]), 90);
  state.myCount = 20;
  assert.equal(calculation.getDetalReadiness(state.detal[0]), 45);
  assert.equal(calculation.getPrecentComplect(), 50);
  state.myCount = 0;
  assert.equal(calculation.getDetalReadiness(state.detal[0]), 0);
  assert.equal(calculation.getPrecentComplect(), 50);
});

test('waybill level rounds to integers, caps completion and handles absent demand or assembly', () => {
  const state = reactive({ ass: { collected: 1 }, allKolvoLeftToDo: 3 });
  const calculation = modalCalculations(state);

  assert.equal(calculation.getPrecentComplect(), 33);
  state.ass.collected = 2;
  assert.equal(calculation.getPrecentComplect(), 67);
  state.ass.collected = 3;
  assert.equal(calculation.getPrecentComplect(), 100);
  state.ass.collected = 4;
  assert.equal(calculation.getPrecentComplect(), 100);
  state.ass.collected = -1;
  assert.equal(calculation.getPrecentComplect(), 0);
  state.allKolvoLeftToDo = 0;
  assert.equal(calculation.getPrecentComplect(), 0);
  state.allKolvoLeftToDo = 24;
  state.ass = null;
  assert.equal(calculation.getPrecentComplect(), 0);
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

test('waybill caches completion level and invalidates it only on collected quantity or total demand changes', () => {
  const state = reactive({
    ass: { collected: 0 },
    allKolvoLeftToDo: 24,
    myCount: 10,
    material: [],
    materialPok: [],
    detal: []
  });
  let calls = 0;
  const calculation = modalCalculations(state, needs => {
    calls += 1;
    return shared.calculateComplectationReadiness(needs);
  });

  assert.equal(calculation.complectationReadiness.value, 0);
  assert.equal(calculation.complectationReadiness.value, 0);
  state.myCount = 20;
  state.detal.push({ id: 1, quantity: 100 });
  assert.equal(calculation.complectationReadiness.value, 0);
  assert.equal(calls, 1);
  state.ass.collected = 12;
  assert.equal(calculation.complectationReadiness.value, 50);
  state.allKolvoLeftToDo = 48;
  assert.equal(calculation.complectationReadiness.value, 25);
  state.ass = { collected: 24 };
  assert.equal(calculation.complectationReadiness.value, 50);
  assert.equal(calls, 4);
});
