const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');
const { parse, compileScript, registerTS } = require('@vue/compiler-sfc');
const vue = require('vue');
const { renderToString } = require('@vue/server-renderer');
registerTS(() => ts);

const root = resolve(__dirname, '..');
const modalPath =
  'src/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue';
const tablePath = 'src/components/ProductionTask/TablePTByEntity.vue';
const helperPath =
  'src/components/ProductionTask/extensions/group-orders-summary-by-parent.ts';

/** Executes real component logic with API and navigation boundaries replaced. */
function load(file, mocks = {}, inlineTemplate = false) {
  const filename = resolve(root, file);
  let source = readFileSync(filename, 'utf8');
  if (file.endsWith('.vue')) {
    source = compileScript(parse(source, { filename }).descriptor, {
      id: 'parents-test',
      inlineTemplate
    }).content;
  }
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022
    }
  }).outputText;
  const exports = {};
  new Function('require', 'exports', code)(id => {
    if (id in mocks) return mocks[id];
    if (id === 'vue') return vue;
    if (id.endsWith('group-orders-summary-by-parent')) return load(helperPath);
    if (id.endsWith('use-pt-by-entity'))
      return load(
        'src/components/ProductionTask/extensions/use-pt-by-entity.ts'
      );
    if (id === '@pksep/zod-shared')
      return {
        IzdType: {
          detal: 'detal',
          cbed: 'cbed',
          material: 'material',
          product: 'product'
        }
      };
    if (id === '@/utils/enums')
      return {
        ProductTypeEnum: { cbed: 'Сборка', product: 'Изделие', detal: 'Деталь' }
      };
    if (id === '@/utils')
      return { isAbortError: () => false, showMessage() {} };
    if (id === '@pksep/reqi') return { isClientError: () => true };
    if (id === 'vue-router') return { useRouter: () => ({ resolve() {} }) };
    if (id.endsWith('date-to-locale'))
      return { getLocalDate: () => '-', getLocalDateAndTime: () => '-' };
    if (id.endsWith('.vue')) return { default: { render: () => null } };
    throw new Error(`Unexpected import ${id}`);
  }, exports);
  return exports;
}

const group = load(helperPath).groupOrdersSummaryByParent;
const row = (parentPTNumber, parentPTNeed, deficit, extra = {}) => ({
  parentPTNumber,
  parentPTNeed,
  deficit,
  ...extra
});
const rows = [
  row(756, 3, -3),
  row(831, 1, -1),
  row(null, null, -1, { stockOrderId: 9081, stockOrderNumber: '26-9081' })
];
const summary = (values = rows) => ({
  rows: values,
  totalOrderNeed: 4,
  totalDeficit: -5
});
const parent = (id, relativeId = id) => ({
  productionTaskId: id,
  relativeId,
  relativeType: 'cbed',
  relativeName: 'Parent',
  needsByProductionTask: 99,
  deficitByTask: -99,
  operationId: 12,
  productionEntityId: 25,
  productionEntityType: 'ass',
  calculateStartTime: '2026-09-08',
  startTime: null,
  dueData: null
});
const response = (parents = [parent(756), parent(831)]) => ({
  relativeEntity: {
    name: 'Гильза',
    designation: '115.01-02.01.02',
    quantity: 0,
    totalNeedsByRelatives: 99,
    totalDeficitByRelatives: -99
  },
  productionOperationPoses: parents
});

/** Prepares the actual modal setup; no duplicate implementation of init. */
function modal(
  type = 'detal',
  fetchSummary = async () => summary(),
  fetchParents = async () => response()
) {
  const calls = [];
  const api = () => ({ fetchGetRelativesProductionTask: fetchParents });
  const component = load(modalPath, {
    '@/api/cbed': { default: api },
    '@/api/detal': { default: api },
    '@/api/materials': { default: api },
    '@/api/production-task': {
      default: () => ({
        fetchOrdersSummaryByEntity: (...args) => {
          calls.push(args);
          return fetchSummary(...args);
        }
      })
    }
  }).default;
  const setup = component.setup(
    { type, id: 42, open: true },
    { expose() {}, emit() {} }
  );
  return { ...setup, calls };
}

test('split rows are grouped by parent, not by own production task; standalone stock orders stay separate', () => {
  const result = group([
    row(756, 2, -2, { productionTaskId: 830 }),
    row(756, 1, -1, { productionTaskId: 900 }),
    ...rows.slice(1)
  ]);
  assert.deepEqual(
    [...result.needByProductionTask],
    [
      [756, 3],
      [831, 1]
    ]
  );
  assert.deepEqual(
    [...result.deficitByProductionTask],
    [
      [756, -3],
      [831, -1]
    ]
  );
  assert.equal(group([]).deficitByProductionTask.size, 0);
});

for (const type of ['detal', 'cbed']) {
  test(`${type}: screenshot deficit is -5 with parent rows -3/-1 and standalone stock order -1`, async () => {
    const m = modal(type);
    await m.init();
    assert.deepEqual(m.calls, [[type, 42]]);
    assert.equal(m.state.deficitByPTParents, -5);
    assert.equal(m.state.demandByPTParents, 4);
    assert.deepEqual(
      [...m.summaryByParent.value.deficitByProductionTask],
      [
        [756, -3],
        [831, -1]
      ]
    );
    m.openOperationByPt(m.state.tasks[0]);
    assert.equal(m.state.selectedOperationId, 12);
    assert.equal(m.state.selectedProductionTaskId, 756);
  });
}

test('server zero deficit is authoritative even if the legacy calculation is negative', async () => {
  const m = modal('detal', async () => ({
    rows: [row(756, 3, 0)],
    totalOrderNeed: 3,
    totalDeficit: 0
  }));
  await m.init();
  assert.equal(m.state.deficitByPTParents, 0);
  assert.equal(m.summaryByParent.value.deficitByProductionTask.get(756), 0);
});

test('missing parent metadata and no parents do not change the summary total', async () => {
  const m = modal(
    'detal',
    async () => summary(),
    async () => response([])
  );
  await m.init();
  assert.equal(m.state.deficitByPTParents, -5);
});

test('materials keep their existing calculation without requesting an unsupported summary', async () => {
  const m = modal('material');
  await m.init();
  assert.equal(m.state.deficitByPTParents, -99);
  assert.equal(m.summaryByParent.value, null);
  assert.deepEqual(m.calls, []);
});

for (const result of [null, new Error('summary unavailable')]) {
  test(`failed summary (${result}) retains previous consistent data and allows retry`, async () => {
    let fail = false;
    const m = modal('detal', async () => {
      if (!fail) return summary();
      if (result instanceof Error) throw result;
      return result;
    });
    await m.init();
    fail = true;
    await m.init();
    assert.equal(m.state.isFetchError, true);
    assert.equal(m.state.deficitByPTParents, -5);
    assert.equal(m.state.loader, false);
    fail = false;
    await m.init();
    assert.equal(m.state.isFetchError, false);
  });
}

test('closing during loading invalidates the late response', async () => {
  let complete;
  const m = modal(
    'detal',
    () =>
      new Promise(resolve => {
        complete = resolve;
      })
  );
  const pending = m.init();
  await Promise.resolve();
  m.reset();
  complete(summary());
  await pending;
  assert.equal(m.state.ordersSummary, null);
  assert.equal(m.state.deficitByPTParents, 0);
  assert.equal(m.state.loader, false);
});

/** Renders real table markup, replacing only design system primitives. */
async function renderTable(summaryByParent) {
  const task = {
    id: 756,
    items: [
      { id: 1, demand: 2, deficit: -2 },
      { id: 2, demand: 1, deficit: -1 }
    ]
  };
  const app = vue.createSSRApp(load(tablePath, {}, true).default, {
    tasks: [task],
    summaryByParent
  });
  app.component('YTable', {
    render() {
      return vue.h('table', [
        vue.h('thead', this.$slots.head()),
        vue.h('tbody', this.$slots.body())
      ]);
    }
  });
  for (const [name, tag] of Object.entries({
    YHeadTableRow: 'tr',
    YTableRow: 'tr',
    YTableTh: 'th',
    YTableTd: 'td',
    YBadges: 'span'
  })) {
    app.component(name, {
      render() {
        return vue.h(tag, this.$slots.default?.());
      }
    });
  }
  app.directive('number-colored', { getSSRProps: () => ({}) });
  return renderToString(app);
}

test('several entities in one parent PT display one deficit cell spanning both rows', async () => {
  const html = await renderTable(group(rows));
  const cells = [
    ...html.matchAll(/<td[^>]*data-testid="[^"]*-Deficit"[^>]*>(.*?)<\/td>/gs)
  ];
  assert.equal(cells.length, 1);
  assert.match(cells[0][0], /rowspan="2"/);
  assert.equal(cells[0][1].trim(), '-3');
  const legacy = await renderTable(null);
  assert.equal([...legacy.matchAll(/data-testid="[^"]*-Deficit"/g)].length, 2);
  const covered = await renderTable(group([row(756, 3, 0)]));
  assert.equal(
    [...covered.matchAll(/table-pt-by-entity__row_not-deficit/g)].length,
    3
  );
});
