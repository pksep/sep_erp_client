import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { JSDOM } from 'jsdom';
import { compileTemplate, parse } from '@vue/compiler-sfc';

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
    HTMLIFrameElement: window.HTMLIFrameElement,
    Element: window.Element,
    MutationObserver: window.MutationObserver,
    performance: { now: () => 1000 },
    require: name => {
      assert.ok(name in dependencies, `Unexpected dependency: ${name}`);

      return dependencies[name];
    },
    ...globals
  });

  return exports;
}

const fields = [
  'order',
  'article',
  ...Array.from({ length: 19 }, (_, index) => `field-${index}`),
  'quantity',
  'done',
  'remaining'
];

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
        window: { localStorage: { getItem: () => stored } }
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
