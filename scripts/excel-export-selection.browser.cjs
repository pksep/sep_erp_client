const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
/** Проверяет реальные Vue/YUI-компоненты на локальном Vite без входа и записи данных. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1400, height: 950 }
    });
    page.on('pageerror', e => console.log('ERROR', e.message));
    await page.route('**/erp398-column-check', route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html><body><div id="check" style="margin-top:850px"></div></body></html>'
      })
    );
    await page.goto('http://127.0.0.1:8180/erp398-column-check');
    await page.evaluate(async definitionName => {
      const source = await (await fetch('/src/main.ts')).text();
      const dep = name =>
        source.match(
          new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
        )[1];
      const { createApp, h, ref, nextTick } = await import(dep('vue'));
      const { createPinia } = await import(dep('pinia'));
      const { default: yui } = await import(dep('@pksep_yui'));
      const { default: i18n } = await import('/src/langs/config.js');
      const { default: Control } = await import(
        '/src/components/ExcelExport/TableExcelExportControl.vue'
      );
      const controlSource = await (
        await fetch('/src/views/Sclad/DeficitIzd/DeficitIzd.vue')
      ).text();
      const schema = await import(
        controlSource.match(/"([^" ]*\/@pksep_zod-shared\.js\?v=[a-f0-9]+)"/)[1]
      );
      window.selection = [];
      const definitions = (schema.default || schema)[definitionName];
      window.expected = Object.keys(definitions);
      const app = createApp({
        render: () =>
          h(Control, {
            columnDefinitions: definitions,
            createRequest: columns => {
              window.exported = columns;
              return {
                reportType: 'warehouse.product-deficit-list',
                columns,
                filters: {}
              };
            },
            onSelectionChange: columns => {
              window.selection = [...columns];
            }
          })
      });
      app.use(createPinia()).use(i18n).use(yui).mount('#check');
      // Проверяем также старые экраны, которые напрямую передают Set в ExportTable.
      window.mountPresetSelection = async () => {
        app.unmount();
        const { default: ExportTable } = await import(
          '/src/UI/ExportTable/ExportTable.vue'
        );
        const selected = ref(new Set(Object.keys(definitions)));
        window.replaceSelection = async keys => {
          selected.value = new Set(keys);
          await nextTick();
        };
        const directApp = createApp({
          render: () =>
            h(ExportTable, {
              type: 'excel',
              dataTestid: 'Direct',
              checkColumns: selected.value,
              columns: Object.entries(definitions).map(
                ([field, definition]) => ({ field, label: definition.header })
              ),
              onUnmountSelect: columns => {
                selected.value = columns;
                window.selection = [...columns];
              }
            })
        });
        directApp.use(createPinia()).use(i18n).use(yui).mount('#check');
      };
      const style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = '/node_modules/@pksep/yui/dist/style.css';
      document.head.append(style);
    }, process.argv[2] || 'ProductDeficitExcelExportColumnDefinitions');
    await page.getByTestId('TableExcelExport-Button').click();
    if (
      process.argv[2] ===
      'MetalloworkingComplectationExcelExportColumnDefinitions'
    ) {
      // Эталон — заголовки основной таблицы, а не второй список экспортных ключей.
      const readSource = path =>
        readFileSync(resolve(__dirname, '..', path), 'utf8');
      const table = readSource(
        'src/components/Sclad/ComplectMetalloworking/ComplectMetalloworkingTable.vue'
      );
      const head = table.split('<template #head>')[1].split('</template>')[0];
      const tableColumns = [
        ...new Set(
          [...head.matchAll(/selectedColumns\.has\(\s*'([^']+)'\s*\)/g)].map(
            match => (match[1] === 'material' ? 'workpiece' : match[1])
          )
        )
      ];
      assert.ok(tableColumns.length > 0);
      const excelColumns = await page.evaluate(() => window.expected);
      const tableOnlyColumns = new Set([
        'calculatedStartTimeDelay',
        'productionDelay'
      ]);
      const excelOnlyColumns = new Set(['childrenCalculateNeedsTime']);
      assert.deepEqual(
        excelColumns.filter(column => !excelOnlyColumns.has(column)).sort(),
        tableColumns.filter(column => !tableOnlyColumns.has(column)).sort()
      );
      const screen = readSource(
        'src/views/Sclad/ComplectMetall/ComplectMetall.vue'
      );
      assert.match(screen, /Столбцы для печати/);
      assert.match(screen, /const unmountPrint = \(\): void =>/);
      assert(
        screen.indexOf('Столбцы для печати') <
          screen.indexOf('<TableExcelExportControl'),
        'printing is placed before Excel export'
      );
      console.log(
        'PASS: canary table-only columns isolated / printing restored before Excel'
      );
    }
    const rows = page
      .locator('tr')
      .filter({ has: page.getByTestId('Checkbox-Element') });
    console.log('rows', await rows.count());
    const row = rows.nth(1);
    await row.locator('td').last().click();
    console.log('label click', await page.evaluate(() => window.selection));
    await row.getByTestId('Checkbox-Element').click({ force: true });
    console.log('input click', await page.evaluate(() => window.selection));
    await row.locator('label').click();
    console.log(
      'checkbox label click',
      await page.evaluate(() => window.selection)
    );
    await page.getByTestId('Checkbox-AllItems').click({ force: true });
    await rows.nth(2).locator('td').last().click();
    await rows.nth(2).locator('td').last().click();
    console.log('reselected', await page.evaluate(() => window.selection));
    assert.deepEqual(
      await page.evaluate(() => window.selection),
      await page.evaluate(() => window.expected)
    );
    // Capture the actual request constructor without creating a real export job.
    await page.route('**/excel-exports', route =>
      route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: '{"message":"isolated test"}'
      })
    );
    await page.getByTestId('TableExcelExport-ExportButton').click();
    assert.deepEqual(
      await page.evaluate(() => window.exported),
      await page.evaluate(() => window.expected)
    );
    if ((await page.evaluate(() => window.expected)).includes('image')) {
      const imageRow = rows.filter({ hasText: 'Изображение' });
      await imageRow.getByTestId('Checkbox-Element').click({ force: true });
      assert.equal(
        (await page.evaluate(() => window.selection)).includes('image'),
        false
      );
      await imageRow.getByTestId('Checkbox-Element').click({ force: true });
      assert.deepEqual(
        await page.evaluate(() => window.selection),
        await page.evaluate(() => window.expected)
      );
    }
    console.log('PASS: row / checkbox / label / reselect / request order');
    assert.equal(await page.getByTestId('Checkbox-AllItems').isChecked(), true);
    // Успешная очередь и скачивание подменены; проверяется жизненный цикл панели.
    const isZip = process.argv[3] === '--zip';
    const fileName = isZip ? 'Результаты_работы.zip' : 'export.xlsx';
    await page.route('**/excel-exports', route =>
      route.fulfill({ json: { id: 'ui-smoke', status: 'queued' } })
    );
    await page.route('**/excel-exports/status/ui-smoke', route =>
      route.fulfill({
        json: {
          id: 'ui-smoke',
          status: 'completed',
          rowCount: isZip ? 2001 : 1
        }
      })
    );
    await page.route('**/excel-exports/download/ui-smoke', route =>
      route.fulfill({
        contentType: isZip ? 'application/zip' : 'application/octet-stream',
        headers: {
          'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`
        },
        body: 'UI lifecycle fixture'
      })
    );
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('TableExcelExport-ExportButton').click()
    ]);
    assert.equal(download.suggestedFilename(), fileName);
    console.log(`PASS: server download filename preserved (${fileName})`);
    await page
      .getByTestId('TableExcelExport-Aside')
      .waitFor({ state: 'hidden' });
    await page.getByTestId('TableExcelExport-Button').click();
    assert.deepEqual(await page.evaluate(() => window.selection), []);
    assert.equal(
      await page.getByTestId('Checkbox-AllItems').isChecked(),
      false
    );
    assert.equal(
      await page
        .locator('input[data-testid="Checkbox-Element"]:checked')
        .count(),
      0
    );
    await page.getByTestId('Checkbox-AllItems').click({ force: true });
    await page.getByTestId('TableExcelExport-Buttons-Cancel').click();
    await page
      .getByTestId('TableExcelExport-Aside')
      .waitFor({ state: 'hidden' });
    await page.getByTestId('TableExcelExport-Button').click();
    assert.deepEqual(await page.evaluate(() => window.selection), []);
    assert.equal(
      await page.getByTestId('Checkbox-AllItems').isChecked(),
      false
    );
    console.log(
      'PASS: download / reopen / cancel / reopen clears all selection'
    );
    await page.evaluate(() => window.mountPresetSelection());
    assert.equal(await page.getByTestId('Checkbox-AllItems').isChecked(), true);
    await page.evaluate(() => window.replaceSelection([]));
    assert.equal(
      await page.getByTestId('Checkbox-AllItems').isChecked(),
      false
    );
    assert.equal(
      await page
        .locator('input[data-testid="Checkbox-Element"]:checked')
        .count(),
      0
    );
    await page.getByTestId('Checkbox-AllItems').click({ force: true });
    assert.equal(await page.getByTestId('Checkbox-AllItems').isChecked(), true);
    await page.getByTestId('Direct-Buttons-Cancel').click();
    assert.deepEqual(await page.evaluate(() => window.selection), []);
    console.log(
      'PASS: initial full selection / external reset / direct cancel'
    );
    const highlightResults = await page.evaluate(async () => {
      // Реальные scoped-стили всех таблиц экспорта, без запросов бизнес-данных.
      const tables = [
        ['/src/views/Assembly/Assembly.vue', 'assembly__table-checked'],
        [
          '/src/views/Sclad/AssemblySclad/AssemblySclad.vue',
          'assembly__table-checked'
        ],
        [
          '/src/components/Assembly/TableOperation.vue',
          'table-operation__th-checked'
        ],
        [
          '/src/components/Metalloworking/MetalloworkingTable.vue',
          'metalloworking-table__th_selected'
        ],
        [
          '/src/components/Metalloworking/TableOperation.vue',
          'table-operation-new__th_selected'
        ],
        [
          '/src/components/Sclad/MetalloworkingSclad/MetalloworkingScladTable.vue',
          'metalloworking-sclad-table__th_selected'
        ],
        [
          '/src/components/Sclad/ComplectMetalloworking/ComplectMetalloworkingTable.vue',
          'complect-metalloworking-table__th_selected'
        ],
        [
          '/src/components/ResultWork/ResultWorkTable.vue',
          'result-work__table-th_selected'
        ],
        [
          '/src/components/Sclad/DeficitIzd/DeficitIzdTable.vue',
          'deficit-izd-table__th_selected'
        ],
        [
          '/src/components/Sclad/DeficitCbed/DeficitCbedTable.vue',
          'deficit-cbed-table__th_selected'
        ],
        [
          '/src/components/Sclad/DeficitDetal/DeficitDetalTable.vue',
          'deficit-detal-table__th_selected'
        ],
        [
          '/src/components/Sclad/DeficitMaterial/DeficitMaterialTable.vue',
          'deficit-material-table__th_selected'
        ]
      ];
      const results = [];
      for (const [path, className] of tables) {
        const { default: component } = await import(path);
        const scope = component.__scopeId;
        const host = document.createElement('div');
        host.style.setProperty('--table-surface-accent', 'rgb(11, 22, 33)');
        host.innerHTML = `<div ${scope} class="assembly-table assembly-table-operation"><table><tr><th ${scope} class="${className}">Header</th></tr></table></div>`;
        document.body.append(host);
        const header = host.querySelector('th');
        const selected = getComputedStyle(header).backgroundColor;
        header.classList.remove(className);
        const cleared = getComputedStyle(header).backgroundColor;
        results.push({ path, selected, cleared });
        host.remove();
      }
      return results;
    });
    for (const result of highlightResults) {
      assert.equal(result.selected, 'rgb(11, 22, 33)', result.path);
      assert.notEqual(result.cleared, result.selected, result.path);
    }
    console.log(
      'PASS: identical highlight and reset styles on 12 export tables'
    );
    const layout = await page.evaluate(async () => {
      const { default: Cbed } = await import(
        '/src/views/Sclad/DeficitCbed/DeficitCbed.vue'
      );
      const scope = Cbed.__scopeId;
      const host = document.createElement('div');
      host.innerHTML = `<div ${scope} class="deficit-cbed__with-filters"><div ${scope} class="deficit-cbed__order-filter">Filter</div><div ${scope} class="deficit-cbed__filters">Filters</div><section ${scope} class="deficit-cbed__section"><div style="height:350px;width:4000px">Table</div></section><div ${scope} class="deficit-cbed__footer" style="height:40px">Actions</div></div>`;
      document.body.append(host);
      const container = host.firstElementChild,
        section = host.querySelector('section');
      const gap = () =>
        Math.round(
          container.getBoundingClientRect().right -
            section.getBoundingClientRect().right
        );
      const before = gap(),
        height = section.getBoundingClientRect().height;
      const panel = document.createElement('div');
      panel.className =
        'table-excel-export-control__column-selection_side-panel';
      container.append(panel);
      const opened = gap(),
        heightOpened = section.getBoundingClientRect().height;
      panel.remove();
      return { before, opened, closed: gap(), height, heightOpened };
    });
    assert.deepEqual(
      [layout.before, layout.opened, layout.closed],
      [0, 322, 0]
    );
    assert.equal(layout.height, layout.heightOpened);
    console.log('PASS: Cbed layout closed/open/closed', layout);
  } finally {
    await browser.close();
  }
}
main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
