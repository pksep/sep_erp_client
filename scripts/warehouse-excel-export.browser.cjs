const { chromium } = require('playwright');
const assert = require('node:assert/strict');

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
        viewport: { width: 1400, height: 950 }
      });
      const errors = [];
      const requests = [];
      let complete = false;
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/erp398-warehouse-check', route =>
        route.fulfill({
          contentType: 'text/html',
          body: '<html><body><div id="check"></div></body></html>'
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
      }, component);
      const button = page.getByTestId(`${id}-ExcelExport`);
      await button.waitFor({ state: 'visible', timeout: 30000 });
      await page.waitForFunction(
        id =>
          !document.querySelector(`[data-testid="${id}-ExcelExport"]`)
            ?.disabled,
        id,
        { timeout: 15000 }
      );
      assert.deepEqual(
        await page.evaluate(() => window.componentErrors),
        [],
        id
      );
      assert.equal(
        await button.locator('svg').count(),
        0,
        `${id}: иконка отсутствует`
      );
      // Дожидаемся шрифта и начального перехода YUI, чтобы не сравнивать промежуточную раскладку.
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      const before = await button.boundingBox();
      const styleBefore = await button.evaluate(element => {
        const style = getComputedStyle(element);
        return Object.fromEntries(
          [
            'boxSizing',
            'height',
            'minHeight',
            'padding',
            'borderWidth',
            'fontWeight',
            'fontSize',
            'fontFamily',
            'lineHeight'
          ].map(key => [key, style[key]])
        );
      });
      await button.click();
      await page.waitForFunction(
        id =>
          document.querySelector(`[data-testid="${id}-ExcelExport"]`)?.disabled,
        id
      );
      assert.equal((await button.innerText()).trim(), 'Экспорт в EXCEL');
      const pending = await button.boundingBox();
      if (JSON.stringify(pending) !== JSON.stringify(before)) {
        console.log(
          id,
          styleBefore,
          await button.evaluate(element => {
            const style = getComputedStyle(element);
            return Object.fromEntries(
              [
                'boxSizing',
                'height',
                'minHeight',
                'padding',
                'borderWidth',
                'fontWeight',
                'fontSize',
                'fontFamily',
                'lineHeight'
              ].map(key => [key, style[key]])
            );
          })
        );
      }
      assert.deepEqual(
        pending,
        before,
        `${id}: кнопка не меняет размер и положение`
      );
      // После клика указатель уже над кнопкой; имитируем именно новое наведение.
      await page.mouse.move(0, 0);
      await button.hover({ force: true });
      await page
        .getByText('Файл формируется. Дождитесь завершения экспорта.', {
          exact: true
        })
        .waitFor({ state: 'visible' });
      assert.equal(requests.length, 1);
      assert.equal(requests[0].reportType, reportType);
      assert(!('columns' in requests[0]));
      assert(!('rows' in requests[0]));
      assert(!('page' in requests[0].filters));
      assert(!('offset' in requests[0].filters));
      if (id !== 'MovementObject')
        assert.equal(
          requests[0].filters.searchStr || requests[0].filters.searchString,
          'Excel-проверка'
        );
      const downloaded = page.waitForEvent('download');
      complete = true;
      assert.equal((await downloaded).suggestedFilename(), 'warehouse.xlsx');
      await page.waitForFunction(
        id =>
          !document.querySelector(`[data-testid="${id}-ExcelExport"]`)
            ?.disabled,
        id
      );
      assert.deepEqual(errors, [], id);
      console.log(
        `PASS ${id}: реальная страница, фильтры, disabled, подсказка, стабильная кнопка, скачивание`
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
