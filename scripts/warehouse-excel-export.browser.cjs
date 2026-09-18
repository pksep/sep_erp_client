const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {
  assertPanelBelowHeader
} = require('./fixtures/excel-export-header.cjs');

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
const viewport = {
  width: Number(process.env.EXCEL_EXPORT_VIEWPORT_WIDTH || 1366),
  height: 768
};
// Накладные с несколькими позициями и без позиций: пустая таблица скрывала дефекты сетки.
const consumptionRows = Array.from({ length: 9 }, (_, index) => ({
  id: index + 1,
  createdAt: '2026-09-07T09:00:00.000Z',
  waybill_id: index + 101,
  waybill: {
    name: `ЗС-${index + 101}`,
    documents: [
      { id: index + 201, name: `Расходная накладная № ${index + 1}` }
    ],
    waybill_product: Array.from({ length: index === 1 ? 0 : 3 }, (_, item) => ({
      entity_type: shared.PositionItemType.detal,
      quantity: item + 1,
      detal: { id: index * 3 + item + 1, name: `Деталь ${item + 1}` }
    }))
  }
}));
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

/** Проверяет общую сетку двухуровневой шапки, позиций и накладной без позиций. */
async function assertConsumptionLayout(table, stage) {
  const grid = await table.evaluate(el => {
    const measure = cell => {
      const rect = cell.getBoundingClientRect();
      return { x: rect.x, width: rect.width };
    };
    const headers = [
      ...el.querySelectorAll('.consumption-sclad-table__head-row_second th')
    ];
    const waybill = el.querySelector('.consumption-sclad-table__row_waybill');
    const item = el.querySelector('.consumption-sclad-table__row_item');
    const empty = el.querySelector('[data-testid$="-EmptyItems"]');
    return {
      headers: headers.map(measure),
      cells: [...waybill.children, ...item.children].map(measure),
      empty: empty && { ...measure(empty), colspan: empty.colSpan },
      colors: headers.map(cell => getComputedStyle(cell).color),
      groupColor: getComputedStyle(el.querySelector('th')).color,
      transition: getComputedStyle(item).transitionProperty,
      itemCount: el.querySelectorAll('.consumption-sclad-table__row_item')
        .length
    };
  });
  assert.equal(grid.itemCount, 24, stage + ': позиции не потеряны');
  assert.equal(grid.cells.length, grid.headers.length);
  for (const [index, cell] of grid.cells.entries()) {
    for (const dimension of ['x', 'width']) {
      assert(
        Math.abs(cell[dimension] - grid.headers[index][dimension]) <= 2,
        `${stage}: столбец ${index}, ${dimension}: шапка и данные совпадают`
      );
    }
  }
  assert(grid.empty, stage + ': накладная без позиций не разрывает сетку');
  assert.equal(grid.empty.colspan, 6);
  assert(Math.abs(grid.empty.x - grid.headers[3].x) <= 2);
  assert(
    Math.abs(
      grid.empty.width -
        grid.headers.slice(3).reduce((sum, cell) => sum + cell.width, 0)
    ) <= 2
  );
  assert(
    grid.colors.every(color => color === grid.groupColor),
    stage + ': единый цвет заголовков'
  );
  assert.equal(
    grid.transition,
    'background-color',
    stage + ': ширина строк не анимируется отдельно от шапки'
  );
}

/** Монтирует настоящие страницы с Vue/YUI, но не обращается к данным пользователя. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const [component, id, reportType] of cases) {
      if (process.env.EXCEL_EXPORT_PAGE && process.env.EXCEL_EXPORT_PAGE !== id)
        continue;
      const page = await browser.newPage({
        viewport
      });
      const errors = [];
      const requests = [];
      let complete = false;
      let rejectCreation = false;
      let holdCreation = false;
      let acceptCreation;
      let nextExportId = 0;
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
          if (route.request().method() === 'GET')
            return route.fulfill({
              json: {
                rows: [],
                unreadCount: 0,
                activeCount: 0,
                nextCursor: null
              }
            });
          requests.push(route.request().postDataJSON());
          if (rejectCreation)
            return route.fulfill({
              status: 503,
              json: { message: 'Очередь экспорта временно недоступна.' }
            });
          if (holdCreation)
            await new Promise(resolve => {
              acceptCreation = resolve;
            });
          return route.fulfill({
            json: { id: `test-${++nextExportId}`, status: 'queued' }
          });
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
        if (path.endsWith('/expenditure'))
          return route.fulfill({
            json: { count: consumptionRows.length, rows: consumptionRows }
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
      // ERP-485 убирает готовность комплектации только из экранной таблицы;
      // прежняя Excel-колонка остаётся доступной в панели и серверном запросе.
      const exportOnlyColumnCount =
        id === 'IssueToPull' && keys.includes('readiness') ? 1 : 0;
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
      const availableWidth = await page
        .locator('.' + config.layout)
        .evaluate(el => el.parentElement.clientWidth);
      if (id === 'OrderComplit') {
        assert(
          Math.abs(before.width - availableWidth) <= 2,
          'Отгруженные заказы занимают всю доступную ширину'
        );
        assert(
          await table
            .locator('table')
            .evaluate(
              el =>
                el.getBoundingClientRect().width >=
                el.closest('.scroll-wrapper__slot').clientWidth - 2
            ),
          'Растягивается сама таблица, а не только её фон'
        );
      }
      if (id === 'ConsumptionSclad')
        await assertConsumptionLayout(table, 'До открытия');
      if (process.env.EXCEL_EXPORT_SCREENSHOT_DIR) {
        await page.screenshot({
          path: require('node:path').join(
            process.env.EXCEL_EXPORT_SCREENSHOT_DIR,
            id + '-closed.png'
          ),
          fullPage: true
        });
      }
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
      await assertPanelBelowHeader(page, panel);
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
        opened.width,
        ['OrderToWay', 'ComingToSclad'].includes(id)
          ? Math.min(before.width, availableWidth - 322)
          : before.width - 322,
        'панель сначала использует свободное место справа'
      );
      near(opened.x, before.x, 'левый край таблицы неподвижен');
      near(
        panelBox.x - opened.x - opened.width,
        10,
        'отступ между таблицей и панелью'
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
      if (['OrderToWay', 'ComingToSclad'].includes(id)) {
        // Смена ширины уже открытого окна также должна перерассчитать свободное место.
        for (const width of [
          viewport.width === 1920 ? 1600 : 1920,
          viewport.width
        ]) {
          await page.setViewportSize({ ...viewport, width });
          await page.waitForTimeout(400);
          const resized = await table.boundingBox();
          const resizedPanel = await panel.boundingBox();
          const resizedFooter = await footer.boundingBox();
          const available = await page
            .locator('.' + config.layout)
            .evaluate(el => el.parentElement.clientWidth);
          near(
            resized.width,
            Math.min(id === 'OrderToWay' ? 1220 : 1251, available - 322),
            'автоматическая ширина при resize'
          );
          near(resized.height, before.height, 'высота при resize');
          near(
            resizedPanel.x - resized.x - resized.width,
            10,
            'панель следует за таблицей при resize'
          );
          near(
            resizedPanel.y + resizedPanel.height,
            resizedFooter.y + resizedFooter.height,
            'низ панели при resize'
          );
        }
      }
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
        actionBox.y + actionBox.height <= viewport.height,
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
      if (id === 'ConsumptionSclad') {
        await assertConsumptionLayout(table, 'После выбора');
        const headBeforeScroll = await table.locator('thead').boundingBox();
        await table.locator('.scroll-wrapper__slot').evaluate(el => {
          el.scrollTop = 150;
          el.scrollLeft = 150;
        });
        await page.waitForTimeout(300);
        assert(
          await table
            .locator('.scroll-wrapper__slot')
            .evaluate(el => el.scrollTop > 0 && el.scrollLeft > 0),
          'Обе прокрутки основной таблицы работают'
        );
        near(
          (await table.locator('thead').boundingBox()).y,
          headBeforeScroll.y,
          'шапка закреплена при прокрутке'
        );
        await assertConsumptionLayout(table, 'После прокрутки');
        await table.locator('.scroll-wrapper__slot').evaluate(el => {
          el.scrollTop = 0;
          el.scrollLeft = 0;
        });
      }
      // При отказе создать задание панель и выбранные столбцы остаются для повторной попытки.
      rejectCreation = true;
      const rejected = page.waitForResponse(
        response =>
          response.url().endsWith('/excel-exports') && response.status() === 503
      );
      await exportButton.click();
      await rejected;
      await page.waitForFunction(
        id =>
          !document.querySelector(
            `[data-testid="${id}-ExcelExport-ExportButton"]`
          )?.disabled,
        id
      );
      assert(await panel.isVisible());
      assert.equal(await panel.locator('input:checked').count(), 2);
      rejectCreation = false;
      requests.length = 0;
      // Задержка подтверждения отделена от длительного формирования файла.
      holdCreation = true;
      await exportButton.click();
      await page.waitForFunction(
        id =>
          document.querySelector(
            `[data-testid="${id}-ExcelExport-ExportButton"]`
          )?.disabled,
        id
      );
      assert.equal((await exportButton.innerText()).trim(), 'Экспортировать');
      for (let attempt = 0; !acceptCreation && attempt < 100; attempt++)
        await page.waitForTimeout(20);
      assert(acceptCreation, 'Запрос создания дошёл до сервера');
      assert(
        await panel.isVisible(),
        'До подтверждения сервера выбор не закрывается'
      );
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
      holdCreation = false;
      acceptCreation();
      await panel.waitFor({ state: 'hidden' });
      assert.equal(complete, false, 'Выбор закрыт до завершения формирования');
      assert(
        await button.isDisabled(),
        'Повторный запуск заблокирован до скачивания'
      );
      assert.equal(await highlighted.count(), 0);
      near(
        (await table.boundingBox()).width,
        before.width,
        'ширина восстановлена'
      );
      if (id === 'ConsumptionSclad')
        await assertConsumptionLayout(table, 'После закрытия');
      const downloaded = page.waitForEvent('download');
      complete = true;
      assert.equal((await downloaded).suggestedFilename(), 'warehouse.xlsx');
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
      assert.equal(
        await highlighted.count(),
        keys.length - exportOnlyColumnCount
      );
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
        `PASS ${id} (${viewport.width}px): правая панель, свободное место, границы, скролл, подсветка, порядок, отказ сохраняет выбор, закрытие при queued, блокировка до скачивания, subset/all export, сброс и повторное открытие`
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
