import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { JSDOM } from 'jsdom';
import {
  compileScript,
  compileTemplate,
  parse,
  registerTS
} from '@vue/compiler-sfc';
import { computed, nextTick, ref, watch } from 'vue';
import { baseParse } from '@vue/compiler-dom';
import {
  getVisibleExcelColumnDefinitions,
  isImage,
  ProductionTaskEquipmentExcelExportColumnDefinitions,
  tablesEnumConfig,
  WarehouseShipmentExcelExportColumnDefinitions
} from '@pksep/zod-shared';

registerTS(() => ts);

/** Читает настоящий исходный файл относительно корня проекта. @returns {string} */
function sourceOf(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
}

/**
 * Исполняет настоящий TS-модуль в изолированной разметке без браузера и сети.
 * @returns {Record<string, unknown>}
 */
function loadModule(path, window, dependencies = {}, globals = {}) {
  const { outputText } = ts.transpileModule(sourceOf(path), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS
    }
  });
  const exports = {};

  runInNewContext(outputText, {
    exports,
    window,
    document: window.document,
    HTMLElement: window.HTMLElement,
    HTMLTableElement: window.HTMLTableElement,
    HTMLTableCellElement: window.HTMLTableCellElement,
    HTMLTableColElement: window.HTMLTableColElement,
    HTMLIFrameElement: window.HTMLIFrameElement,
    HTMLImageElement: window.HTMLImageElement,
    Element: window.Element,
    MutationObserver: window.MutationObserver,
    performance: { now: () => 1000 },
    require: name => {
      if (name === '@/utils/helpers/show-message') {
        return dependencies[name] ?? { showMessage: () => {} };
      }
      if (
        name === './html-table-columns' ||
        name === '@/utils/print/html-table-columns'
      ) {
        return loadModule('src/utils/print/html-table-columns.ts', window);
      }

      if (name === './create-json-print-table') {
        return loadModule('src/utils/print/create-json-print-table.ts', window);
      }
      if (name === './filter-print-columns') {
        return loadModule('src/utils/print/filter-print-columns.ts', window);
      }

      if (name === './print-element-in-page') {
        return loadModule('src/utils/print/print-element-in-page.ts', window);
      }

      if (name === '@/utils/image-source') {
        return loadModule('src/utils/image-source.ts', window, {
          '@pksep/zod-shared': { isImage },
          './file-source': {
            getFileReadUrl: source => 'https://files.example.test/' + source
          },
          './development-services': { IS_FILE_SERVICE_ENABLED: true }
        });
      }

      if (name === '@/assets/img/not_fount_img.jpg') {
        return { default: '/missing-image.jpg' };
      }

      assert.ok(name in dependencies, `Unexpected dependency: ${name}`);

      return dependencies[name];
    },
    ...globals
  });

  return exports;
}

/** Исполняет настоящий setup панели; подменяется только внешняя очередь Excel. @returns {Record<string, unknown>} */
function selectionControl(window, suppliedProps, queued = []) {
  const { descriptor } = parse(
    sourceOf('src/components/ExcelExport/TableExcelExportControl.vue')
  );
  const script = ts.createSourceFile(
    'control.ts',
    descriptor.scriptSetup.content,
    ts.ScriptTarget.Latest,
    true
  );
  const actual = script.statements
    .filter(statement => !ts.isImportDeclaration(statement))
    .map(statement => statement.getText(script))
    .join('\n');
  const { outputText } = ts.transpileModule(
    `${actual}\nexport { control, openColumnSelection, handleSelectColumns, handleExport, closeColumnSelection, selectedColumns, isColumnSelectionOpen, isSubmitting };`,
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS
      }
    }
  );
  const exports = {};
  const events = [];
  const cleanups = [];
  const { attachColumnHeaderSelection } = loadModule(
    'src/utils/table/attach-column-header-selection.ts',
    window
  );

  runInNewContext(outputText, {
    exports,
    window,
    computed,
    nextTick,
    ref,
    watch,
    HTMLElement: window.HTMLElement,
    defineProps: () => suppliedProps,
    withDefaults: (props, defaults) => ({ ...defaults, ...props }),
    defineEmits: () => (name, value) => events.push([name, value]),
    defineExpose: () => {},
    onBeforeUnmount: callback => cleanups.push(callback),
    attachColumnHeaderSelection,
    ...loadModule('src/utils/table/column-selection-storage.ts', window),
    useExcelExport: () => ({
      isExporting: ref(false),
      exportDisabledReason: ref(''),
      startExcelExport: async request => {
        queued.push(request);
        return true;
      }
    })
  });

  return {
    ...exports,
    events,
    dispose: () => cleanups.forEach(callback => callback())
  };
}

/** Строит два независимых блока с двухстрочными заголовками и общей ячейкой отметок. @returns {import('jsdom').DOMWindow} */
function equipmentWindow(t) {
  const { window } = new JSDOM('', { url: 'http://print-test.local/' });

  t.after(() => window.close());
  window.focus = () => {};
  window.document.body.innerHTML = ['upper', 'lower']
    .map(
      id => `
    <section class="layout" id="${id}"><div class="printable"><table>
      <colgroup><col class="no-print"><col data-column-select-key="article"><col data-column-select-key="name"><col data-column-select-key="date"><col data-column-select-key="quantity"></colgroup>
      <thead><tr><th class="no-print" rowspan="2">Действие</th><th data-column-select-key="article" rowspan="2">Артикул</th><th data-column-select-key="name" rowspan="2">Название</th><th data-column-select-group="date quantity" colspan="2">Отметки</th></tr>
      <tr><th data-column-select-key="date">Дата</th><th data-column-select-key="quantity">Количество</th></tr>
      <tr class="table__search-tr"><th colspan="5"><input placeholder="Поиск"></th></tr></thead>
      <tbody><tr><td class="no-print">Удалить</td><td data-column-select-key="article">${id}-001</td><td data-column-select-key="name">${id}-изделие</td><td data-column-select-group="date quantity" colspan="2"><div><div data-column-select-key="date">06.10.2026</div><div data-column-select-key="quantity">12</div></div><div><div data-column-select-key="date">07.10.2026</div><div data-column-select-key="quantity">15</div></div></td></tr></tbody>
    </table></div><div class="control"></div></section>`
    )
    .join('');

  return window;
}

const fields = [
  'order',
  'article',
  ...Array.from({ length: 19 }, (_, index) => `field-${index}`),
  'quantity',
  'done',
  'remaining'
];

for (const selected of [
  ['article', 'name'],
  ['quantity'],
  ['article', 'quantity'],
  ['date', 'quantity'],
  ['article', 'name', 'date', 'quantity']
]) {
  test(`печать оборудования исключает невыбранные поля и корректирует группы: ${selected.join(', ')}`, t => {
    const window = equipmentWindow(t);
    const source = window.document.getElementById('lower');
    const before = window.document.body.innerHTML;
    let printed;
    const { printHtmlSafely } = loadModule(
      'src/utils/print/print-html-safely.ts',
      window,
      {
        'print-js': {
          default: configuration => {
            printed = configuration.printable.cloneNode(true);
          }
        }
      }
    );

    printHtmlSafely({ printable: source, columnSelection: new Set(selected) });

    assert.deepEqual(
      Array.from(printed.querySelectorAll('col')).map(
        col => col.dataset.columnSelectKey
      ),
      selected
    );
    assert.equal(
      printed.querySelector('thead tr').cells[0].rowSpan,
      selected.some(field => field === 'date' || field === 'quantity') &&
        selected.some(field => field === 'article' || field === 'name')
        ? 2
        : 1
    );
    const markCount = selected.filter(
      field => field === 'date' || field === 'quantity'
    ).length;
    const group = printed.querySelector('td[data-column-select-group]');

    if (markCount) {
      assert.equal(group.colSpan, markCount);
      assert.equal(
        group.querySelectorAll('[data-column-select-key]').length,
        markCount * 2
      );
    } else {
      assert.equal(group, null);
      assert.equal(printed.querySelectorAll('thead tr').length, 1);
    }

    assert.ok(!printed.textContent.includes('Удалить'));
    assert.ok(!printed.textContent.includes('upper-001'));
    assert.equal(printed.querySelector('.table__search-tr'), null);
    assert.equal(printed.querySelector('input'), null);
    assert.equal(window.document.body.innerHTML, before);
    window.dispatchEvent(new window.Event('afterprint'));
  });
}

test('две панели выбирают только свои таблицы; локальная печать не запускает Excel', async t => {
  const window = equipmentWindow(t);
  const queued = [];
  const printed = [];
  const definitions = {
    article: { header: 'Артикул' },
    name: { header: 'Название' },
    date: { header: 'Дата' },
    quantity: { header: 'Количество' }
  };
  const upper = selectionControl(
    window,
    {
      selectionKey: 'equipment:upper:print',
      columnDefinitions: definitions,
      sidePanel: true,
      sidePanelContainer: '.layout',
      submitSelection: columns => {
        printed.push(['upper', columns]);
        return true;
      },
      submitLabel: 'Печать'
    },
    queued
  );
  const lower = selectionControl(
    window,
    {
      selectionKey: 'equipment:lower:print',
      columnDefinitions: definitions,
      sidePanel: true,
      sidePanelContainer: '.layout',
      submitSelection: columns => {
        printed.push(['lower', columns]);
        return true;
      },
      submitLabel: 'Печать'
    },
    queued
  );

  t.after(() => {
    upper.dispose();
    lower.dispose();
  });
  upper.control.value = window.document.querySelector('#upper .control');
  lower.control.value = window.document.querySelector('#lower .control');
  upper.openColumnSelection();
  lower.openColumnSelection();
  await nextTick();
  // Await из отдельного VM-контекста усваивает Promise Vue ещё в одной микрозадаче.
  await new Promise(resolve => setImmediate(resolve));

  window.document
    .querySelector('#lower th[data-column-select-key="quantity"]')
    .click();
  window.document
    .querySelector('#lower th[data-column-select-key="article"]')
    .click();
  assert.equal(upper.selectedColumns.value.size, 0);
  assert.equal(
    window.localStorage.getItem('table-column-selection:equipment:lower:print'),
    '["article","quantity"]'
  );
  assert.equal(
    window.localStorage.getItem('table-column-selection:equipment:upper:print'),
    null
  );
  assert.deepEqual(Array.from(lower.selectedColumns.value), [
    'quantity',
    'article'
  ]);
  await lower.handleExport();

  assert.equal(
    JSON.stringify(printed),
    JSON.stringify([['lower', ['article', 'quantity']]])
  );
  assert.equal(queued.length, 0);
  assert.equal(lower.isColumnSelectionOpen.value, false);
  assert.equal(upper.isColumnSelectionOpen.value, true);
  assert.equal(
    window.document.querySelector('#lower [data-column-choice]'),
    null
  );
  assert.ok(window.document.querySelector('#upper [data-column-choice]'));
});

test('отмена и пустой выбор не печатают; ошибка оставляет панель открытой', async t => {
  const window = equipmentWindow(t);
  let calls = 0;
  const control = selectionControl(window, {
    columnDefinitions: { article: { header: 'Артикул' } },
    submitSelection: () => {
      calls++;
      throw new Error('Печать недоступна');
    }
  });

  t.after(() => control.dispose());
  control.openColumnSelection();
  await control.handleExport();
  assert.equal(calls, 0);
  control.handleSelectColumns(new Set(['article']));
  await assert.rejects(control.handleExport(), /Печать недоступна/);
  assert.equal(control.isSubmitting.value, false);
  assert.equal(control.isColumnSelectionOpen.value, true);
  control.closeColumnSelection();
  assert.equal(control.selectedColumns.value.size, 0);
  assert.equal(calls, 1);
});

test('прежний Excel ставится в ту же очередь с выбранными столбцами в порядке таблицы', async t => {
  const window = equipmentWindow(t);
  const queued = [];
  const control = selectionControl(
    window,
    {
      columnDefinitions: {
        article: { header: 'Артикул' },
        name: { header: 'Название' }
      },
      createRequest: columns => ({ reportType: 'existing-report', columns })
    },
    queued
  );

  t.after(() => control.dispose());
  control.openColumnSelection();
  control.handleSelectColumns(new Set(['name', 'article']));
  await control.handleExport();
  assert.equal(
    JSON.stringify(queued),
    JSON.stringify([
      { reportType: 'existing-report', columns: ['article', 'name'] }
    ])
  );
  assert.equal(control.isColumnSelectionOpen.value, false);
});

test('единый блок ПЗ оборудования использует ту же панель, что и Excel', () => {
  for (const file of [
    'src/views/Production/ProductionTask/TaskByEquipment.vue',
    'src/components/ProductionTask/ExecutiveEquipment.vue',
    'src/components/ExcelExport/TableExcelExportControl.vue'
  ]) {
    const filename = fileURLToPath(new URL(`../${file}`, import.meta.url));
    const { descriptor } = parse(sourceOf(file), { filename });
    const script = compileScript(descriptor, {
      id: file,
      fs: {
        fileExists: existsSync,
        readFile: path => readFileSync(path, 'utf8')
      }
    });
    const template = compileTemplate({
      source: descriptor.template.content,
      filename: file,
      id: file,
      compilerOptions: { bindingMetadata: script.bindings }
    });

    assert.equal(template.errors.length, 0);
  }

  const source = sourceOf(
    'src/views/Production/ProductionTask/TaskByEquipment.vue'
  );

  assert.equal((source.match(/submit-label="Печать"/g) || []).length, 1);
  assert.equal((source.match(/:submit-selection=/g) || []).length, 1);
  assert.ok(source.includes('columnSelection: new Set(columns)'));
});

test('печать предлагает все видимые поля, включая отсутствующие в Excel, в порядке таблицы', () => {
  const declarations = [
    [
      'src/views/Production/ProductionTask/TaskByEquipment.vue',
      'getPrintColumnDefinitions'
    ],
    ['src/components/ProductionTask/ExecutiveEquipment.vue', 'printColumnKeys']
  ].map(([file, name]) => {
    const { descriptor } = parse(sourceOf(file));
    const script = ts.createSourceFile(
      'setup.ts',
      descriptor.scriptSetup.content,
      ts.ScriptTarget.Latest,
      true
    );
    const declaration = script.statements.find(
      statement =>
        ts.isVariableStatement(statement) &&
        statement.declarationList.declarations.some(
          item => item.name.getText(script) === name
        )
    );

    assert.ok(declaration, `${name} must be read from the actual component`);

    return declaration.getText(script);
  });
  const { outputText } = ts.transpileModule(
    `${declarations.join('\n')}\nexport { getPrintColumnDefinitions, printColumnKeys };`,
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS
      }
    }
  );
  const exports = {};
  const columns = ref([
    { key: tablesEnumConfig.createMarkLabel, colClass: 'no-print' },
    { key: tablesEnumConfig.productionDelay },
    { key: tablesEnumConfig.designation },
    { key: tablesEnumConfig.name }
  ]);

  runInNewContext(outputText, {
    exports,
    computed,
    sortedColgroupItems: columns,
    tablesEnumConfig,
    getVisibleExcelColumnDefinitions,
    ProductionTaskEquipmentExcelExportColumnDefinitions,
    settingsState: {
      exportColumns: [
        {
          field: tablesEnumConfig.productionDelay,
          label: 'Просрочка изготовления, ч'
        },
        { field: tablesEnumConfig.number, label: '№' }
      ]
    }
  });

  const before = JSON.stringify(
    ProductionTaskEquipmentExcelExportColumnDefinitions
  );
  const definitions = exports.getPrintColumnDefinitions(
    exports.printColumnKeys.value
  );

  assert.deepEqual(Object.keys(definitions), [
    tablesEnumConfig.productionDelay,
    tablesEnumConfig.designation,
    tablesEnumConfig.name
  ]);
  assert.equal(
    definitions[tablesEnumConfig.productionDelay].header,
    'Просрочка изготовления, ч'
  );
  assert.equal(
    definitions[tablesEnumConfig.designation].header,
    ProductionTaskEquipmentExcelExportColumnDefinitions[
      tablesEnumConfig.designation
    ].header
  );
  assert.equal(JSON.stringify(exports.getPrintColumnDefinitions()), '{}');
  assert.equal(
    JSON.stringify(ProductionTaskEquipmentExcelExportColumnDefinitions),
    before
  );
  columns.value = [{ key: tablesEnumConfig.name }];
  assert.deepEqual(
    Object.keys(
      exports.getPrintColumnDefinitions(exports.printColumnKeys.value)
    ),
    [tablesEnumConfig.name]
  );
});

/** Создаёт таблицу с поиском, служебной колонкой и агрегатными итогами. @returns {import('jsdom').DOMWindow} */
function shipmentWindow(t, rowCount = 25) {
  const { window } = new JSDOM('', { url: 'http://print-test.local/' });

  t.after(() => window.close());
  // ОС-фокус отсутствует в тестовой среде; фокус элементов проверяется настоящим DOM.
  window.focus = () => {};
  window.document.body.innerHTML = `
    <section id="issue-to-pull"><div id="tableshipments"><table>
      <thead><tr><th><input type="checkbox"></th>
        ${fields.map(field => `<th data-excel-column="${field}">${field}</th>`).join('')}
      </tr><tr class="search"><th colspan="25"><input></th></tr></thead>
      <tbody>
        ${Array.from({ length: rowCount }, (_, index) => `<tr><td><input></td>${fields.map(field => `<td class="sticky" style="width:300px">${index}-${field}<button>Действие</button><span class="no-print">Скрыто</span></td>`).join('')}</tr>`).join('')}
        <tr class="table-yui-kit__tr_total"><td colspan="22">Итого</td><td>100</td><td>40</td><td>60</td></tr>
      </tbody>
    </table></div></section>`;

  return window;
}

for (const count of [1, 2, 9, 10, 15, 16, 24]) {
  test(`печать ${count} столбцов сохраняет каждую строку и не меняет источник`, t => {
    const window = shipmentWindow(t);
    const source = window.document.getElementById('issue-to-pull');
    const before = source.outerHTML;
    const { createSelectedShipmentPrint } = loadModule(
      'src/utils/print/create-selected-shipment-print.ts',
      window
    );

    // Копирование вычисленных стилей было причиной долгой подготовки.
    window.getComputedStyle = () => {
      throw new Error('Computed style traversal must not be used');
    };

    const printable = createSelectedShipmentPrint(
      new Set(fields.slice(0, count).reverse())
    );
    const rows = printable.querySelectorAll('tbody tr:not(:last-child)');

    assert.equal(printable.dataset.columnCount, String(count));
    assert.equal(rows.length, 25);
    assert.ok([...rows].every(row => row.children.length === count));
    assert.deepEqual(
      [...printable.querySelectorAll('thead th')].map(cell => cell.textContent),
      fields.slice(0, count)
    );
    assert.equal(printable.querySelectorAll('thead tr').length, 1);
    assert.equal(
      printable.querySelectorAll('button, input, .no-print').length,
      0
    );
    assert.equal(printable.querySelectorAll('table [style]').length, 0);
    assert.equal(source.outerHTML, before);
    assert.equal(
      printable.classList.contains('shipment-print--dense'),
      count >= 16
    );
    assert.equal(
      printable.classList.contains('shipment-print--compact'),
      count >= 10 && count < 16
    );
  });
}

test('итоги только количественной колонки не создают лишнюю объединённую ячейку', t => {
  const window = shipmentWindow(t);
  const { createSelectedShipmentPrint } = loadModule(
    'src/utils/print/create-selected-shipment-print.ts',
    window
  );
  const printable = createSelectedShipmentPrint(new Set(['quantity']));
  const total = printable.querySelector('tbody tr:last-child');

  assert.equal(total.children.length, 1);
  assert.equal(total.textContent, '100');
});

test('смешанный выбор корректирует colspan итога и оставляет нужный агрегат', t => {
  const window = shipmentWindow(t);
  const { createSelectedShipmentPrint } = loadModule(
    'src/utils/print/create-selected-shipment-print.ts',
    window
  );
  const printable = createSelectedShipmentPrint(new Set(['order', 'done']));
  const total = printable.querySelector('tbody tr:last-child');

  assert.equal(total.children.length, 2);
  assert.equal(total.children[0].colSpan, 1);
  assert.equal(total.children[1].textContent, '40');
});

test('отсутствующая таблица даёт понятную ошибку, не меняя страницу', t => {
  const window = shipmentWindow(t);
  const { createSelectedShipmentPrint } = loadModule(
    'src/utils/print/create-selected-shipment-print.ts',
    window
  );

  window.document.body.innerHTML = '<p>Загрузка</p>';

  assert.throws(
    () => createSelectedShipmentPrint(new Set(['order'])),
    /Не найдена таблица задач на отгрузку/
  );
  assert.equal(window.document.body.innerHTML, '<p>Загрузка</p>');
});

test('HTML-печать физически исключает скрытые столбцы, но не меняет исходник', t => {
  const window = shipmentWindow(t);
  const source = window.document.getElementById('issue-to-pull');
  const before = source.outerHTML;
  let printed;
  const { printHtmlSafely } = loadModule(
    'src/utils/print/print-html-safely.ts',
    window,
    {
      'print-js': {
        default: configuration => {
          assert.ok(configuration.printable.isConnected);
          printed = configuration.printable.outerHTML;
        }
      }
    }
  );

  printHtmlSafely({ printable: 'issue-to-pull' });

  assert.ok(!printed.includes('class="no-print"'));
  assert.ok(!printed.includes('Скрыто'));
  assert.equal(source.outerHTML, before);
  assert.equal(window.document.querySelectorAll('#issue-to-pull').length, 1);
  window.dispatchEvent(new window.Event('afterprint'));
});

test('общая HTML-печать исключает целиком скрытые заголовки и ячейки', t => {
  const window = shipmentWindow(t);
  const source = window.document.getElementById('issue-to-pull');

  source.querySelectorAll('tr > :nth-child(3)').forEach(cell => {
    cell.classList.add('no-print');
  });

  const before = source.outerHTML;
  let printed;
  const { printHtmlSafely } = loadModule(
    'src/utils/print/print-html-safely.ts',
    window,
    {
      'print-js': {
        default: configuration => {
          printed = configuration.printable.cloneNode(true);
        }
      }
    }
  );

  printHtmlSafely({ printable: source });

  assert.ok(!printed.querySelector('th[data-excel-column="article"]'));
  assert.ok(!printed.textContent.includes('-article'));
  assert.equal(printed.querySelector('thead tr').children.length, 24);
  assert.equal(source.outerHTML, before);
  window.dispatchEvent(new window.Event('afterprint'));
});

for (const withSelection of [false, true]) {
  test(`HTML-печать снимает рамку и подсветку только с копии: явный выбор ${withSelection}`, t => {
    const window = equipmentWindow(t);
    const source = window.document.querySelector('#lower .printable');
    const header = source.querySelector('th[data-column-select-key="article"]');
    const group = source.querySelector('th[data-column-select-group]');
    const style = window.document.createElement('style');

    style.textContent =
      'th { background-color: rgb(245, 245, 245); border: 1px solid rgb(190, 190, 190); } .selected-th { background-color: rgb(200, 210, 255); } [data-column-choice-selected="true"] { box-shadow: inset 0 0 0 2px blue; }';
    window.document.head.append(style);
    header.classList.add('selected-th', 'normal-header');
    header.setAttribute('data-column-choice', '');
    header.setAttribute('data-column-choice-selected', 'true');
    group.classList.add('selected-th');

    const before = source.outerHTML;
    const screenStyle = window.getComputedStyle(header);
    let printed;
    const { printHtmlSafely } = loadModule(
      'src/utils/print/print-html-safely.ts',
      window,
      {
        'print-js': {
          default: configuration => {
            const clone = configuration.printable;
            const printedHeader = clone.querySelector(
              'th[data-column-select-key="article"]'
            );
            const computedStyle = window.getComputedStyle(printedHeader);

            // Проверяется оформление до того, как PrintJS копирует вычисленные стили.
            assert.notEqual(
              computedStyle.backgroundColor,
              screenStyle.backgroundColor
            );
            assert.equal(computedStyle.boxShadow, '');
            assert.equal(computedStyle.border, screenStyle.border);
            assert.ok(printedHeader.classList.contains('normal-header'));
            printed = clone.cloneNode(true);
          }
        }
      }
    );

    printHtmlSafely({
      printable: source,
      ...(withSelection
        ? { columnSelection: new Set(['article', 'date']) }
        : {})
    });

    assert.equal(
      printed.querySelector(
        '.selected-th, [data-column-choice], [data-column-choice-selected]'
      ),
      null
    );
    assert.equal(
      printed.querySelector('th[data-column-select-key="article"]').textContent,
      'Артикул'
    );
    assert.equal(
      printed.querySelector('td[data-column-select-key="article"]').textContent,
      'lower-001'
    );
    assert.equal(source.outerHTML, before);
    window.dispatchEvent(new window.Event('afterprint'));
    assert.equal(source.outerHTML, before);
  });
}

test('задачи на отгрузку печатаются без служебной рамки, экранный выбор сохранён', t => {
  const window = shipmentWindow(t, 1);
  const source = window.document.querySelector('#tableshipments table');
  const header = source.querySelector('th[data-excel-column="article"]');

  header.classList.add('selected-th');
  header.setAttribute('data-column-choice', '');
  header.setAttribute('data-column-choice-selected', 'true');

  const before = source.outerHTML;
  const { createSelectedShipmentPrint } = loadModule(
    'src/utils/print/create-selected-shipment-print.ts',
    window
  );
  const printable = createSelectedShipmentPrint(new Set(['article']));

  assert.equal(
    printable.querySelector(
      '.selected-th, [data-column-choice], [data-column-choice-selected]'
    ),
    null
  );
  assert.equal(printable.querySelectorAll('thead th').length, 1);
  assert.equal(printable.querySelector('thead th').textContent, 'article');
  assert.equal(printable.querySelector('tbody tr td').textContent, '0-article');
  assert.equal(source.outerHTML, before);
});

test('клик и клавиатура выбирают те же поля, а закрытие восстанавливает заголовки', t => {
  const window = shipmentWindow(t, 1);
  const root = window.document.querySelector('table');
  const selected = new Set(['order']);
  const { attachColumnHeaderSelection } = loadModule(
    'src/utils/table/attach-column-header-selection.ts',
    window
  );
  const header = root.querySelector('th[data-excel-column="article"]');
  const control = attachColumnHeaderSelection({
    root,
    getColumns: () => [
      { field: 'order', label: 'order' },
      { field: 'article', label: 'article' }
    ],
    getSelected: () => selected,
    onToggle: field => {
      if (selected.has(field)) selected.delete(field);
      else selected.add(field);
    }
  });

  assert.equal(header.getAttribute('data-column-choice-selected'), 'false');
  header.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.ok(selected.has('article'));
  assert.equal(header.getAttribute('data-column-choice-selected'), 'true');
  header.dispatchEvent(
    new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
  );
  assert.ok(!selected.has('article'));
  header.dispatchEvent(
    new window.KeyboardEvent('keydown', { key: ' ', bubbles: true })
  );
  assert.ok(selected.has('article'));
  control.dispose();
  assert.equal(header.getAttribute('data-column-choice-selected'), null);
  assert.equal(header.getAttribute('tabindex'), null);
  header.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.ok(selected.has('article'));
});

test('неоднозначная подпись без ключа не переключает чужой столбец', t => {
  const window = shipmentWindow(t, 1);
  const root = window.document.querySelector('table');
  const header = root.querySelector('th[data-excel-column="article"]');

  header.removeAttribute('data-excel-column');
  header.textContent = 'Одинаково';

  let calls = 0;
  const { attachColumnHeaderSelection } = loadModule(
    'src/utils/table/attach-column-header-selection.ts',
    window
  );
  const control = attachColumnHeaderSelection({
    root,
    getColumns: () => [
      { field: 'first', label: 'Одинаково' },
      { field: 'second', label: 'Одинаково' }
    ],
    getSelected: () => new Set(),
    onToggle: () => {
      calls += 1;
    }
  });

  header.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  assert.equal(calls, 0);
  control.dispose();
});

for (const type of ['raw-html', 'json']) {
  test(`${type}: общий путь не изменяет содержимое других видов печати`, t => {
    const window = shipmentWindow(t);
    const printable = type === 'json' ? [{ name: 'ПЗ' }] : '<div>ПЗ</div>';
    let received;
    const { printSafely } = loadModule(
      'src/utils/print/print-html-safely.ts',
      window,
      {
        'print-js': {
          default: configuration => {
            received = configuration;
          }
        }
      }
    );

    printSafely({ type, printable });

    assert.equal(received.printable, printable);
    assert.equal(received.type, type);
    window.dispatchEvent(new window.Event('afterprint'));
  });
}

test('печать страницы держит документ до afterprint и восстанавливает фокус один раз', t => {
  const window = shipmentWindow(t);
  const trigger = window.document.createElement('button');

  window.document.body.append(trigger);
  trigger.focus();
  window.document.title = 'ERP';

  let started = 0;
  let closed = 0;
  window.print = () => {
    started += 1;
    window.dispatchEvent(new window.Event('beforeprint'));
  };

  const { printElementInPage } = loadModule(
    'src/utils/print/print-element-in-page.ts',
    window
  );

  printElementInPage({
    printable: window.document.createElement('section'),
    documentTitle: 'Печать',
    style: '@media print { .shipment-print { width: 100%; } }',
    onPrintDialogClose: () => {
      closed += 1;
    }
  });

  assert.equal(started, 1);
  assert.equal(closed, 0);
  assert.ok(window.document.getElementById('in-page-print-host'));
  assert.equal(window.document.title, 'Печать');

  window.dispatchEvent(new window.Event('afterprint'));
  window.dispatchEvent(new window.Event('afterprint'));

  assert.equal(closed, 1);
  assert.equal(window.document.title, 'ERP');
  assert.equal(window.document.activeElement, trigger);
  assert.equal(window.document.getElementById('in-page-print-host'), null);
  assert.equal(window.document.getElementById('in-page-print-style'), null);
});

test('ошибка системной печати очищает разметку и передаётся штатному обработчику', t => {
  const window = shipmentWindow(t);
  const error = new Error('Печать недоступна');
  let received;

  window.document.title = 'ERP';
  window.print = () => {
    throw error;
  };

  const { printElementInPage } = loadModule(
    'src/utils/print/print-element-in-page.ts',
    window
  );

  printElementInPage({
    printable: window.document.createElement('section'),
    documentTitle: 'Печать',
    style: '',
    onError: value => {
      received = value;
    }
  });

  assert.equal(received, error);
  assert.equal(window.document.title, 'ERP');
  assert.equal(window.document.getElementById('in-page-print-host'), null);
});

test('сборка вызывает печать текущего окна даже с незагрузившимся изображением', t => {
  const window = shipmentWindow(t);
  const source = window.document.createElement('section');

  source.id = 'assembly-template';
  source.innerHTML = `<table><thead><tr>
    <th class="selected-th assembly__table-checked" data-column-choice>Изображение</th>
    <th class="no-print">Не выбрано</th></tr></thead>
    <tbody><tr><td><img src="missing-image.png"></td><td class="no-print">Скрыто</td></tr></tbody></table>`;
  window.document.body.append(source);

  let printed = 0;
  let closed = 0;

  window.getComputedStyle = () => assert.fail('Не обходим вычисленные стили');
  window.print = () => {
    printed += 1;
    window.dispatchEvent(new window.Event('beforeprint'));
  };

  const { printHtmlSafely } = loadModule(
    'src/utils/print/print-html-safely.ts',
    window,
    { 'print-js': () => assert.fail('Не создаём скрытый iframe') }
  );

  printHtmlSafely({
    printable: 'assembly-template',
    inCurrentWindow: true,
    documentTitle: 'Сборка',
    onPrintDialogClose: () => {
      closed += 1;
    }
  });

  const host = window.document.getElementById('in-page-print-host');

  assert.equal(printed, 1);
  assert.equal(host.querySelectorAll('th').length, 1);
  assert.equal(host.querySelectorAll('td').length, 1);
  assert.ok(host.querySelector('img'));
  assert.equal(
    host.querySelector('.assembly__table-checked, .selected-th'),
    null
  );
  assert.equal(window.document.getElementById('printJS'), null);
  assert.equal(source.querySelectorAll('th').length, 2);
  assert.ok(source.querySelector('.assembly__table-checked'));

  window.dispatchEvent(new window.Event('afterprint'));

  assert.equal(closed, 1);
  assert.equal(window.document.getElementById('in-page-print-host'), null);
});

test('текстовая печать МО сохраняет строки, порядок выбранных полей и безопасный текст', t => {
  const window = shipmentWindow(t);
  const { createJsonPrintTable } = loadModule(
    'src/utils/print/create-json-print-table.ts',
    window
  );
  const rows = [
    { number: 1, name: '<img src="bad.png">', ordered: 0, hidden: 42 }
  ];
  const table = createJsonPrintTable({
    rows,
    columns: [
      { field: 'name', displayName: 'Наименование' },
      { field: 'number', displayName: '№' },
      { field: 'ordered', displayName: 'Заказано' }
    ]
  });

  assert.deepEqual(
    Array.from(table.querySelectorAll('th'), cell => cell.textContent),
    ['Наименование', '№', 'Заказано']
  );
  assert.deepEqual(
    Array.from(table.querySelectorAll('td'), cell => cell.textContent),
    ['<img src="bad.png">', '1', '0']
  );
  assert.equal(table.querySelector('img'), null);
  assert.equal(rows[0].hidden, 42);
});

test('печать изображения использует адрес BaseImage и заглушку, не изменяя исходные данные', t => {
  const window = shipmentWindow(t);
  const { createJsonPrintTable } = loadModule(
    'src/utils/print/create-json-print-table.ts',
    window
  );
  const rows = [
    { image: 'part.jpg', name: 'Вал' },
    { image: '', name: 'Деталь без изображения' },
    { image: 'drawing.pdf', name: 'Чертёж' }
  ];
  const originalRows = JSON.stringify(rows);
  const table = createJsonPrintTable({
    rows,
    columns: [
      { field: 'image', displayName: 'Изображение', image: true },
      { field: 'name', displayName: 'Наименование' }
    ]
  });
  const images = [...table.querySelectorAll('img')];

  assert.deepEqual(
    images.map(image => image.getAttribute('src')),
    [
      'https://files.example.test/part.jpg',
      '/missing-image.jpg',
      '/missing-image.jpg'
    ]
  );
  assert.ok(images.every(image => image.style.objectFit === 'contain'));
  assert.equal(table.textContent.includes('part.jpg'), false);
  images[0].dispatchEvent(new window.Event('error'));
  assert.equal(images[0].getAttribute('src'), '/missing-image.jpg');
  assert.equal(JSON.stringify(rows), originalRows);

  const textOnly = createJsonPrintTable({
    rows,
    columns: [{ field: 'name', displayName: 'Наименование' }]
  });

  assert.equal(textOnly.querySelector('img'), null);
});

test('мини-таблица заготовки пропускает пустые параметры и безопасно выводит значения', t => {
  const window = shipmentWindow(t);
  const { createTableZagPrintTable } = loadModule(
    'src/components/Metalloworking/extensions/table-zag.ts',
    window
  );

  // Отсутствующие, нулевые и непоказываемые в TableZag параметры не создают строки.
  for (const characteristics of [
    undefined,
    null,
    {},
    { length: 0, width: 0, mass: 10, trash: 1, dxl: { d: 2, l: 3 } }
  ]) {
    const printable = createTableZagPrintTable(characteristics);

    assert.equal(printable.textContent, '-');
    assert.equal(printable.nodeType, window.Node.TEXT_NODE);
  }

  const table = createTableZagPrintTable({
    length: '<img src="bad.png">',
    width: 0,
    height: 2.5
  });

  assert.deepEqual(
    Array.from(table.rows, row =>
      Array.from(row.cells, cell => cell.textContent)
    ),
    [
      ['Д', '<img src="bad.png"> мм'],
      ['В', '2.5 мм']
    ]
  );
  assert.equal(table.querySelector('img'), null);
});

test('BaseImage и печать одинаково обрабатывают CDN, локальные превью и неподходящие файлы', t => {
  const window = shipmentWindow(t);
  const { getImageSource } = loadModule('src/utils/image-source.ts', window, {
    '@pksep/zod-shared': { isImage },
    './file-source': {
      getFileReadUrl: source => 'https://files.example.test/' + source
    },
    './development-services': { IS_FILE_SERVICE_ENABLED: true }
  });

  assert.equal(
    getImageSource('part.jpg'),
    'https://files.example.test/part.jpg'
  );
  assert.equal(getImageSource('blob:local-image'), 'blob:local-image');
  assert.equal(
    getImageSource('data:image/png;base64,AA=='),
    'data:image/png;base64,AA=='
  );
  assert.equal(getImageSource('drawing.pdf'), null);
  assert.equal(
    getImageSource('thumbnails/photo.webp'),
    'https://files.example.test/thumbnails/photo.webp'
  );
  assert.equal(
    getImageSource('thumbnails/photo.WEBP?v=1'),
    'https://files.example.test/thumbnails/photo.WEBP?v=1'
  );
  assert.equal(getImageSource(''), null);
  assert.equal(getImageSource(null), null);
  assert.equal(getImageSource(), null);
  assert.match(
    sourceOf('src/UI/Files/BaseImage.vue'),
    /getImageSource\(props.src\)/
  );
});

test('ожидание выбранных изображений заканчивается после загрузки и не ждёт текстовую таблицу', async t => {
  const window = shipmentWindow(t);
  const { createJsonPrintTable, waitForPrintImages } = loadModule(
    'src/utils/print/create-json-print-table.ts',
    window
  );
  const table = createJsonPrintTable({
    rows: [{ image: 'one.jpg' }, { image: 'two.jpg' }],
    columns: [{ field: 'image', displayName: 'Изображение', image: true }]
  });
  let finished = false;
  const ready = waitForPrintImages(table).then(() => {
    finished = true;
  });
  const images = [...table.querySelectorAll('img')];

  assert.equal(finished, false);
  Object.defineProperty(images[0], 'complete', {
    value: true,
    configurable: true
  });
  images[0].dispatchEvent(new window.Event('load'));
  await Promise.resolve();
  assert.equal(finished, false);
  Object.defineProperty(images[1], 'complete', {
    value: true,
    configurable: true
  });
  images[1].dispatchEvent(new window.Event('load'));
  await ready;
  assert.equal(finished, true);
  assert.equal(
    images[0].getAttribute('src'),
    'https://files.example.test/one.jpg'
  );

  await waitForPrintImages(window.document.createElement('table'));
});

test('недоступные картинки ограничены одним таймаутом на всю таблицу', async t => {
  const window = shipmentWindow(t);
  const { createJsonPrintTable, waitForPrintImages } = loadModule(
    'src/utils/print/create-json-print-table.ts',
    window
  );
  const table = createJsonPrintTable({
    rows: Array.from({ length: 100 }, (_, index) => ({
      image: `${index}.jpg`
    })),
    columns: [{ field: 'image', displayName: 'Изображение', image: true }]
  });
  const scheduled = [];
  const originalSetTimeout = window.setTimeout.bind(window);

  window.setTimeout = (callback, timeout) => {
    scheduled.push(timeout);
    return originalSetTimeout(callback, 10);
  };
  await waitForPrintImages(table);

  assert.deepEqual(scheduled, [2000]);
  assert.ok(
    [...table.querySelectorAll('img')].every(
      image => image.getAttribute('src') === '/missing-image.jpg'
    )
  );
});

test('остальные переводимые печатные заголовки используют существующие подписи системы', () => {
  const source = sourceOf('src/langs/ru.js');
  const ast = ts.createSourceFile(
    'ru.js',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS
  );
  const dictionary = ast.statements.find(ts.isExportAssignment).expression;

  /** Извлекает реальный раздел переводов, без подмены подписей тестовым переводчиком. @returns {Record<string, string>} */
  function captions(path) {
    let node = dictionary;

    for (const key of path.split('.')) {
      node = node.properties.find(
        property => property.name?.getText(ast) === key
      )?.initializer;
      assert.ok(node, `Раздел переводов ${path}`);
    }

    const exports = {};

    runInNewContext(`exports.value = ${node.getText(ast)};`, { exports });

    return exports.value;
  }

  for (const [file, translationPath, ignore] of [
    [
      'src/components/Assembly/extenstions/use-operation-table.ts',
      'tableOperation',
      ['popover1', 'popover2']
    ],
    ['src/components/ResultWork/result-work-items.ts', 'resultWork.table', []]
  ]) {
    const labels = [...sourceOf(file).matchAll(/label:\s*'([^']+)'/g)].map(
      match => match[1]
    );
    const translations = captions(translationPath);

    for (const label of labels.filter(label => !ignore.includes(label))) {
      assert.equal(typeof translations[label], 'string', `${file}: ${label}`);
      assert.ok(translations[label].length);
    }
  }

  const orderCaptions = captions('orderToWay.table.headers');
  const orderPrintSource = sourceOf(
    'src/components/Sclad/OrderToWay/extensions/use-order-to-way-table.ts'
  );
  const keys = [
    ...orderPrintSource.matchAll(
      /displayName:\s*\$tt\('orderToWay\.table\.headers\.([^']+)'\)/g
    )
  ].map(match => match[1]);

  assert.equal(keys.length, 5);
  keys.forEach(key => assert.equal(typeof orderCaptions[key], 'string', key));
});

test('недоступная системная печать завершает попытку и сообщает об ограничении', async t => {
  const window = shipmentWindow(t);
  const { printElementInPage } = loadModule(
    'src/utils/print/print-element-in-page.ts',
    window
  );
  let closed = 0;
  let unsupported = 0;

  window.print = () => {};
  printElementInPage({
    printable: window.document.createElement('table'),
    style: '',
    documentTitle: 'МО',
    onPrintDialogClose: () => {
      closed += 1;
    },
    onUnsupported: () => {
      unsupported += 1;
    }
  });

  await new Promise(resolve => window.setTimeout(resolve, 550));

  assert.equal(closed, 1);
  assert.equal(unsupported, 1);
  assert.equal(window.document.getElementById('in-page-print-host'), null);
});

test('настоящий запуск МО печатает выбранные поля и строки, не мутируя экран и Excel', async t => {
  const window = shipmentWindow(t);
  const source = sourceOf(
    'src/components/Metalloworking/extensions/use-metalloworking-table.ts'
  );
  const ast = ts.createSourceFile(
    'metalloworking.ts',
    source,
    ts.ScriptTarget.Latest,
    true
  );
  let declaration;

  /** Находит исходное объявление обработчика, не подменяя его реализацию. @returns {void} */
  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      node.name.getText(ast) === 'handlePrint'
    )
      declaration = node;
    ts.forEachChild(node, visit);
  }

  visit(ast);
  assert.ok(declaration);

  const { outputText } = ts.transpileModule(
    `const ${declaration.getText(ast)}; export { handlePrint };`,
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS
      }
    }
  );
  const { createJsonPrintTable, waitForPrintImages } = loadModule(
    'src/utils/print/create-json-print-table.ts',
    window
  );
  const { printElementInPage } = loadModule(
    'src/utils/print/print-element-in-page.ts',
    window
  );
  const { createTableZagPrintTable } = loadModule(
    'src/components/Metalloworking/extensions/table-zag.ts',
    window
  );
  const exports = {};
  const state = {
    selectColumns: new Set(),
    items: [
      {
        designation: 'A-001',
        name: 'Вал',
        ordered: 4,
        image: 'part.jpg',
        workpieceParameters: {
          length: 1000,
          width: 200,
          height: 30,
          wallThickness: 2,
          outsideDiameter: 25,
          thickness: 3,
          areaCrossSectional: 0.25,
          mass: 10,
          trash: 1
        }
      }
    ],
    optionsSelectColumn: [
      { field: 'number', label: '№' },
      { field: 'image', label: 'Изображение' },
      { field: 'designation', label: 'Обозначение' },
      { field: 'name', label: 'Наименование' },
      { field: 'ordered', label: 'Количество' },
      { field: 'workpieceParameters', label: 'Параметры заготовки' }
    ]
  };
  const originalItems = JSON.stringify(state.items);
  let printed = 0;
  let closed = 0;

  window.print = () => {
    printed += 1;
    window.dispatchEvent(new window.Event('beforeprint'));
  };
  runInNewContext(outputText, {
    exports,
    state,
    tablesEnumConfig,
    createJsonPrintTable,
    createTableZagPrintTable,
    printElementInPage,
    waitForPrintImages,
    $tt: value => value,
    unmountCloseSelectTablePrint: () => {
      closed += 1;
    },
    showMessage: () => assert.fail('Печать поддерживается')
  });

  await exports.handlePrint();
  assert.equal(printed, 0);

  state.selectColumns = new Set(['name', 'number', 'designation']);
  await exports.handlePrint();

  const host = window.document.getElementById('in-page-print-host');

  assert.equal(printed, 1);
  assert.deepEqual(
    Array.from(host.querySelectorAll('th'), cell => cell.textContent),
    ['№', 'Обозначение', 'Наименование']
  );
  assert.deepEqual(
    Array.from(host.querySelectorAll('td'), cell => cell.textContent),
    ['1', 'A-001', 'Вал']
  );
  assert.equal(state.items[0].number, undefined);
  assert.equal(state.items[0].ordered, 4);
  assert.equal(state.selectColumns.size, 3);
  assert.equal(window.document.getElementById('printJS'), null);

  window.dispatchEvent(new window.Event('afterprint'));
  assert.equal(closed, 1);

  state.selectColumns = new Set(['image', 'designation']);
  const originalSetTimeout = window.setTimeout.bind(window);

  window.setTimeout = (callback, timeout) =>
    originalSetTimeout(callback, timeout === 2000 ? 10 : timeout);
  await exports.handlePrint();

  const imageHost = window.document.getElementById('in-page-print-host');

  assert.deepEqual(
    Array.from(imageHost.querySelectorAll('th'), cell => cell.textContent),
    ['Изображение', 'Обозначение']
  );
  assert.equal(imageHost.querySelectorAll('img').length, 1);
  assert.equal(state.items[0].image, 'part.jpg');
  assert.equal(printed, 2);
  window.dispatchEvent(new window.Event('afterprint'));
  assert.equal(closed, 2);

  // Проверяем настоящий обработчик со сложной ячейкой вместе с обычным столбцом.
  state.selectColumns = new Set(['workpieceParameters', 'designation']);
  await exports.handlePrint();

  const parametersHost = window.document.getElementById('in-page-print-host');
  const printedTable = parametersHost.querySelector('table');
  const parametersCell = printedTable.tBodies[0].rows[0].cells[1];
  const miniTable = parametersCell.querySelector('table');

  assert.deepEqual(
    Array.from(printedTable.tHead.rows[0].cells, cell => cell.textContent),
    ['Обозначение', 'Параметры заготовки']
  );
  assert.equal(printedTable.tBodies[0].rows[0].cells[0].textContent, 'A-001');
  assert.ok(miniTable);
  assert.deepEqual(
    Array.from(miniTable.rows, row =>
      Array.from(row.cells, cell => cell.textContent)
    ),
    [
      ['Д', '1000 мм'],
      ['Ш', '200 мм'],
      ['В', '30 мм'],
      ['ТС', '2 мм'],
      ['НД', '25 мм'],
      ['Т', '3 мм'],
      ['ПС', '0.25 м.кв']
    ]
  );
  assert.equal(parametersCell.textContent.includes('[object Object]'), false);
  assert.equal(JSON.stringify(state.items), originalItems);
  assert.equal(printed, 3);
  window.dispatchEvent(new window.Event('afterprint'));
  assert.equal(closed, 3);
});

const pageSource = sourceOf('src/views/Sclad/IssueToPull/IssueToPull.vue');
const { descriptor } = parse(pageSource);
const pageAst = ts.createSourceFile(
  'IssueToPull.ts',
  descriptor.scriptSetup.content,
  ts.ScriptTarget.Latest
);

/** Извлекает существующие объявления из настоящей страницы, не переписывая логику. @returns {string} */
function declarations(names) {
  return pageAst.statements
    .filter(
      statement =>
        ts.isVariableStatement(statement) &&
        statement.declarationList.declarations.some(
          declaration =>
            ts.isIdentifier(declaration.name) &&
            names.includes(declaration.name.text)
        )
    )
    .map(statement => statement.getFullText(pageAst))
    .join('\n');
}

for (const [stored, expected] of [
  [null, ['order', 'article']],
  ['["article"]', ['article']],
  ['[]', []],
  ['["deleted"]', ['order', 'article']],
  ['["order","deleted",1]', ['order']],
  ['broken-json', ['order', 'article']]
]) {
  test(`выбор столбцов восстанавливается безопасно: ${stored}`, () => {
    const exports = {};
    const code = declarations([
      'PRINT_COLUMNS_STORAGE_KEY',
      'readStoredPrintColumns'
    ]);

    runInNewContext(
      ts.transpileModule(`${code}\nexports.read = readStoredPrintColumns;`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      {
        exports,
        window: { localStorage: { getItem: () => stored } },
        ...loadModule('src/utils/table/column-selection-storage.ts', {
          localStorage: { getItem: () => stored }
        })
      }
    );

    assert.deepEqual([...exports.read(['order', 'article'])], expected);
  });
}

test('сохранение выбора использует порядок таблицы, а недоступное хранилище не мешает печати', () => {
  let stored;
  const exports = {};
  const code = declarations([
    'PRINT_COLUMNS_STORAGE_KEY',
    'getAvailablePrintColumnFields',
    'savePrintColumns'
  ]);
  const window = {
    localStorage: {
      setItem: (key, value) => {
        stored = { key, value };
      }
    }
  };

  runInNewContext(
    ts.transpileModule(`${code}\nexports.save = savePrintColumns;`, {
      compilerOptions: { target: ts.ScriptTarget.ES2022 }
    }).outputText,
    {
      exports,
      window,
      ...loadModule('src/utils/table/column-selection-storage.ts', window),
      printColumns: { value: [{ field: 'order' }, { field: 'article' }] }
    }
  );
  exports.save(new Set(['article', 'order', 'deleted']));

  assert.equal(stored.key, 'issue-to-pull-print-columns');
  assert.equal(stored.value, '["order","article"]');

  window.localStorage.setItem = () => {
    throw new Error('Storage blocked');
  };
  assert.doesNotThrow(() => exports.save(new Set(['order'])));
});

test('страница с выбором печати компилируется и сохраняет подключённый тур', () => {
  const compiled = compileTemplate({
    source: descriptor.template.content,
    filename: 'IssueToPull.vue',
    id: 'print-test'
  });

  assert.deepEqual(compiled.errors, []);
  assert.match(pageSource, /useTour\('issue-to-pull-tour', issueToPullTour\)/);
  assert.match(pageSource, /Подготавливаем печать…/);
});

test('обновлённые страницы сборки и МО компилируются, сохраняя панель и туры', () => {
  for (const file of [
    'src/views/Assembly/Assembly.vue',
    'src/views/Metalloworking/Metalloworking.vue'
  ]) {
    const filename = fileURLToPath(new URL(`../${file}`, import.meta.url));
    const { descriptor } = parse(sourceOf(file), { filename });
    const script = compileScript(descriptor, {
      id: file,
      fs: {
        fileExists: existsSync,
        readFile: path => readFileSync(path, 'utf8')
      }
    });
    const compiled = compileTemplate({
      source: descriptor.template.content,
      filename,
      id: file,
      compilerOptions: { bindingMetadata: script.bindings }
    });

    assert.deepEqual(compiled.errors, []);
    assert.ok(sourceOf(file).includes('Столбцы для печати'));
    assert.ok(sourceOf(file).includes('useTour('));
  }
});

/** Создаёт многоуровневую таблицу с повторяющимися подписями и итогом. @returns {HTMLElement} */
function groupedPrintFixture(window) {
  const root = window.document.createElement('div');

  root.innerHTML = `<table>
    <colgroup><col><col><col><col><col></colgroup>
    <thead>
      <tr><th rowspan="2"></th><th rowspan="2">Изображение</th><th rowspan="2">Наименование</th><th>За 1 шт.</th><th>За партию</th></tr>
      <tr><th>Время</th><th>Время</th></tr>
      <tr class="table__search-tr"><th colspan="5">Поиск</th></tr>
    </thead>
    <tbody>
      <tr><td rowspan="2">меню</td><td><img src="/unavailable.jpg"></td><td>A</td><td>2</td><td>20</td></tr>
      <tr><td>фото B</td><td>B<table><tbody><tr><td>вложенные данные</td></tr></tbody></table></td><td>3</td><td>30</td></tr>
      <tr><td colspan="5">Группа</td></tr>
    </tbody>
    <tfoot><tr><td colspan="3">Итого</td><td>5</td><td>50</td></tr></tfoot>
  </table>`;
  window.document.body.append(root);

  return root;
}

test('общий выбор различает одинаковые подписи по группам и пропускает пустые служебные столбцы', t => {
  const window = shipmentWindow(t);
  const root = groupedPrintFixture(window);
  const { getHtmlPrintColumns } = loadModule(
    'src/utils/print/html-table-columns.ts',
    window
  );
  const original = root.outerHTML;
  const columns = getHtmlPrintColumns(root);

  assert.deepEqual(
    Object.keys(columns),
    [1, 2, 3, 4].map(index => `print-table-0-column-${index}`)
  );
  assert.equal(columns['print-table-0-column-3'].header, 'Время');
  assert.equal(columns['print-table-0-column-3'].group, 'За 1 шт.');
  assert.equal(columns['print-table-0-column-4'].group, 'За партию');
  assert.equal(root.outerHTML, original);
});

test('физическое исключение сохраняет rowspan, итог, colgroup и вложенные данные', t => {
  const window = shipmentWindow(t);
  const source = groupedPrintFixture(window);
  const original = source.outerHTML;
  const copy = source.cloneNode(true);
  const { filterHtmlTableColumns } = loadModule(
    'src/utils/print/html-table-columns.ts',
    window
  );

  filterHtmlTableColumns(
    copy,
    new Set(['print-table-0-column-2', 'print-table-0-column-4'])
  );

  const table = copy.querySelector('table');

  assert.equal(table.tHead.rows.length, 2);
  assert.equal(table.tHead.rows[0].cells[0].textContent, 'Наименование');
  assert.equal(table.tHead.rows[0].cells[0].rowSpan, 2);
  assert.equal(table.tHead.rows[0].cells[1].textContent, 'За партию');
  assert.equal(table.tBodies[0].rows[0].cells[1].textContent, '20');
  assert.equal(table.tBodies[0].rows[1].cells[1].textContent, '30');
  assert.equal(table.tBodies[0].rows[2].cells[0].colSpan, 2);
  assert.equal(table.tFoot.rows[0].cells[0].colSpan, 1);
  assert.equal(table.tFoot.rows[0].cells[1].textContent, '50');
  assert.equal(table.querySelector('colgroup').children.length, 2);
  assert.equal(copy.querySelectorAll('img').length, 0);
  assert.equal(
    table.querySelector('td table td').textContent,
    'вложенные данные'
  );
  assert.equal(source.outerHTML, original);
});

test('при выборе только обычного столбца пустой уровень групп не остаётся в заголовке', t => {
  const window = shipmentWindow(t);
  const root = groupedPrintFixture(window);
  const { filterHtmlTableColumns } = loadModule(
    'src/utils/print/html-table-columns.ts',
    window
  );

  filterHtmlTableColumns(root, new Set(['print-table-0-column-2']));

  assert.equal(root.querySelector('table').tHead.rows.length, 1);
  assert.equal(root.querySelector('th').rowSpan, 1);
});

test('выбор столбцов нескольких таблиц независим и не захватывает no-print', t => {
  const window = shipmentWindow(t);
  const root = window.document.createElement('div');

  root.innerHTML = `<div class="no-print"><table><thead><tr><th>Панель</th></tr></thead></table></div>
    <table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>a</td><td>b</td></tr></tbody></table>
    <table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>c</td><td>d</td></tr></tbody></table>`;
  const { getHtmlPrintColumns, filterHtmlTableColumns } = loadModule(
    'src/utils/print/html-table-columns.ts',
    window
  );

  assert.equal(Object.keys(getHtmlPrintColumns(root)).length, 4);
  filterHtmlTableColumns(
    root,
    new Set(['print-table-0-column-0', 'print-table-1-column-1'])
  );

  assert.equal(root.querySelectorAll('table')[1].tBodies[0].textContent, 'a');
  assert.equal(root.querySelectorAll('table')[2].tBodies[0].textContent, 'd');
  assert.equal(root.querySelector('.no-print th').textContent, 'Панель');
});

test('клик на одинаковые подзаголовки выбирает именно свой физический столбец', t => {
  const window = shipmentWindow(t);
  const root = groupedPrintFixture(window);
  const { getHtmlPrintColumns } = loadModule(
    'src/utils/print/html-table-columns.ts',
    window
  );
  const { attachColumnHeaderSelection } = loadModule(
    'src/utils/table/attach-column-header-selection.ts',
    window
  );
  const selected = new Set();
  const selection = attachColumnHeaderSelection({
    root,
    getColumns: () =>
      Object.entries(getHtmlPrintColumns(root)).map(([field, definition]) => ({
        field,
        label: definition.header
      })),
    getSelected: () => selected,
    onToggle: field => selected.add(field)
  });
  const headers = root.querySelector('table').tHead.rows[1].cells;

  headers[1].click();
  assert.deepEqual([...selected], ['print-table-0-column-4']);
  headers[0].dispatchEvent(
    new window.KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true
    })
  );
  assert.deepEqual(
    [...selected],
    ['print-table-0-column-4', 'print-table-0-column-3']
  );
  selection.dispose();
  assert.equal(root.querySelectorAll('[data-column-choice]').length, 0);
});

test('ускоренная печать двух текстовых столбцов не ждёт исключённые изображения и не сканирует стили', async t => {
  const window = shipmentWindow(t);
  const root = groupedPrintFixture(window);
  root
    .querySelector('th:nth-child(3)')
    .classList.add(
      'excel-export-column-selected',
      'result-work__table-th_selected'
    );
  const original = root.outerHTML;
  let printed = 0;
  let ended = 0;
  window.getComputedStyle = () => {
    throw new Error('Нельзя обходить вычисленные стили');
  };
  window.print = () => {
    printed += 1;
    window.dispatchEvent(new window.Event('beforeprint'));
    const host = window.document.getElementById('in-page-print-host');

    assert.equal(host.querySelectorAll('img').length, 0);
    assert.equal(
      host.querySelectorAll(
        '.excel-export-column-selected, .result-work__table-th_selected'
      ).length,
      0
    );
    assert.equal(
      host.querySelector('table').tBodies[0].rows[0].cells.length,
      2
    );
    assert.match(
      window.document.getElementById('in-page-print-style').textContent,
      /A4 landscape/
    );
    window.dispatchEvent(new window.Event('afterprint'));
  };
  const { printTableSafely } = loadModule(
    'src/utils/print/print-html-safely.ts',
    window,
    {
      'print-js': {
        default: () => assert.fail('Старый iframe не используется')
      }
    }
  );

  await printTableSafely({
    type: 'html',
    printable: root,
    columnSelection: new Set([
      'print-table-0-column-2',
      'print-table-0-column-4'
    ]),
    onLoadingEnd: () => (ended += 1)
  });

  assert.equal(printed, 1);
  assert.equal(ended, 1);
  assert.equal(root.outerHTML, original);
  assert.equal(window.document.getElementById('in-page-print-host'), null);
});

test('контекст печати копирует текущие заголовки перед таблицей без изменения страницы и выбранных столбцов', async t => {
  const window = shipmentWindow(t);
  window.document.body.innerHTML = `
    <h3 class="page-title" data-v-page>Производственные задания по оборудованию</h3>
    <div class="resource" data-v-page>Оборудование: &lt;Станок&gt; &amp; №25<button class="no-print">Изменить</button></div>
    <div class="resource" data-v-page>Операция: <a href="/operation/1">Резка</a>, <a href="/operation/2">Сверление</a></div>
    <div class="no-print"><span class="excluded">Загрузка оборудования</span></div>
    <table id="task-table"><thead><tr><th>№</th><th>Наименование</th></tr></thead>
      <tbody><tr><td>7</td><td>Деталь</td></tr></tbody></table>`;
  const original = window.document.body.innerHTML;
  let printed = 0;
  window.print = () => {
    window.dispatchEvent(new window.Event('beforeprint'));
    const host = window.document.getElementById('in-page-print-host');
    const context = host.querySelector('.print-table-context');
    assert.equal(context.children.length, 3);
    assert.equal(context.firstElementChild.tagName, 'H3');
    assert(context.firstElementChild.hasAttribute('data-v-page'));
    assert.equal(
      context.children[1].textContent,
      'Оборудование: <Станок> & №25'
    );
    assert.equal(
      context.lastElementChild.textContent,
      'Операция: Резка, Сверление'
    );
    assert.equal(context.lastElementChild.querySelectorAll('a').length, 2);
    assert.equal(context.querySelector('button'), null);
    assert.equal(host.querySelector('.excluded'), null);
    assert.equal(context.nextElementSibling.tagName, 'TABLE');
    assert.equal(host.querySelector('tbody').textContent, 'Деталь');
    assert.equal(host.querySelector('thead').textContent, 'Наименование');
    printed++;
    window.dispatchEvent(new window.Event('afterprint'));
  };
  const { printTableSafely } = loadModule(
    'src/utils/print/print-html-safely.ts',
    window,
    { 'print-js': { default: () => assert.fail() } }
  );

  await printTableSafely({
    type: 'html',
    printable: 'task-table',
    contextSelectors: ['.page-title', '.resource', '.excluded', '.missing'],
    columnSelection: new Set(['print-table-0-column-1'])
  });

  assert.equal(printed, 1);
  assert.equal(window.document.body.innerHTML, original);
});

test('старый выбор no-print сохраняет правильные физические индексы colgroup при ускоренной печати', async t => {
  const window = shipmentWindow(t);
  const root = window.document.createElement('div');
  root.innerHTML =
    '<table><colgroup><col width="10"><col width="20"><col width="30"></colgroup><thead><tr><th class="no-print">A</th><th>B</th><th class="no-print">C</th></tr></thead><tbody><tr><td class="no-print">a</td><td>b</td><td class="no-print">c</td></tr></tbody></table>';
  window.document.body.append(root);
  window.print = () => {
    window.dispatchEvent(new window.Event('beforeprint'));
    const table = window.document.querySelector('#in-page-print-host table');

    assert.equal(table.querySelector('colgroup').children.length, 1);
    assert.equal(table.querySelector('col').getAttribute('width'), '20');
    assert.equal(table.tBodies[0].textContent, 'b');
    window.dispatchEvent(new window.Event('afterprint'));
  };
  const { printTableSafely } = loadModule(
    'src/utils/print/print-html-safely.ts',
    window,
    { 'print-js': { default: () => assert.fail() } }
  );

  await printTableSafely({ type: 'html', printable: root });
});

test('ускоренная печать восстанавливает документ и один раз сообщает ошибку системной печати', async t => {
  const window = shipmentWindow(t);
  const root = groupedPrintFixture(window);
  let errors = 0;
  let ended = 0;
  window.print = () => {
    throw new Error('Системная ошибка');
  };
  const { printTableSafely } = loadModule(
    'src/utils/print/print-html-safely.ts',
    window,
    { 'print-js': { default: () => assert.fail() } }
  );

  await printTableSafely({
    type: 'html',
    printable: root,
    columnSelection: new Set(['print-table-0-column-2']),
    onLoadingEnd: () => (ended += 1),
    onError: () => (errors += 1)
  });

  assert.equal(errors, 1);
  assert.equal(ended, 1);
  assert.equal(window.document.getElementById('in-page-print-host'), null);
});

test('ускоренная печать сообщает о неподдерживаемом встроенном браузере и сохраняет собственный обработчик', async t => {
  const window = shipmentWindow(t);
  const root = groupedPrintFixture(window);
  const messages = [];
  let unsupported = 0;
  window.print = () => {
    window.dispatchEvent(new window.Event('beforeprint'));
    window.dispatchEvent(new window.Event('afterprint'));
  };
  const { printTableSafely } = loadModule(
    'src/utils/print/print-html-safely.ts',
    window,
    {
      'print-js': { default: () => assert.fail() },
      '@/utils/helpers/show-message': {
        showMessage: (...args) => messages.push(args)
      }
    }
  );

  await printTableSafely({
    type: 'html',
    printable: root,
    columnSelection: new Set(['print-table-0-column-2'])
  });

  assert.equal(messages.length, 1);
  assert.match(messages[0][1], /не поддерживает системную печать/);
  assert.equal(window.document.getElementById('in-page-print-host'), null);

  await printTableSafely({
    type: 'html',
    printable: root,
    columnSelection: new Set(['print-table-0-column-2']),
    onUnsupported: () => (unsupported += 1)
  });

  assert.equal(messages.length, 1);
  assert.equal(unsupported, 1);
});

test('новые кнопки выбора компилируются во всех подключённых страницах и таблицах', () => {
  for (const file of [
    'src/components/ExcelExport/HtmlTablePrintControl.vue',
    'src/views/Sclad/OrderComplit/OrderComplit.vue',
    'src/views/Sclad/OrderToWay/OrderToWay.vue',
    'src/views/Sclad/ComingToSclad/ComingToSclad.vue',
    'src/views/Sclad/ConsumptionSclad/ConsumptionSclad.vue',
    'src/views/Sclad/MovementObject/MovementObject.vue',
    'src/views/ResultWork/ResultWork.vue',
    'src/views/IssueShipment/IssueShipment.vue',
    'src/views/IssueShipment/AddOrder.vue',
    'src/views/OnlineBoard/OnlineBoard.vue',
    'src/views/OnlineBoard/OnlineBoardProduction.vue',
    'src/views/OnlineBoard/OnlineBoardProductionMO.vue',
    'src/views/Production/ProductionTask/TaskByUser.vue',
    'src/views/Production/ProductionTask/TaskByTOperation.vue',
    'src/views/Production/ProductionTask/TaskByTOperationMetalloworking.vue',
    'src/components/Production/BodyEquipmentByProductionTask.vue',
    'src/components/Production/BodyUserByProductionTask.vue',
    'src/components/Production/BodyProductionResultWork.vue',
    'src/components/BaseDetal/ModalTechProcess.vue',
    'src/components/BaseDetal/ModalAddOperation.vue',
    'src/components/BaseProduct/ModalComplect.vue',
    'src/components/Assembly/ModalOperationPath.vue',
    'src/components/Metalloworking/ModalOperationPathMetaloworking.vue',
    'src/components/IssueShipment/ModalComplect.vue',
    'src/components/IssueShipment/ModalShipmentComplect.vue',
    'src/components/IssueShipment/ModalShipments.vue',
    'src/components/Sclad/IssueToPull/ModalShComlit.vue',
    'src/components/Sclad/Complect/ModalsDeficit/ModalDeficitForObject.vue',
    'src/components/Sclad/Complect/ModalsDeficit/ModalDeepDeficitForObject.vue',
    'src/components/ResultWork/ResultWorkTable.vue',
    'src/components/Production/TableEquipmentByProductionTask.vue',
    'src/components/Production/TableUserByProductionTask.vue',
    'src/components/Production/TableProductionResultWork.vue',
    'src/components/OnlineBoard/OperationTable.vue',
    'src/components/OnlineBoard/OperationTableProduction.vue',
    'src/components/OnlineBoard/OperationTableProductionMO.vue',
    'src/components/ProductionTask/ExecutiveContent.vue',
    'src/components/ProductionTask/ExecutiveTableNew.vue',
    'src/components/Assembly/TableAssemblyOrders.vue',
    'src/components/Specification/TableSpecification.vue',
    'src/components/IssueShipment/ShipmentsTable.vue',
    'src/components/IssueShipment/ShipmentsIssueTable.vue',
    'src/components/Sclad/ComingToSclad/UpComingTable.vue',
    'src/components/Sclad/Complect/ModalsDeficit/DeficitComplectationTable.vue',
    'src/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue'
  ]) {
    const filename = fileURLToPath(new URL(`../${file}`, import.meta.url));
    const { descriptor } = parse(sourceOf(file), { filename });
    const script = compileScript(descriptor, {
      id: file,
      fs: {
        fileExists: existsSync,
        readFile: path => readFileSync(path, 'utf8')
      }
    });
    const result = compileTemplate({
      source: descriptor.template.content,
      filename,
      id: file,
      compilerOptions: { bindingMetadata: script.bindings }
    });

    assert.deepEqual(result.errors, [], file);
  }
});

test('штатные ключи Excel выбирают физические ячейки независимо от подписи и порядка списка', t => {
  const window = shipmentWindow(t);
  const root = groupedPrintFixture(window);
  const { getHtmlPrintColumnSelection, filterHtmlTableColumns } = loadModule(
    'src/utils/print/html-table-columns.ts',
    window
  );
  const headers = root.querySelectorAll('thead th');

  headers[1].dataset.excelColumn = 'image';
  headers[2].dataset.excelColumn = 'name';
  headers[5].dataset.excelColumn = 'oneItemTime';
  headers[6].dataset.columnSelectKey = 'batchTime';
  const original = root.outerHTML;
  const selected = getHtmlPrintColumnSelection(
    root,
    new Set(['batchTime', 'name'])
  );

  assert.deepEqual(
    [...selected],
    ['print-table-0-column-2', 'print-table-0-column-4']
  );
  assert.equal(root.outerHTML, original);
  const copy = root.cloneNode(true);

  filterHtmlTableColumns(copy, selected);
  assert.equal(
    copy.querySelector('table').tBodies[0].rows[0].cells[1].textContent,
    '20'
  );
  assert.equal(copy.querySelector('img'), null);
  assert.equal(
    copy.querySelector('table').tHead.rows[0].cells[1].textContent,
    'За партию'
  );
  assert.equal(root.outerHTML, original);
});

test('объединённый заголовок со штатным ключом сохраняет все свои физические ячейки', t => {
  const window = shipmentWindow(t);
  const root = window.document.createElement('div');

  root.innerHTML =
    '<table><thead><tr><th data-excel-column="name" colspan="2">Наименование</th><th data-excel-column="count">Количество</th></tr></thead><tbody><tr><td>Вал</td><td>Примечание</td><td>12</td></tr></tbody></table>';
  const { getHtmlPrintColumnSelection, filterHtmlTableColumns } = loadModule(
    'src/utils/print/html-table-columns.ts',
    window
  );
  const selected = getHtmlPrintColumnSelection(root, new Set(['name']));

  assert.deepEqual(
    [...selected],
    ['print-table-0-column-0', 'print-table-0-column-1']
  );
  filterHtmlTableColumns(root, selected);
  assert.equal(root.querySelector('th').colSpan, 2);
  assert.deepEqual(
    Array.from(root.querySelectorAll('td'), cell => cell.textContent),
    ['Вал', 'Примечание']
  );
});

test('неизвестный ключ Excel не угадывается по подписи и не включает чужой столбец', t => {
  const window = shipmentWindow(t);
  const root = groupedPrintFixture(window);
  const { getHtmlPrintColumnSelection } = loadModule(
    'src/utils/print/html-table-columns.ts',
    window
  );

  assert.equal(
    getHtmlPrintColumnSelection(root, new Set(['Наименование'])).size,
    0
  );
});

test('карточка операции печатает выбранное поле вне таблицы и скрывает остальные поля и ресурсы', async t => {
  const window = shipmentWindow(t);
  const root = window.document.createElement('div');

  root.innerHTML = `<h3>Операция</h3><div data-print-field="operation">Токарная</div>
    <div data-print-field="preTime">10 минут</div>
    <div data-print-field="equipment"><table><thead><tr><th data-excel-column="equipment">Оборудование</th></tr></thead><tbody><tr><td>Станок</td></tr></tbody></table></div>`;
  window.document.body.append(root);
  const original = root.outerHTML;
  const { getHtmlPrintColumnSelection } = loadModule(
    'src/utils/print/html-table-columns.ts',
    window
  );
  const { printTableSafely } = loadModule(
    'src/utils/print/print-html-safely.ts',
    window,
    {
      'print-js': { default: () => assert.fail('Не нужен старый iframe') }
    }
  );
  let printed = 0;

  window.print = () => {
    printed += 1;
    window.dispatchEvent(new window.Event('beforeprint'));
  };
  await printTableSafely({
    type: 'html',
    printable: root,
    columnSelection: getHtmlPrintColumnSelection(root, new Set(['preTime']))
  });
  const host = window.document.getElementById('in-page-print-host');

  assert.equal(printed, 1);
  assert.equal(
    host.querySelector('[data-print-field="preTime"]').textContent,
    '10 минут'
  );
  assert.equal(host.querySelector('[data-print-field="operation"]'), null);
  assert.equal(host.querySelector('table'), null);
  assert.equal(root.outerHTML, original);
  window.dispatchEvent(new window.Event('afterprint'));
});

/** Возвращает настоящие Vue-файлы для аудита всех пар кнопок, а не только известных страниц. @returns {string[]} */
function vueFiles(relative = 'src') {
  return readdirSync(new URL(`../${relative}/`, import.meta.url), {
    withFileTypes: true
  }).flatMap(entry =>
    entry.isDirectory()
      ? vueFiles(`${relative}/${entry.name}`)
      : entry.name.endsWith('.vue')
        ? [`${relative}/${entry.name}`]
        : []
  );
}

test('каждая панель имеет отдельный постоянный ключ, а общие обёртки передают его', () => {
  const keys = new Set();
  let count = 0;

  for (const file of vueFiles()) {
    const { descriptor } = parse(sourceOf(file));
    if (!descriptor.template) continue;

    /** Проверяет все ветви шаблона, включая скрытые и повторяемые панели. @returns {void} */
    const visit = node => {
      if (
        [
          'TableExcelExportControl',
          'HtmlTablePrintControl',
          'ExportTable'
        ].includes(node.tag)
      ) {
        const managed =
          file === 'src/components/ExcelExport/TableExcelExportControl.vue' ||
          (file === 'src/views/Sclad/IssueToPull/IssueToPull.vue' &&
            node.tag === 'ExportTable');
        if (!managed) {
          const prop = node.props.find(
            item =>
              item.name === 'selection-key' ||
              item.arg?.content === 'selection-key'
          );
          assert.ok(prop, `Missing selection key: ${file}`);
          const key = prop.value?.content ?? prop.exp?.content;
          if (file !== 'src/components/ExcelExport/HtmlTablePrintControl.vue') {
            assert.ok(!keys.has(key), `Shared selection key: ${key}`);
            keys.add(key);
            count++;
          } else assert.equal(key, 'props.selectionKey');
        }
      }
      (node.children || []).forEach(visit);
    };

    visit(baseParse(descriptor.template.content));
  }

  assert.ok(count > 80, 'Проверяются панели всех страниц, а не только CRM');
});

test('во всех парах печать использует тот же список Excel и тот же способ открытия без новых групп', () => {
  let pairs = 0;

  for (const file of vueFiles()) {
    const source = sourceOf(file);

    if (!source.includes('HtmlTablePrintControl')) continue;
    const { descriptor } = parse(source);

    /** Читает значение существующего атрибута из исходного шаблона. @returns {string | undefined} */
    const prop = (node, name) => {
      const attribute = node.props.find(
        item => item.name === name || item.arg?.content === name
      );

      return attribute
        ? (
            attribute.value?.content ??
            attribute.exp?.content ??
            'true'
          ).replace(/\s+/g, '')
        : undefined;
    };

    /** Проверяет каждую соседнюю пару штатных кнопок. @returns {void} */
    const visit = node => {
      const children = node.children ?? [];

      children.forEach((child, index) => {
        if (child.tag === 'HtmlTablePrintControl') {
          const sibling = children
            .slice(index + 1)
            .find(item => item.type === 1);

          if (sibling?.tag === 'TableExcelExportControl') {
            pairs += 1;
            assert.ok(prop(sibling, 'column-definitions'), file);
            for (const name of [
              'column-definitions',
              'right-modal',
              'side-panel-target',
              'side-panel-container'
            ]) {
              assert.equal(
                prop(child, name),
                prop(sibling, name),
                `${file}: ${name}`
              );
            }
          }
        }

        visit(child);
      });
    };

    visit(baseParse(descriptor.template.content));
  }

  // Основная ветка убрала отдельную таблицу старых операций из ПЗ сотрудников.
  assert.equal(pairs, 28);
  const source = sourceOf(
    'src/components/ExcelExport/HtmlTablePrintControl.vue'
  );

  assert.match(source, /props\.columnDefinitions \?\? fallbackColumns\.value/);
  assert.match(source, /if \(!isOpen \|\| props\.columnDefinitions\) return/);
  assert.match(source, /:column-definitions="columns"/);
});

/** Извлекает и исполняет реальное локальное объявление функции с изолированными зависимостями. @returns {Function} */
function actualFunction(source, name, context) {
  const ast = ts.createSourceFile(
    'print.ts',
    source,
    ts.ScriptTarget.Latest,
    true
  );
  let declaration;

  /** Находит объявление без замены его реализации тестовой копией. @returns {void} */
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(ast) === name)
      declaration = node;
    ts.forEachChild(node, visit);
  }

  visit(ast);
  assert.ok(declaration, name);
  const { outputText } = ts.transpileModule(
    `const ${declaration.getText(ast)}; export { ${name} };`,
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS
      }
    }
  );
  const exports = {};

  runInNewContext(outputText, { exports, ...context });

  return exports[name];
}

test('Выдать в работу: печать повторяет список Excel и сохраняет ранее выбранные столбцы', async t => {
  const window = shipmentWindow(t);
  const { descriptor } = parse(
    sourceOf('src/views/Sclad/IssueToPull/IssueToPull.vue')
  );
  const fields = Object.keys(
    WarehouseShipmentExcelExportColumnDefinitions
  ).slice(0, 3);

  window.document.body.innerHTML = `<table id="tableshipments"><thead><tr>${[
    ...fields
  ]
    .reverse()
    .map(field => `<th data-excel-column="${field}">Экранная подпись</th>`)
    .join('')}</tr></thead></table>`;
  const original = window.document.body.innerHTML;
  const printColumns = { value: [] };
  const selectedPrintColumns = { value: new Set() };
  const isPrintSelectionOpen = { value: false };
  let closedExcel = 0;
  const open = actualFunction(
    descriptor.scriptSetup.content,
    'openPrintSelection',
    {
      document: window.document,
      WarehouseShipmentExcelExportColumnDefinitions,
      excelExportControlRef: {
        value: { closeColumnSelection: () => (closedExcel += 1) }
      },
      printColumns,
      selectedPrintColumns,
      isPrintSelectionOpen,
      getAvailablePrintColumnFields: () =>
        printColumns.value.map(column => column.field),
      readStoredPrintColumns: available => {
        assert.deepEqual(Array.from(available), fields);

        return new Set([fields[1]]);
      },
      nextTick: async () => {
        // Пользователь закрыл панель до установки наблюдателей разметки.
        isPrintSelectionOpen.value = false;
      }
    }
  );

  await open();
  assert.equal(closedExcel, 1);
  assert.deepEqual(
    Array.from(printColumns.value, column => ({ ...column })),
    fields.map(field => ({
      field,
      label: WarehouseShipmentExcelExportColumnDefinitions[field].header
    }))
  );
  assert.deepEqual([...selectedPrintColumns.value], [fields[1]]);
  assert.equal(window.document.body.innerHTML, original);
  assert.match(
    descriptor.template.content,
    /#title>Выбор столбцов<\/template>/
  );
});

test('Заказано/в пути: без отметок печатаются загруженные заказы, с отметкой — только выбранный', async () => {
  const { descriptor } = parse(
    sourceOf('src/views/Sclad/OrderToWay/OrderToWay.vue')
  );
  const orders = [{ id: 1 }, { id: 2 }];
  const state = { selectedIds: [] };
  const calls = [];
  const print = actualFunction(descriptor.scriptSetup.content, 'handlePrint', {
    state,
    getStockOrders: { value: orders },
    printOrders: async (...args) => calls.push(args)
  });
  const selectedColumns = new Set(['order', 'sum']);

  await print(selectedColumns);
  assert.deepEqual(
    Array.from(calls[0][0], item => item.id),
    [1, 2]
  );
  assert.equal(calls[0][1], selectedColumns);
  assert.equal(calls[0][2].size, 0);
  state.selectedIds = [2];
  await print(selectedColumns);
  assert.deepEqual(
    Array.from(calls[1][0], item => item.id),
    [2]
  );
  assert.deepEqual([...calls[1][2]], [2]);
  assert.deepEqual(orders, [{ id: 1 }, { id: 2 }]);
  const template = baseParse(descriptor.template.content);
  let printNode;

  /** Находит кнопку печати, чтобы проверить доступность без выбранных строк. @returns {void} */
  function visit(node) {
    if (node.tag === 'HtmlTablePrintControl') printNode = node;
    (node.children ?? []).forEach(visit);
  }

  visit(template);
  assert.equal(
    printNode.props.find(item => item.arg?.content === 'disabled').exp.content,
    'stateTable.loader || stateTable.isErrorFetch'
  );
});

test('Заказано/в пути: поставки компаний тоже соблюдают отметки и печатают только выбранные столбцы', async t => {
  const window = shipmentWindow(t);
  const deliveries = [
    { id: 11, name: 'Компания 1', numberOrder: 'D-11', sum: 100 },
    { id: 12, name: 'Компания 2', numberOrder: 'D-12', sum: 200 }
  ];
  const original = JSON.stringify(deliveries);
  const state = { type: 3 };
  const captured = [];
  const print = actualFunction(
    sourceOf(
      'src/components/Sclad/OrderToWay/extensions/use-order-to-way-table.ts'
    ),
    'printOrders',
    {
      state,
      document: window.document,
      getAllDeliveries: { value: deliveries },
      getItemByDelivery: item => ({ ...item }),
      getStockOrdersToWay: items => items,
      $tt: key => key,
      getLocalDate: value => value,
      createJsonPrintTable: configuration => {
        captured.push(configuration);

        return window.document.createElement('table');
      },
      printTableSafely: async () => {}
    }
  );

  await print([], new Set(['order', 'sum']), new Set([12]));
  assert.deepEqual(
    Array.from(captured[0].rows, item => item.numberOrder),
    ['D-12']
  );
  assert.deepEqual(
    Array.from(captured[0].columns, column => column.field),
    ['numberOrder', 'sum']
  );
  await print([], new Set(['provider']), new Set());
  assert.deepEqual(
    Array.from(captured[1].rows, item => item.type),
    ['Компания 1', 'Компания 2']
  );
  assert.deepEqual(
    Array.from(captured[1].columns, column => column.field),
    ['type']
  );
  state.type = 1;
  await print(
    [{ id: 31, numberOrder: 'S-31' }],
    new Set(['order']),
    new Set([31])
  );
  assert.deepEqual(
    Array.from(captured[2].rows, item => item.numberOrder),
    ['S-31']
  );
  assert.equal(JSON.stringify(deliveries), original);
});
