const { chromium } = require('playwright');
const assert = require('node:assert/strict');

const layouts = {
  IssueToPull: {
    prefix: 'WarehouseShipment',
    layout: 'issue-to-pull__export-layout',
    table: 'shipments-table-block__table-wrapper',
    footer: 'action-btns',
    filters: '.shipments_filter'
  },
  OrderComplit: {
    prefix: 'ShippedOrder',
    layout: 'order-complect__content',
    table: 'order-complect__table-wrapper',
    footer: 'order-complect__buttons',
    filters: '.order-complect__calendar'
  },
  ConsumptionSclad: {
    prefix: 'WarehouseConsumption',
    layout: 'consumption-sclad__content',
    table: 'consumption-sclad__table-wrapper',
    footer: 'consumption-sclad__buttons',
    filters: '.consumption-sclad__filters'
  },
  OrderToWay: {
    prefix: 'OrderToWay',
    layout: 'order-to-way__content',
    table: 'order-to-way__table-wrapper',
    footer: 'order-to-way__buttons',
    filters: '.order-to-way__calendar'
  },
  ComingToSclad: {
    prefix: 'WarehouseReceipt',
    layout: 'coming-to-sclad__content',
    table: 'coming-to-sclad__table-wrapper',
    footer: 'coming-to-sclad__buttons',
    filters: '.coming-to-sclad__filters'
  },
  MovementObject: {
    prefix: 'MovementObject',
    layout: 'movement-object__table-section',
    table: 'movement-object__section',
    footer: 'movement-object__buttons',
    filters: '.movement-object__filters'
  }
};
const shared = require('@pksep/zod-shared');
const cases = [
  ['IssueToPull/IssueToPull', 'IssueToPull', 'warehouse.shipment-list'],
  ['OrderComplit/OrderComplit', 'OrderComplit', 'warehouse.shipped-order-list'],
  [
    'ConsumptionSclad/ConsumptionSclad',
    'ConsumptionSclad',
    'warehouse.consumption-list'
  ],
  ['OrderToWay/OrderToWay', 'OrderToWay', 'warehouse.order-to-way-list'],
  ['ComingToSclad/ComingToSclad', 'ComingToSclad', 'warehouse.receipt-list'],
  [
    'MovementObject/MovementObject',
    'MovementObject',
    'warehouse.movement-object-list'
  ]
];

/** Монтирует настоящие страницы с Vue/YUI, но не обращается к данным пользователя. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const [component, id, reportType] of cases) {
      const page = await browser.newPage({
        viewport: { width: 1366, height: 768 }
      });
      const errors = [];
      const requests = [];
      let complete = false;
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/erp398-warehouse-check', route =>
        route.fulfill({
          contentType: 'text/html',
          body: '<html lang="ru"><head><style>body{margin:0}#check{margin:55px 15px 15px 250px;min-width:0}</style></head><body><div id="app"><div id="check"></div></div></body></html>'
        })
      );
      await page.route('**/*', async route => {
        const path = new URL(route.request().url()).pathname;
        if (!path.startsWith('/dev-erp-api/') && !path.startsWith('/api/'))
          return route.fallback();
        if (path.endsWith('/excel-exports')) {
          requests.push(route.request().postDataJSON());
          return route.fulfill({ json: { id: 'test', status: 'queued' } });
        }
        if (path.includes('/excel-exports/status/'))
          return route.fulfill({
            json: {
              id: 'test',
              status: complete ? 'completed' : 'processing',
              rowCount: 0
            }
          });
        if (path.includes('/excel-exports/download/'))
          return route.fulfill({
            contentType:
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            headers: {
              'content-disposition': 'attachment; filename="warehouse.xlsx"'
            },
            body: 'test download'
          });
        const emptyPage = {
          count: 0,
          rows: [],
          resultProductionTime: {
            totalTime: 0,
            assembleTime: 0,
            metaloworkingTime: 0
          }
        };
        return route.fulfill({
          json: /pagination|expenditure|movement-object|waybill/.test(path)
            ? emptyPage
            : []
        });
      });
      await page.goto('http://127.0.0.1:8180/erp398-warehouse-check');
      await page.evaluate(async component => {
        const source = await (await fetch('/src/main.ts')).text();
        const dep = name =>
          source.match(
            new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
          )[1];
        const { createApp, h } = await import(dep('vue'));
        const { createPinia } = await import(dep('pinia'));
        const { default: yui } = await import(dep('@pksep_yui'));
        const { default: i18n } = await import('/src/langs/config.js');
        const routerSource = await (await fetch('/src/router/index.ts')).text();
        const routerUrl = routerSource.match(
          /"([^" ]*\/vue-router\.js\?v=[a-f0-9]+)"/
        )[1];
        const { createRouter, createMemoryHistory } = await import(routerUrl);
        const router = createRouter({
          history: createMemoryHistory(),
          routes: [
            { path: '/:pathMatch(.*)*', component: { render: () => null } }
          ]
        });
        await router.push('/');
        const { default: Page } = await import(
          `/src/views/Sclad/${component}.vue`
        );
        const { default: Loader } = await import('/src/UI/Loader.vue');
        const app = createApp({
          render: () =>
            h(Page, {
              q: 'Excel-проверка',
              rangeStart: '2026-09-01',
              rangeEnd: '2026-09-07'
            })
        });
        window.componentErrors = [];
        app.config.errorHandler = error =>
          window.componentErrors.push(error.message);
        app.config.globalProperties.$tt = (...args) => i18n.global.t(...args);
        app.component('Loader', Loader);
        app.use(createPinia()).use(i18n).use(yui).use(router).mount('#check');
        const stylesheet = document.createElement('link');
        stylesheet.rel = 'stylesheet';
        stylesheet.href = '/node_modules/@pksep/yui/dist/style.css';
        document.head.append(stylesheet);
        // Загружаем общие стили и шрифт ERP, а не только scoped-стили страниц.
        await import('/node_modules/@fontsource-variable/inter/index.css');
        await import('/src/assets/style/style.css');
        await import('/src/App.vue?vue&type=style&index=1&lang.css');
      }, component);

      const config = layouts[id];
      const keys = Object.keys(
        shared[config.prefix + 'ExcelExportColumnDefinitions']
      );
      const button = page.getByTestId(`${id}-ExcelExport-Button`);
      const panel = page.getByTestId(`${id}-ExcelExport-Aside`);
      const exportButton = page.getByTestId(`${id}-ExcelExport-ExportButton`);
      const cancel = page.getByTestId(`${id}-ExcelExport-Buttons-Cancel`);
      const rows = page.locator(`[data-testid^="${id}-ExcelExport-TbodyRow"]`);
      const table = page.locator('.' + config.table);
      const footer = page.locator('.' + config.footer);
      const filters = page.locator(config.filters);
      await button.waitFor({ state: 'visible', timeout: 30000 });
      await page.waitForFunction(
        id =>
          !document.querySelector(`[data-testid="${id}-ExcelExport-Button"]`)
            ?.disabled,
        id
      );
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      assert.deepEqual(
        await page.evaluate(() => window.componentErrors),
        [],
        id
      );
      assert.equal(await button.locator('svg').count(), 0);
      const before = await table.boundingBox();
      const footerBefore = await footer.boundingBox();
      const filtersBefore = await filters.boundingBox();
      if (id === 'IssueToPull') {
        const footerStyle = await footer.evaluate(el => {
          const style = getComputedStyle(el);
          return {
            background: style.backgroundColor,
            shadow: style.boxShadow,
            padding: style.padding
          };
        });
        assert.deepEqual(footerStyle, {
          background: 'rgba(0, 0, 0, 0)',
          shadow: 'none',
          padding: '0px'
        });
        assert.equal(
          footerBefore.height,
          40,
          'Действия под таблицей, как в /issueshipment'
        );
        assert(
          Math.abs(footerBefore.y - before.y - before.height - 10) <= 2,
          'Отступ до кнопок 10 px'
        );
      }
      await button.click();
      await panel.waitFor();
      await page.waitForTimeout(400);
      assert.equal(
        requests.length,
        0,
        id + ': первый клик только открывает панель'
      );
      assert(
        await exportButton.isDisabled(),
        id + ': пустой выбор нельзя экспортировать'
      );
      const opened = await table.boundingBox();
      const panelBox = await panel.boundingBox();
      const footerBox = await footer.boundingBox();
      const near = (actual, expected, message) =>
        assert(
          Math.abs(actual - expected) <= 2,
          `${id}: ${message}: ${actual} != ${expected}`
        );
      near(opened.height, before.height, 'высота таблицы');
      near(opened.y, before.y, 'верх таблицы');
      near(
        before.width - opened.width,
        322,
        'таблица сдвигается на ширину панели'
      );
      near(panelBox.y, opened.y, 'панель начинается от таблицы');
      near(
        panelBox.y + panelBox.height,
        footerBox.y + footerBox.height,
        'панель заканчивается по кнопкам'
      );
      near(footerBox.height, footerBefore.height, 'высота строки действий');
      assert.deepEqual(
        await filters.boundingBox(),
        filtersBefore,
        id + ': фильтры не сужаются'
      );
      assert(
        panelBox.x >= opened.x + opened.width,
        id + ': панель не перекрывает таблицу'
      );
      assert.equal(await rows.count(), keys.length);
      const labels = await rows.locator('td:last-child').allTextContents();
      assert.deepEqual(
        labels.map(label => label.replace(/\\s+/g, ' ').trim()),
        Object.values(
          shared[config.prefix + 'ExcelExportColumnDefinitions']
        ).map(def => def.header)
      );
      const list = panel.locator('.scroll-wrapper__slot');
      if (id === 'IssueToPull') {
        assert(
          await list.evaluate(el => el.scrollHeight > el.clientHeight),
          'Длинный список должен прокручиваться'
        );
        await list.evaluate(el => {
          el.scrollTop = el.scrollHeight;
        });
        assert(
          await list.evaluate(el => el.scrollTop > 0),
          'Прокрутка действительно работает'
        );
      }
      const actionBox = await exportButton.boundingBox();
      assert(
        actionBox.y + actionBox.height <= panelBox.y + panelBox.height,
        id + ': кнопки внутри панели'
      );
      assert(
        actionBox.y + actionBox.height <= 768,
        id + ': кнопки видимы в окне'
      );
      // Выбираем в обратном порядке; сервер должен получить порядок основной таблицы.
      await rows.last().locator('td').last().click();
      await rows.first().locator('td').last().click();
      const highlighted = page.locator(
        '[data-excel-column].excel-export-column-selected'
      );
      assert.deepEqual(
        await highlighted.evaluateAll(els =>
          els.map(el => el.dataset.excelColumn)
        ),
        [keys[0], keys.at(-1)]
      );
      assert(
        await highlighted.first().evaluate(el => {
          const selected = getComputedStyle(el).backgroundColor;
          el.classList.remove('excel-export-column-selected');
          const plain = getComputedStyle(el).backgroundColor;
          el.classList.add('excel-export-column-selected');
          return selected !== plain;
        }),
        id + ': подсветка видима'
      );
      if (process.env.EXCEL_EXPORT_SCREENSHOT_DIR) {
        await page.screenshot({
          path: require('node:path').join(
            process.env.EXCEL_EXPORT_SCREENSHOT_DIR,
            id + '.png'
          ),
          fullPage: true
        });
      }
      await exportButton.click();
      await page.waitForFunction(
        id =>
          document.querySelector(
            `[data-testid="${id}-ExcelExport-ExportButton"]`
          )?.disabled,
        id
      );
      assert.equal((await exportButton.innerText()).trim(), 'Экспортировать');
      assert.equal(requests.length, 1);
      assert.deepEqual(requests[0].columns, [keys[0], keys.at(-1)]);
      assert.equal(requests[0].reportType, reportType);
      assert(!('rows' in requests[0]));
      assert(!('page' in requests[0].filters));
      assert(!('offset' in requests[0].filters));
      if (id !== 'MovementObject')
        assert.equal(
          requests[0].filters.searchStr || requests[0].filters.searchString,
          'Excel-проверка'
        );
      await page.mouse.move(0, 0);
      await exportButton.hover({ force: true });
      await page
        .getByText('Файл формируется. Дождитесь завершения экспорта.', {
          exact: true
        })
        .waitFor();
      const downloaded = page.waitForEvent('download');
      complete = true;
      assert.equal((await downloaded).suggestedFilename(), 'warehouse.xlsx');
      await panel.waitFor({ state: 'hidden' });
      assert.equal(await highlighted.count(), 0);
      near(
        (await table.boundingBox()).width,
        before.width,
        'ширина восстановлена'
      );
      await button.click();
      const all = page.getByTestId('Checkbox-AllItems');
      assert.equal(await all.isChecked(), false);
      assert.equal(await panel.locator('input:checked').count(), 0);
      await all.click({ force: true });
      assert.equal(await all.isChecked(), true);
      await rows.nth(1).locator('td').last().click();
      assert.equal(await all.isChecked(), false);
      await rows.nth(1).getByTestId('Checkbox-Element').click({ force: true });
      assert.equal(await all.isChecked(), true);
      assert.equal(await highlighted.count(), keys.length);
      const fullDownload = page.waitForEvent('download');
      await exportButton.click();
      await fullDownload;
      await panel.waitFor({ state: 'hidden' });
      assert.deepEqual(requests[1].columns, keys);
      await button.click();
      assert.equal(await all.isChecked(), false);
      await all.click({ force: true });
      await cancel.click();
      await panel.waitFor({ state: 'hidden' });
      assert.equal(await highlighted.count(), 0);
      await button.click();
      assert.equal(await all.isChecked(), false);
      await cancel.click();
      assert.deepEqual(errors, [], id);
      assert.deepEqual(
        await page.evaluate(() => window.componentErrors),
        [],
        id
      );
      console.log(
        `PASS ${id}: правая панель, границы, скролл, подсветка, порядок, subset/all export, сброс и повторное открытие`
      );
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
