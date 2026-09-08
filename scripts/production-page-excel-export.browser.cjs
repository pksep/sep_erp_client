const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const shared = require('@pksep/zod-shared');
const definitionPrefixes = {
  IssueShipment: 'Shipment',
  AddOrder: 'Shipment',
  BodyProductionResultWork: 'ProductionResultSummary',
  BodyUserByProductionTask: 'ProductionUserSummary',
  BodyEquipmentByProductionTask: 'ProductionEquipmentSummary',
  TaskByUser: 'ProductionTaskUser',
  TaskByEquipment: 'ProductionTaskEquipment',
  TaskByTOperation: 'ProductionTaskAssemblyOperation',
  TaskByTOperationMetalloworking: 'ProductionTaskMetalOperation',
  OnlineBoard: 'OnlineBoard',
  OnlineBoardProduction: 'OnlineBoardProduction',
  OnlineBoardProductionMO: 'OnlineBoardMetalByAssembly'
};

const cases = [
  [
    'views/IssueShipment/IssueShipment',
    'IssueShipment',
    '.issue-shipment__export-layout',
    '.shipments-table-block__table-wrapper',
    '.action-btns',
    {}
  ],
  [
    'views/IssueShipment/AddOrder',
    'AddOrder',
    '.add-order__positions-export-layout',
    '.add-order__table-wrapper',
    '.add-order__positions-export-actions',
    {}
  ],
  [
    'components/Production/BodyProductionResultWork',
    'BodyProductionResultWork',
    '.body-production-result-work__export-layout',
    '.body-production-result-work__table',
    '.body-production-result-work__export-actions',
    {}
  ],
  [
    'components/Production/BodyUserByProductionTask',
    'BodyUserByProductionTask',
    '.body-user-by-production-task__export-layout',
    '.body-user-by-production-task__table',
    '.body-user-by-production-task__export-actions',
    {}
  ],
  [
    'components/Production/BodyEquipmentByProductionTask',
    'BodyEquipmentByProductionTask',
    '.body-equipment-by-production-task__export-layout',
    '.body-equipment-by-production-task__table',
    '.body-equipment-by-production-task__export-actions',
    {}
  ],
  ...['TaskByUser', 'TaskByEquipment'].map(id => [
    `views/Production/ProductionTask/${id}`,
    id,
    id === 'TaskByUser'
      ? '.task-by-user__excel-layout'
      : '.task-by-equipment__excel-layout',
    id === 'TaskByUser' ? '.executive-content' : '.executive-table',
    id === 'TaskByUser'
      ? '.task-by-user__export-actions'
      : '.task-by-equipment__export-actions',
    { taskId: '0', userId: '7', equipmentId: '7' }
  ]),
  ...['TaskByTOperation', 'TaskByTOperationMetalloworking'].map(id => [
    `views/Production/ProductionTask/${id}`,
    id,
    '.task-by-operation__excel-layout',
    '.task-by-operation__list',
    '.task-by-operation__export-actions',
    {
      tOperationId: '26',
      productionOperationType:
        id === 'TaskByTOperation'
          ? shared.StockOrderType.ass
          : shared.StockOrderType.metall
    }
  ]),
  ...['OnlineBoard', 'OnlineBoardProduction', 'OnlineBoardProductionMO'].map(
    id => [
      `views/OnlineBoard/${id}`,
      id,
      '.online-tablo__excel-layout',
      '.operation-table',
      '.action-buttons',
      { orderType: shared.StockOrderType.ass }
    ]
  )
];

/** Настоящие Vue-страницы; ответы подменены, пользовательские заказы не меняются. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const [
      component,
      id,
      layoutSelector,
      tableSelector,
      footerSelector,
      props
    ] of cases) {
      if (process.env.EXCEL_EXPORT_PAGE && process.env.EXCEL_EXPORT_PAGE !== id)
        continue;
      const page = await browser.newPage({
        viewport: {
          width: Number(process.env.EXCEL_EXPORT_VIEWPORT_WIDTH || 1366),
          height: 900
        }
      });
      const requests = [],
        sourceRequests = [],
        errors = [],
        apiPaths = new Set();
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/erp398-production-check', route =>
        route.fulfill({
          contentType: 'text/html',
          body: '<html lang="ru"><head><style>body{margin:0}#check{margin:55px 15px 15px 250px;min-width:0}</style></head><body><div id="app"><div id="check"></div></div></body></html>'
        })
      );
      await page.route('**/*', async route => {
        const path = new URL(route.request().url()).pathname;
        if (!path.startsWith('/dev-erp-api/') && !path.startsWith('/api/'))
          return route.fallback();
        apiPaths.add(path);
        if (
          route.request().method() === 'POST' &&
          /by-user|by-equipment|by-operation|online-board|shipments\/pagination|result-works|detal\/deficit/.test(
            path
          )
        )
          sourceRequests.push(route.request().postDataJSON());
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
          const request = route.request().postDataJSON();
          shared.CreateExcelExportRequestSchema.parse(request);
          requests.push(request);
          return route.fulfill({
            json: { id: 'test-' + requests.length, status: 'queued' }
          });
        }
        if (path.includes('/excel-exports/download/'))
          return route.fulfill({
            contentType:
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            body: 'test download'
          });
        if (path.includes('/excel-exports/'))
          return route.fulfill({
            json: { id: 'test', status: 'completed', rowCount: 0 }
          });
        if (path.includes('for-all-equipments'))
          return route.fulfill({
            json: { unicalEquipmentsArray: [], operations: [] }
          });
        if (/shipments\/(light|getinclude)\//.test(path))
          return route.fulfill({
            json: {
              id: 11,
              number_order: 'Заказ-11',
              date_order: '2026-09-01T08:00:00Z',
              date_shipments: '2026-09-10T08:00:00Z',
              kol: 2,
              status: 'Заказано',
              description: '',
              documents: [],
              product: { name: 'Головная', articl: '001' },
              childrens: [
                {
                  id: 12,
                  number_order: 'Заказ-12',
                  kol: 3,
                  product: { name: 'Дочерняя', articl: '002' },
                  status: 'Заказано'
                }
              ]
            }
          });
        if (path.includes('companies') && path.includes('pagination'))
          return route.fulfill({ json: { rows: [], count: 0 } });
        if (/get\/start\/time/.test(path))
          return route.fulfill({ json: { time: '2026-09-08T08:00:00Z' } });
        if (
          /by-user|by-equipment|by-operation/.test(path) &&
          path.includes('production-task')
        )
          return route.fulfill({
            json: {
              count: 0,
              positions: [],
              totalData: {
                totalChildDeficit: 0,
                totalRemaining: 0,
                totalProductionTaskOrdered: 0,
                totalProductionTime: 0,
                calculatedProductionTime: 0
              },
              equipment: { id: 7, name: 'Станок' },
              user: { id: 7, login: 'Исполнитель' }
            }
          });
        if (/online-board|detal\/deficit|pagination/.test(path))
          return route.fulfill({
            json: {
              count: 0,
              rows: [],
              complect: [],
              resultTime: {
                totalTimePerItem: 0,
                totalTime: 0,
                totalRemainingTime: 0
              },
              time: {
                productionTime: 0,
                productionTimeCurrent: 0,
                productionTimeRemaining: 0
              }
            }
          });
        return route.fulfill({ json: [] });
      });
      try {
        await page.goto('http://127.0.0.1:8180/erp398-production-check');
        await page.evaluate(
          async ({ component, props }) => {
            const source = await (await fetch('/src/main.ts')).text();
            const dep = name =>
              source.match(
                new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
              )[1];
            const { createApp, h } = await import(dep('vue'));
            const { createPinia } = await import(dep('pinia'));
            const { default: yui } = await import(dep('@pksep_yui'));
            const { default: i18n } = await import('/src/langs/config.js');
            const routerSource = await (
              await fetch('/src/router/index.ts')
            ).text();
            const { createRouter, createMemoryHistory } = await import(
              routerSource.match(/"([^" ]*\/vue-router\.js\?v=[a-f0-9]+)"/)[1]
            );
            const router = createRouter({
              history: createMemoryHistory(),
              routes: [
                {
                  path: '/production/production-task/:taskId/:userId/:equipmentId',
                  name: 'excel-check',
                  component: { render: () => null }
                },
                {
                  path: '/issueshipment/edit/:edit/:parent/:id',
                  name: 'issueshipment-edit-order',
                  component: { render: () => null }
                },
                { path: '/:pathMatch(.*)*', component: { render: () => null } }
              ]
            });
            await router.push(
              component.endsWith('/AddOrder')
                ? '/issueshipment/edit/true/false/11'
                : '/production/production-task/0/7/7'
            );
            const { default: Page } = await import(
              '/src/' + component + '.vue'
            );
            const { default: Loader } = await import('/src/UI/Loader.vue');
            const filterProps = component.includes('/TaskBy')
              ? {
                  automaticStartDate: '2026-09-01T00:00:00+03:00',
                  automaticEndDate: '2026-09-08T00:00:00+03:00',
                  operationsStartDate: '2026-08-30T00:00:00+03:00',
                qAutomatic: 'автоматический',
                qOperations: 'по операциям',
                qCbed: 'сборка',
                  ...(component.includes('/TaskByTOperation')
                    ? { endDate: '2026-09-08T00:00:00+03:00' }
                    : {})
                }
              : {};
            const app = createApp({
              render: () => h(Page, { ...props, ...filterProps })
            });
            window.componentErrors = [];
            app.config.errorHandler = error =>
              window.componentErrors.push(error.message);
            app.config.globalProperties.$tt = (...args) =>
              i18n.global.t(...args);
            app.component('Loader', Loader);
            const pinia = createPinia();
            app.use(pinia).use(i18n).use(yui).use(router);
            const { useAuthStore } = await import('/src/stores/auth.ts');
            useAuthStore(pinia).setRoleAccesses({
              accesses: { issueShipments: { changeEverything: true } }
            });
            app.mount('#check');
            const stylesheet = document.createElement('link');
            stylesheet.rel = 'stylesheet';
            stylesheet.href = '/node_modules/@pksep/yui/dist/style.css';
            document.head.append(stylesheet);
            await import('/node_modules/@fontsource-variable/inter/index.css');
            await import('/src/assets/style/style.css');
            await import('/src/App.vue?vue&type=style&index=1&lang.css');
          },
          { component, props }
        );
        // Каждый accordion имеет независимый выбор, проверяем все открытые таблицы.
        const buttons = page.locator(
          '.table-excel-export-control [data-testid$="-Button"]'
        );
        await buttons.first().waitFor({ timeout: 30000 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(700);
        assert.deepEqual(
          await page.evaluate(() => window.componentErrors),
          [],
          id + ' component errors'
        );
        const controls = page.locator('.table-excel-export-control');
        const count = await controls.count();
        assert(count > 0, id + ': export exists');
        for (let i = 0; i < count; i++) {
          const control = controls.nth(i);
          const button = control.locator('[data-testid$="-Button"]');
          const testId = (await button.getAttribute('data-testid')).replace(
            /-Button$/,
            ''
          );
          await button.scrollIntoViewIfNeeded();
          await page.waitForFunction(
            testId =>
              !document.querySelector(`[data-testid="${testId}-Button"]`)
                ?.disabled,
            testId,
            { timeout: 30000 }
          );
          const layout = page.locator(layoutSelector).nth(i);
          const table = layout.locator(tableSelector).first();
          const footer = layout.locator(footerSelector).first();
          const before = await table.boundingBox();
          const footerBefore = await footer.boundingBox();
          assert(before && footerBefore, `${id}: table/footer located`);
          const requestedBefore = requests.length;
          await button.click();
          const panel = page.getByTestId(testId + '-Aside');
          await panel.waitFor();
          await page.waitForTimeout(400);
          const opened = await table.boundingBox(),
            panelBox = await panel.boundingBox(),
            footerBox = await footer.boundingBox();
          const near = (a, b, message) =>
            assert(Math.abs(a - b) <= 2, `${testId}: ${message}: ${a} != ${b}`);
          near(opened.height, before.height, 'table height unchanged');
          near(opened.x, before.x, 'left edge unchanged');
          near(panelBox.y, opened.y, 'panel top aligns with table');
          near(
            panelBox.y + panelBox.height,
            footerBox.y + footerBox.height,
            'panel bottom aligns with footer'
          );
          near(
            footerBox.height,
            footerBefore.height,
            'footer height unchanged'
          );
          assert(
            panelBox.x >= opened.x + opened.width - 1,
            'panel does not overlap table'
          );
          assert.equal(
            requests.length,
            requestedBefore,
            'opening does not start export'
          );
          const exportButton = page.getByTestId(testId + '-ExportButton');
          assert(await exportButton.isDisabled(), 'empty selection disabled');
          const rows = page.locator(`[data-testid^="${testId}-TbodyRow"]`);
          const labels = await rows.allTextContents();
          assert(
            labels.length > 0 && new Set(labels).size === labels.length,
            'nonempty unique column labels'
          );
          const checkboxes = panel.locator('input[type="checkbox"]');
          assert.equal(
            await checkboxes.count(),
            labels.length + 1,
            'master checkbox plus all columns'
          );
          const definitions =
            shared[definitionPrefixes[id] + 'ExcelExportColumnDefinitions'];
          const expectedColumns = labels.map(label =>
            Object.keys(definitions).find(
              key => definitions[key].header === label.trim()
            )
          );
          assert(
            expectedColumns.every(Boolean),
            'every label comes from the server definitions'
          );
          const list = panel.locator('.scroll-wrapper__slot').first();
          const scroll = await list.evaluate(el => ({
            height: el.clientHeight,
            content: el.scrollHeight
          }));
          assert(
            scroll.height > 40,
            'column selection viewport remains usable'
          );
          if (scroll.content > scroll.height + 2) {
            await list.evaluate(el => {
              el.scrollTop = el.scrollHeight;
            });
            assert(
              await list.evaluate(el => el.scrollTop > 0),
              'column list scrolls'
            );
          }
          await rows.last().locator('td').last().click();
          await rows.first().locator('td').last().click();
          assert(
            (await table
              .locator(
                'th.selected-th, th[class*="selected"], .table-th_yui_selected, th[style*="table-surface-accent"]'
              )
              .count()) >= 2,
            'selected columns are highlighted'
          );
          // В промежуточном состоянии SVG лежит над input; пользователь нажимает сам контрол.
          await checkboxes.first().locator('..').click();
          assert(
            await checkboxes.evaluateAll(items =>
              items.every(input => input.checked)
            ),
            'all selected including master'
          );
          await exportButton.click();
          await panel.waitFor({ state: 'hidden' });
          assert.equal(
            requests.length,
            requestedBefore + 1,
            'one queued export'
          );
          assert.deepEqual(
            requests.at(-1).columns,
            expectedColumns,
            'click order does not reorder exported columns'
          );
          if (sourceRequests.length && id !== 'AddOrder') {
            const sent = requests.at(-1);
            const matchedSource = sourceRequests.some(filters => {
              const parsed = shared.CreateExcelExportRequestSchema.safeParse({
                ...sent,
                filters: {
                  ...filters,
                  ...(Object.hasOwn(sent.filters, 'readyToComplectOnly')
                    ? { readyToComplectOnly: sent.filters.readyToComplectOnly }
                    : {})
                }
              });
              return (
                parsed.success &&
                JSON.stringify(parsed.data.filters) ===
                  JSON.stringify(sent.filters)
              );
            });
            assert(
              matchedSource,
              testId +
                ': export filters match the displayed table request: ' +
                JSON.stringify({ sent: sent.filters, sources: sourceRequests })
            );
          }
          await button.click();
          await panel.waitFor();
          const reopened = await checkboxes.evaluateAll(items =>
            items.map(input => input.checked)
          );
          assert(
            reopened.every(value => value === reopened[0]),
            'reopening keeps master and column checks in sync'
          );
          await page.getByTestId(testId + '-Buttons-Cancel').click();
          await panel.waitFor({ state: 'hidden' });
          console.log('PASS', testId, labels.length, 'columns');
        }
        assert.deepEqual(errors, [], id + ' browser errors');
      } catch (error) {
        console.error(
          'FAIL',
          id,
          error.message,
          'component:',
          await page
            .evaluate(() => window.componentErrors || [])
            .catch(() => []),
          'API:',
          [...apiPaths],
          'controls:',
          await page
            .locator('.table-excel-export-control')
            .evaluateAll(els => els.map(el => el.outerHTML.slice(0, 1800)))
        );
        if (process.env.EXCEL_EXPORT_SCREENSHOT_DIR)
          await page.screenshot({
            path: require('node:path').join(
              process.env.EXCEL_EXPORT_SCREENSHOT_DIR,
              id + '-failure.png'
            ),
            fullPage: true
          });
        throw error;
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
