const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {
  checkProductionTaskPrint
} = require('./fixtures/production-task-print.cjs');
const shared = require('@pksep/zod-shared');
const {
  checkExcelColumnGroupStyle
} = require('./fixtures/excel-column-group-style.cjs');
const {
  taskPosition,
  metalTaskPosition
} = require('./fixtures/production-task-excel.cjs');
const {
  productionSummaryResponse
} = require('./fixtures/production-summary.cjs');
const {
  assertPanelBelowHeader
} = require('./fixtures/excel-export-header.cjs');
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
    '.table-section',
    '.add-order__table-wrapper',
    '.editor-buttons',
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
    {
      taskId: process.env.EXCEL_EXPORT_TASK_ID || 'null',
      userId: '7',
      equipmentId: '25'
    }
  ]),
  ...['TaskByTOperation', 'TaskByTOperationMetalloworking'].map(id => [
    `views/Production/ProductionTask/${id}`,
    id,
    '.task-by-operation__excel-layout',
    '.task-by-operation__list',
    '.task-by-operation__export-actions',
    {
      tOperationId: '26',
      productionTaskIds: '589',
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
      if (process.env.PRODUCTION_TASK_PRINT_CHECK && !id.startsWith('TaskBy'))
        continue;
      if (process.env.EXCEL_EXPORT_PAGE && process.env.EXCEL_EXPORT_PAGE !== id)
        continue;
      const inDashboard = Boolean(process.env.EXCEL_EXPORT_IN_DASHBOARD);
      if (inDashboard && !component.startsWith('components/Production/Body'))
        continue;
      const page = await browser.newPage({
        viewport: {
          width: Number(process.env.EXCEL_EXPORT_VIEWPORT_WIDTH || 1366),
          height: Number(process.env.EXCEL_EXPORT_VIEWPORT_HEIGHT || 900)
        }
      });
      if (process.env.EXCEL_EXPORT_PRINT_CHECK) {
        await page.addInitScript(() => {
          window.print = () => {
            setTimeout(
              () => window.dispatchEvent(new Event('afterprint')),
              100
            );
          };
        });
      }
      const requests = [],
        sourceRequests = [],
        errors = [],
        apiPaths = new Set();
      // Удерживаем первый ответ сводки: измеряем реальную фазу загрузки.
      let releaseSummary;
      let summaryHeld = false;
      const summaryReady = new Promise(resolve => {
        releaseSummary = resolve;
      });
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
          process.env.PRODUCTION_TASK_PRINT_CHECK &&
          path.endsWith('/production-task/workload-by-entity')
        ) {
          return route.fulfill({
            json: [
              {
                responsibleInfo: {
                  id: Number(
                    id === 'TaskByUser' ? props.userId : props.equipmentId || 25
                  ),
                  name: 'Станок',
                  login: id === 'TaskByUser' ? 'Исполнитель' : undefined
                },
                deltaByDate: [],
                operationWorkload: ['Операция резки', 'Операция сверления'].map(
                  (operationName, index) => ({
                    operationName,
                    typeOperationId: 26 + index,
                    debt: false,
                    positionsByDate: []
                  })
                )
              }
            ]
          });
        }
        const isTargetSummary =
          (id === 'BodyUserByProductionTask' &&
            path.includes('/for-all-users/')) ||
          (id === 'BodyEquipmentByProductionTask' &&
            path.endsWith('/for-all-equipments')) ||
          (id === 'BodyProductionResultWork' && path.endsWith('/result-works'));
        if (isTargetSummary && !summaryHeld) {
          summaryHeld = true;
          await summaryReady;
        }
        // У сводок фильтры передаются в URL, а не в теле POST-запроса.
        if (path.includes('/for-all-users/')) {
          sourceRequests.push({ subdivision: path.split('/').at(-1) });
        }
        if (path.endsWith('/for-all-equipments')) {
          sourceRequests.push({
            typeOperationId:
              Number(
                new URL(route.request().url()).searchParams.get(
                  'typeOperationId'
                )
              ) || null
          });
        }
        if (
          route.request().method() === 'POST' &&
          /by-user|by-equipment|by-operation|online-board|shipments\/pagination|result-works|detal\/deficit/.test(
            path
          )
        )
          sourceRequests.push(route.request().postDataJSON());
        if (isTargetSummary)
          return route.fulfill({
            json: productionSummaryResponse(
              id,
              Number(process.env.EXCEL_EXPORT_SUMMARY_ROWS || 0)
            )
          });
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
        if (path.endsWith('/production-task/display-numbers'))
          return route.fulfill({
            json: [{ productionTaskId: 11, displayNumber: '11.2' }]
          });
        if (
          /by-user|by-equipment|by-operation/.test(path) &&
          path.includes('production-task')
        )
          return route.fulfill({
            json: {
              count: process.env.EXCEL_EXPORT_EMPTY_TASKS ? 0 : 1,
              positions: process.env.EXCEL_EXPORT_EMPTY_TASKS
                ? []
                : [
                    id === 'TaskByTOperationMetalloworking'
                      ? metalTaskPosition
                      : taskPosition
                  ],
              totalData: {
                totalChildDeficit: 0,
                totalRemaining: 0,
                totalProductionTaskOrdered: 0,
                totalProductionTime: 0,
                calculatedProductionTime: 0
              },
              equipment: { id: 25, name: 'Станок' },
              user: { id: 7, login: 'Исполнитель' },
              operation: { id: 26, name: 'Сборочная' }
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
        await page.goto(
          `${process.env.ERP_TEST_URL || 'http://127.0.0.1:8180'}/erp398-production-check`
        );
        await page.evaluate(
          async ({ component, props, inDashboard }) => {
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
                ...[
                  'metalloworking',
                  'assembly',
                  'production-task',
                  'production-task-by-toperation',
                  'task-by-toperation-metalloworking',
                  'production-online-board',
                  'production-board-production',
                  'production-board-production-mo'
                ].map(name => ({
                  path: '/' + name,
                  name,
                  component: { render: () => null }
                })),
                {
                  path: '/production/production-task/task-by-user/:taskId/:userId',
                  name: 'task-by-user',
                  component: { render: () => null }
                },
                {
                  path: '/production/production-task/task-by-equipment/:taskId/:equipmentId',
                  name: 'task-by-equipment',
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
                : component.endsWith('/TaskByEquipment')
                  ? `/production/production-task/task-by-equipment/${props.taskId}/${props.equipmentId}`
                  : component.endsWith('/TaskByUser')
                    ? `/production/production-task/task-by-user/${props.taskId}/${props.userId}`
                    : component.includes('/TaskByTOperation')
                      ? `/production/production-task/task-by-toperation${component.endsWith('Metalloworking') ? '-metalloworking' : ''}?productionTaskIds=${props.productionTaskIds}&tOperationId=${props.tOperationId}&productionOperationType=${props.productionOperationType}`
                      : '/production'
            );
            const { default: Page } = await import(
              '/src/' +
                (inDashboard ? 'views/Production/Production' : component) +
                '.vue'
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
              // Production.vue задаёт дочерним сводкам width: 100%.
              // Без этого унаследованная ширина YSwitch маскируется в изоляции.
              render: () =>
                h(Page, {
                  ...props,
                  ...filterProps,
                  ...(component.startsWith('components/Production/Body')
                    ? { style: { width: '100%' } }
                    : {})
                })
            });
            window.componentErrors = [];
            app.config.errorHandler = error =>
              window.componentErrors.push(error.message);
            app.config.globalProperties.$tt = (...args) =>
              i18n.global.t(...args);
            app.component('Loader', Loader);
            const pinia = createPinia();
            app.use(pinia).use(i18n).use(yui).use(router);
            const { usePermissionsStore } = await import(
              '/src/stores/permissions.ts'
            );
            const permissionPolicies = await import(
              '/src/utils/permissions/permission-policies.ts'
            );
            const permissionKeys = new Set();
            const collectPermissions = value => {
              if (!value || typeof value !== 'object') return;
              if (
                typeof value.resource === 'string' &&
                typeof value.action === 'string'
              )
                permissionKeys.add(`${value.resource}:${value.action}`);
              Object.values(value).forEach(collectPermissions);
            };
            Object.values(permissionPolicies).forEach(collectPermissions);
            usePermissionsStore(pinia).$patch({
              _permissionKeys: [...permissionKeys],
              _loaded: true,
              _available: true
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
          { component, props, inDashboard }
        );
        const bodyIds = {
          BodyProductionResultWork: 'body-production-result-work',
          BodyUserByProductionTask: 'body-user-by-production-task',
          BodyEquipmentByProductionTask: 'body-equipment-by-production-task'
        };
        if (inDashboard && id !== 'BodyProductionResultWork') {
          const section =
            id === 'BodyUserByProductionTask'
              ? 'UserByProductionTask'
              : 'EquipmentByProductionTask';
          await page
            .getByTestId(
              'Production-Container-Row-Accordion-' +
                section +
                '-Accordion-Summary'
            )
            .click();
        }
        const scope = inDashboard ? page.locator('#' + bodyIds[id]) : page;
        // Каждый accordion имеет независимый выбор, проверяем все открытые таблицы.
        const buttons = scope.locator(
          '.table-excel-export-control [data-testid$="-Button"]'
        );
        await buttons.first().waitFor({ timeout: 30000 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(700);
        if (id.startsWith('Body')) {
          assert(summaryHeld, id + ': source request must be pending');
          const loading = scope.getByRole('status', {
            name: 'Загрузка таблицы'
          });
          const table = scope.locator(tableSelector).first();
          const footer = scope.locator(footerSelector);
          const accordion = scope.locator(
            'xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " accordion ")][1]'
          );
          assert(await loading.isVisible(), id + ': loader replaces the table');
          assert.equal(await scope.locator('table').count(), 0);
          assert(await buttons.first().isDisabled());
          const before = {
            table: await table.boundingBox(),
            footer: await footer.boundingBox(),
            accordion: inDashboard ? await accordion.boundingBox() : null
          };
          if (process.env.EXCEL_EXPORT_SCREENSHOT_DIR) {
            await page.screenshot({
              path: `${process.env.EXCEL_EXPORT_SCREENSHOT_DIR}/${id}-${page.viewportSize().width}-loading.png`
            });
          }
          releaseSummary();
          await loading.waitFor({ state: 'hidden' });
          await scope.locator('table').first().waitFor();
          if (Number(process.env.EXCEL_EXPORT_SUMMARY_ROWS || 0) > 0) {
            assert(
              await scope
                .getByText(
                  id === 'BodyEquipmentByProductionTask'
                    ? 'Оборудование 1'
                    : 'Исполнитель 1',
                  { exact: true }
                )
                .isVisible(),
              id + ': loaded table renders actual rows'
            );
          }
          const after = {
            table: await table.boundingBox(),
            footer: await footer.boundingBox(),
            accordion: inDashboard ? await accordion.boundingBox() : null
          };
          for (const part of Object.keys(before)) {
            if (!before[part]) continue;
            for (const dimension of ['x', 'y', 'width', 'height']) {
              assert(
                Math.abs(before[part][dimension] - after[part][dimension]) < 2,
                `${id}: ${part}.${dimension} changes after loading: ${before[part][dimension]} -> ${after[part][dimension]}`
              );
            }
          }
          console.log('PASS', id, 'stable loading layout');
        }
        assert.deepEqual(
          await page.evaluate(() => window.componentErrors),
          [],
          id + ' component errors'
        );
        if (process.env.PRODUCTION_TASK_PRINT_CHECK) {
          await checkProductionTaskPrint(page, id);
          assert.deepEqual(errors, [], id + ' browser errors');
          assert.deepEqual(
            await page.evaluate(() => window.componentErrors),
            []
          );
          assert.equal(
            requests.length,
            0,
            'Print does not enqueue Excel exports'
          );
          continue;
        }
        const actionGaps = await scope
          .locator('.table-excel-export-control')
          .evaluateAll(elements =>
            elements.map(element => {
              const previousAction = element.previousElementSibling;
              if (!previousAction) return null;

              const previousBox = previousAction.getBoundingClientRect();
              const exportBox = element.getBoundingClientRect();

              return exportBox.left - previousBox.right;
            })
          );
        assert(
          actionGaps.length > 0 &&
            actionGaps.every(
              actionGap => actionGap !== null && Math.abs(actionGap - 10) <= 1
            ),
          `${id}: print and Excel actions use the standard 10 px gap, got ${actionGaps.join(', ')}`
        );
        console.log('PASS', id, 'print and Excel actions use a 10 px gap');
        if (id === 'TaskByEquipment' && process.env.EXCEL_EXPORT_PRINT_CHECK) {
          const printButton = scope.getByTestId(
            'TaskByEquipment-Content-Operations-ButtonPrint'
          );
          await printButton.click();
          await page.waitForFunction(() => !document.getElementById('printJS'));
          assert.equal(
            await page.evaluate(() =>
              document.activeElement?.getAttribute('data-testid')
            ),
            'TaskByEquipment-Content-Operations-ButtonPrint',
            'TaskByEquipment: focus returns to the print button'
          );
          const excelButton = scope
            .locator('.table-excel-export-control [data-testid$="-Button"]')
            .first();
          const excelTestId = (
            await excelButton.getAttribute('data-testid')
          ).replace(/-Button$/, '');
          await excelButton.click();
          const excelPanel = page.getByTestId(`${excelTestId}-Aside`);
          await excelPanel.waitFor();
          await page.getByTestId(`${excelTestId}-Buttons-Cancel`).click();
          await excelPanel.waitFor({ state: 'hidden' });
          console.log(
            'PASS',
            id,
            'print closes without blocking the following Excel action'
          );
        }
        if (process.env.EXCEL_EXPORT_SPACING_ONLY) {
          if (process.env.EXCEL_EXPORT_SCREENSHOT_DIR)
            await page.screenshot({
              path: require('node:path').join(
                process.env.EXCEL_EXPORT_SCREENSHOT_DIR,
                `${id}-${page.viewportSize().width}-action-spacing.png`
              ),
              fullPage: !bodyIds[id]
            });
          continue;
        }
        if (id.startsWith('TaskBy') && !process.env.EXCEL_EXPORT_EMPTY_TASKS) {
          assert(
            (await scope
              .getByText(taskPosition.entity.name, { exact: true })
              .count()) > 0,
            id +
              ': the test must render actual task rows, not only an empty table'
          );
        }
        // Сегменты переключателя должны оставаться внутри собственной подложки.
        if (
          ['BodyProductionResultWork', 'BodyUserByProductionTask'].includes(id)
        ) {
          const toggle = scope.locator('.switch-yui-kit-list').first();
          const bounds = await toggle.boundingBox();
          const contentWidth = await toggle.evaluate(el => {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            const root = getComputedStyle(el);
            return [...el.children].reduce(
              (width, child) => {
                const style = getComputedStyle(child);
                context.font = style.font;
                return (
                  width +
                  context.measureText(child.textContent.trim()).width +
                  parseFloat(style.paddingLeft) +
                  parseFloat(style.paddingRight)
                );
              },
              parseFloat(root.paddingLeft) +
                parseFloat(root.paddingRight) +
                (el.children.length - 1) * parseFloat(root.columnGap)
            );
          });
          assert(
            Math.abs(bounds.width - contentWidth) < 3,
            id + ': switch width follows its labels, not the whole parent'
          );
          for (const item of await toggle.locator('li').all()) {
            const itemBounds = await item.boundingBox();
            assert(
              itemBounds.x >= bounds.x &&
                itemBounds.x + itemBounds.width <= bounds.x + bounds.width + 1,
              id + ': switch items stay inside their background'
            );
            assert(
              itemBounds.y >= bounds.y &&
                itemBounds.y + itemBounds.height <=
                  bounds.y + bounds.height + 1,
              id + ': switch remains one line'
            );
          }
          await toggle.locator('li').last().click();
          await page.waitForTimeout(300);
          assert(
            await toggle
              .locator('li')
              .last()
              .evaluate(el => el.classList.contains('switch-yui-kit-active')),
            id + ': switch changes selection'
          );
        }
        if (id === 'AddOrder') {
          assert.equal(
            await page
              .locator(
                '.add-order__positions-export-actions, [data-testid="AddOrder-Positions-ExcelExport"]'
              )
              .count(),
            0,
            'editor has no separate positions export'
          );
          const positions = page.getByTestId('AddOrder-TableSection');
          await positions
            .getByText('Все позиции по заказу', { exact: true })
            .waitFor();
          assert(
            (await positions.locator('table').count()) > 0,
            'positions table is preserved'
          );
          assert.equal(
            await positions.locator('.table-excel-export-control').count(),
            0
          );
          const card = page.getByTestId('AddOrder-Card-ExcelExport-Button');
          await page.waitForFunction(
            () =>
              !document.querySelector(
                '[data-testid="AddOrder-Card-ExcelExport-Button"]'
              )?.disabled
          );
          const printButton = page.getByTestId(
            'AddOrder-ButtonSaveAndCancel-ButtonsRight-Print'
          );
          assert.equal(await printButton.count(), 1, 'editor print restored');
          assert.equal(
            await printButton.evaluate(
              (print, exportButtonTestId) =>
                Boolean(
                  print.compareDocumentPosition(
                    document.querySelector(
                      `[data-testid="${exportButtonTestId}"]`
                    )
                  ) & Node.DOCUMENT_POSITION_FOLLOWING
                ),
              'AddOrder-Card-ExcelExport-Button'
            ),
            true,
            'editor print is placed before Excel export'
          );
          await card.click();
          const modal = page.getByTestId('AddOrder-Card-ExcelExport-Modal');
          const checks = modal.locator('input[type="checkbox"]');
          await checks.first().waitFor();
          assert.equal(
            await checks.count(),
            Object.keys(shared.ShipmentOrderCardExcelColumnDefinitions).length +
              1
          );
          assert.deepEqual(
            await modal.locator('.export-table__group-title').allTextContents(),
            [
              'Информация по заказу',
              'Комплектация заказа',
              'Все позиции по заказу'
            ]
          );
          await checkExcelColumnGroupStyle(
            page,
            modal.locator(
              '.table-excel-export-control__column-selection_modal'
            ),
            id
          );
          await checks.first().locator('..').click();
          await page
            .getByTestId('AddOrder-Card-ExcelExport-ExportButton')
            .click();
          await modal.waitFor({ state: 'hidden' });
          assert.equal(
            requests.at(-1).reportType,
            shared.ExcelExportReportType.shipmentOrderCard
          );
          assert.deepEqual(requests.at(-1).filters, { shipmentId: 11 });
          const quantity = page
            .getByTestId('AddOrder-Quantity-InputNumber')
            .locator('input');
          const before = await quantity.inputValue();
          await quantity.fill('123');
          await quantity.blur();
          await page.waitForFunction(
            () =>
              document.querySelector(
                '[data-testid="AddOrder-Card-ExcelExport-Button"]'
              )?.disabled
          );
          await quantity.fill(before);
          await quantity.blur();
          await page.waitForFunction(
            () =>
              !document.querySelector(
                '[data-testid="AddOrder-Card-ExcelExport-Button"]'
              )?.disabled
          );
          console.log(
            'PASS saved order card: sections, saved-only request, dirty guard; positions table preserved without separate export'
          );
        }
        const controls = scope.locator('.table-excel-export-control').filter({
          hasNot: page.getByTestId('AddOrder-Card-ExcelExport-Button')
        });
        const count = await controls.count();
        assert.equal(
          count,
          id === 'AddOrder'
            ? 0
            : id === 'TaskByEquipment'
              ? 3
              : id === 'TaskByUser'
                ? 2
                : 1,
          id + ': every independent table has its own export'
        );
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
          const layoutBefore = await layout.boundingBox();
          const dashboardBefore = inDashboard
            ? await page
                .locator('.production__accordions')
                .evaluateAll(elements =>
                  elements.map(el => ({
                    x: el.getBoundingClientRect().x,
                    width: el.getBoundingClientRect().width
                  }))
                )
            : [];
          const footerBefore = await footer.boundingBox();
          assert(before && footerBefore, `${id}: table/footer located`);
          if (id === 'TaskByUser') {
            assert.equal(
              await table
                .locator('col[data-testid$="ColumnentityType"]')
                .evaluate(el => el.style.width),
              '55px',
              'user task type column includes the requested extra 5 px'
            );
            if (
              process.env.EXCEL_EXPORT_TASK_PRODUCT &&
              !process.env.EXCEL_EXPORT_EMPTY_TASKS
            ) {
              const badge = table.locator('.executive-table__badges').first();
              const fits = await badge.evaluate(el => {
                const cell = el.closest('td').getBoundingClientRect();
                const box = el.getBoundingClientRect();
                return box.left >= cell.left && box.right <= cell.right;
              });
              assert(fits, 'the product type badge fits inside its cell');
            }
          }
          const requestedBefore = requests.length;
          await button.click();
          const panel = page.getByTestId(testId + '-Aside');
          await panel.waitFor();
          await page.waitForTimeout(400);
          if (!bodyIds[id]) await assertPanelBelowHeader(page, panel);
          if (bodyIds[id]) {
            assert(
              await panel.evaluate(el => Boolean(el.closest('.modal-right'))),
              'production column selection uses the right modal'
            );
          }
          if (id === 'TaskByEquipment' || id === 'TaskByUser') {
            assert.equal(
              await panel.evaluate(el => Boolean(el.closest('.accordion'))),
              false,
              'column selection is outside the accordion, not inside its white card'
            );
          }
          const opened = await table.boundingBox(),
            panelBox = await panel.boundingBox(),
            footerBox = await footer.boundingBox();
          const near = (a, b, message) =>
            assert(Math.abs(a - b) <= 2, `${testId}: ${message}: ${a} != ${b}`);
          near(opened.height, before.height, 'table height unchanged');
          if (inDashboard) {
            const layoutAfter = await layout.boundingBox();
            const dashboardAfter = await page
              .locator('.production__accordions')
              .evaluateAll(elements =>
                elements.map(el => ({
                  x: el.getBoundingClientRect().x,
                  width: el.getBoundingClientRect().width
                }))
              );
            dashboardAfter.forEach((column, index) => {
              near(
                column.x,
                dashboardBefore[index].x,
                'neighbouring dashboard column stays in place'
              );
              near(
                column.width,
                dashboardBefore[index].width,
                'dashboard retains both original column widths'
              );
            });
            near(
              opened.x - layoutAfter.x,
              before.x - layoutBefore.x,
              'left edge stays aligned inside its accordion'
            );
          } else {
            near(opened.x, before.x, 'left edge unchanged');
          }
          const topTarget = id.startsWith('OnlineBoard')
            ? '.content-block'
            : {
                BodyProductionResultWork:
                  '.body-production-result-work__calendar',
                BodyUserByProductionTask:
                  '.body-user-by-production-task__switch',
                BodyEquipmentByProductionTask:
                  '.body-equipment-by-production-task__filter',
                TaskByEquipment: '.task-by-equipment__accordion-table',
                TaskByUser: '.task-by-user__accordion_main'
              }[id];
          const anchorBox = topTarget
            ? await layout.locator(topTarget).first().boundingBox()
            : opened;
          if (id === 'TaskByEquipment' || id === 'TaskByUser') {
            near(
              (await layout.boundingBox()).height,
              layoutBefore.height,
              'opening the separate panel does not stretch the accordion'
            );
            near(
              panelBox.x,
              anchorBox.x + anchorBox.width + 10,
              'the panel is separated from the whole accordion by the standard gap'
            );
            assert(
              await button.evaluate(el => Boolean(el.closest('.accordion'))),
              'the export trigger remains under its table inside the accordion'
            );
          }
          if (bodyIds[id]) {
            const modal = page.getByTestId(testId + '-Modal');
            const actions = page.getByTestId(testId + '-Buttons');
            assert(
              await actions.evaluate(
                el =>
                  Boolean(el.closest('.modal-right__bottom')) &&
                  !el.closest('aside.export-table')
              ),
              'export actions use the standard modal footer outside the column table'
            );
            for (const action of [
              page.getByTestId(testId + '-Buttons-Cancel'),
              page.getByTestId(testId + '-ExportButton')
            ]) {
              assert(
                await action.evaluate(el => el.classList.contains('medium')),
                'modal uses standard buttons, not compact table buttons'
              );
              const sizes = await action.evaluate(el => {
                // Эталон — та же YButton без классов таблицы и её родительской сетки.
                const standard = el.cloneNode(true);
                standard.classList.remove(
                  'export-table__table-button',
                  'export-table__table-button_cancel'
                );
                standard.style.position = 'fixed';
                standard.style.visibility = 'hidden';
                document.body.append(standard);
                const sizes = {
                  actual: el.getBoundingClientRect().height,
                  standard: standard.getBoundingClientRect().height
                };
                standard.remove();
                return sizes;
              });
              near(
                sizes.actual,
                sizes.standard,
                'modal keeps the standard button height'
              );
            }
            const footerStyle = await modal
              .locator('.modal-right__bottom')
              .evaluate(el => {
                const style = getComputedStyle(el);
                return {
                  padding: style.padding,
                  border: parseFloat(style.borderTopWidth),
                  radius: style.borderTopLeftRadius
                };
              });
            assert.equal(footerStyle.padding, '15px');
            assert(
              footerStyle.border > 0,
              'standard modal footer border remains visible'
            );
            assert.equal(footerStyle.radius, '10px');
            const modalBox = await modal.boundingBox();
            const modalFooterBox = await modal
              .locator('.modal-right__bottom')
              .boundingBox();
            const parentLayout = await modal
              .locator('.modal-right__bottom')
              .evaluate(el => {
                const parent = el.parentElement;
                const style = getComputedStyle(parent);
                return {
                  paddingBottom: parseFloat(style.paddingBottom),
                  standardPadding: parseFloat(
                    style.getPropertyValue('--modal-right-vertical-padding')
                  ),
                  bottom: parent.getBoundingClientRect().bottom,
                  gap: parseFloat(style.rowGap),
                  mainPaddingBottom: parseFloat(
                    getComputedStyle(el.previousElementSibling).paddingBottom
                  ),
                  siblingOfMain:
                    el.previousElementSibling?.classList.contains(
                      'modal-right__main'
                    ) && parent.classList.contains('modal-right__content')
                };
              });
            assert(
              parentLayout.siblingOfMain,
              'modal footer is a sibling of the main content, not inside its scrolling area'
            );
            near(
              parentLayout.paddingBottom,
              parentLayout.standardPadding,
              'modal parent preserves its standard bottom padding'
            );
            assert.equal(
              parentLayout.mainPaddingBottom,
              0,
              'column list has no extra bottom padding'
            );
            near(
              modalFooterBox.y - panelBox.y - panelBox.height,
              parentLayout.gap,
              'only the parent gap separates the column list and action panel'
            );
            near(
              modalFooterBox.y + modalFooterBox.height,
              parentLayout.bottom - parentLayout.paddingBottom,
              'modal footer ends at the parent padding without an extra offset'
            );
            const contentBox = await modal
              .locator('.modal-yui-kit__modal-content')
              .boundingBox();
            near(
              contentBox.width,
              Math.min(587, page.viewportSize().width),
              'right modal has the standard fixed width'
            );
            const actionBox = await page
              .getByTestId(testId + '-Buttons')
              .boundingBox();
            assert(
              actionBox.height <= 80,
              'modal actions keep their normal height'
            );
            assert(
              actionBox.y + actionBox.height <= page.viewportSize().height,
              'modal actions stay inside the viewport'
            );
            near(
              opened.width,
              before.width,
              'modal does not shrink the main table'
            );
            near(
              footerBox.width,
              footerBefore.width,
              'modal does not shrink the export actions'
            );
            near(
              (await layout.boundingBox()).height,
              layoutBefore.height,
              'modal does not stretch the main block'
            );
            near(
              modalBox.x + modalBox.width,
              page.viewportSize().width,
              'modal touches the right viewport edge'
            );
            near(modalBox.y, 0, 'modal starts at the top of the viewport');
            near(
              modalBox.height,
              page.viewportSize().height,
              'modal fills the viewport height'
            );
            assert.equal(
              (await modal.locator('.modal-right__title').textContent()).trim(),
              'Выбор столбцов',
              'the standard modal header names the selection'
            );
            assert(
              await panel.locator('.export-table__title').isHidden(),
              'no duplicate title inside the modal'
            );
          } else {
            near(
              panelBox.y,
              anchorBox.y,
              'panel includes the header/filter area'
            );
          }
          assert.equal(
            await panel.locator('.export-table__description').count(),
            0,
            'no redundant description'
          );
          if (inDashboard) {
            const decoration = await panel.evaluate(el => {
              const cards = [
                el,
                el.closest('.modal-right').querySelector('.modal-right__bottom')
              ];
              const frame = getComputedStyle(
                el.querySelector('.scroll-wrapper__slot')
              );
              const cells = [...el.querySelectorAll('th, td')].map(cell =>
                getComputedStyle(cell)
              );
              return {
                cardsStyled: cards.every(card => {
                  const style = getComputedStyle(card);
                  return (
                    style.boxShadow !== 'none' &&
                    parseFloat(style.borderTopLeftRadius) > 0
                  );
                }),
                frameBorder: parseFloat(frame.borderTopWidth),
                frameRadius: parseFloat(frame.borderTopLeftRadius),
                horizontalLines: cells.some(
                  style =>
                    parseFloat(style.borderBottomWidth) > 0 ||
                    parseFloat(style.borderTopWidth) > 0
                ),
                verticalLines: cells.some(
                  style =>
                    parseFloat(style.borderLeftWidth) > 0 ||
                    parseFloat(style.borderRightWidth) > 0
                )
              };
            });
            assert(
              decoration.cardsStyled &&
                decoration.frameBorder > 0 &&
                decoration.frameRadius > 0 &&
                decoration.horizontalLines &&
                decoration.verticalLines,
              'removing padding preserves the normal frame, cell borders, radii and shadows'
            );
          }
          if (process.env.EXCEL_EXPORT_CAPTURE_OPEN_PANEL) {
            await page.screenshot({
              path: require('node:path').join(
                process.env.EXCEL_EXPORT_SCREENSHOT_DIR,
                `${testId}-${page.viewportSize().width}-open.png`
              ),
              fullPage: !bodyIds[id]
            });
          }
          if (!bodyIds[id]) {
            near(
              panelBox.y + panelBox.height,
              id === 'TaskByEquipment' ||
                id === 'TaskByUser' ||
                id === 'AddOrder'
                ? anchorBox.y + anchorBox.height
                : footerBox.y + footerBox.height,
              'panel bottom aligns with footer'
            );
          }
          near(
            footerBox.height,
            footerBefore.height,
            'footer height unchanged'
          );
          if (!bodyIds[id]) {
            assert(
              panelBox.x >= opened.x + opened.width - 1,
              'panel does not overlap table'
            );
          }
          assert.equal(
            requests.length,
            requestedBefore,
            'opening does not start export'
          );
          const exportButton = page.getByTestId(testId + '-ExportButton');
          assert(await exportButton.isDisabled(), 'empty selection disabled');
          // Без отступа новая кнопка может оказаться точно под указателем старой.
          // Проверяем настоящее повторное наведение, а не mousemove в той же точке.
          await page.mouse.move(0, 0);
          await exportButton.locator('..').hover();
          const hint = page
            .locator('.tooltip-yui-kit__hint_show')
            .filter({ hasText: 'Выберите хотя бы один столбец' });
          await hint.waitFor();
          const hintBox = await hint.boundingBox();
          assert(
            hintBox.x >= 0 &&
              hintBox.x + hintBox.width <= page.viewportSize().width,
            'disabled export tooltip stays inside the viewport'
          );
          await page.mouse.move(0, 0);
          const rows = page.locator(`[data-testid^="${testId}-TbodyRow"]`);
          const labels = await rows.allTextContents();
          if (id === 'TaskByTOperationMetalloworking') {
            // Не выводим ожидаемый набор из export definitions: так пропуски незаметны.
            const workpieceHeaders = ['Заготовка', 'Параметры заготовки'];
            const mainHeaders = await table.locator('th').allTextContents();
            for (const label of workpieceHeaders) {
              assert(
                mainHeaders.some(header => header.trim() === label),
                `main table has ${label}`
              );
              assert(
                labels.some(header => header.trim() === label),
                `export selector has ${label}`
              );
            }
            if (!process.env.EXCEL_EXPORT_EMPTY_TASKS) {
              // Сверяем значения основной таблицы, а не только наличие заголовков.
              const materialColumn = mainHeaders.findIndex(
                header => header.trim() === 'Заготовка'
              );
              const materialCell = table
                .locator('tbody tr')
                .filter({
                  hasText: taskPosition.entity.name
                })
                .first()
                .locator(':scope > td')
                .nth(materialColumn);
              const parametersCell = table
                .locator('td[data-testid$="-WorkpieceParameters"]')
                .first();
              assert.equal((await materialCell.textContent()).trim(), 'Сталь');
              assert.equal(
                (
                  await parametersCell
                    .getByTestId('TableZag-length-Value')
                    .textContent()
                ).trim(),
                '120'
              );
              assert.equal(
                (
                  await parametersCell
                    .getByTestId('TableZag-length-Unit')
                    .textContent()
                ).trim(),
                'мм'
              );
              assert.equal(
                await parametersCell
                  .getByTestId('TableZag-width-Value')
                  .count(),
                0,
                'unused workpiece characteristics are not shown'
              );
            }
            assert.equal(
              Math.sign(
                labels.findIndex(
                  label => label.trim() === workpieceHeaders[0]
                ) -
                  labels.findIndex(
                    label => label.trim() === workpieceHeaders[1]
                  )
              ),
              Math.sign(
                mainHeaders.findIndex(
                  label => label.trim() === workpieceHeaders[0]
                ) -
                  mainHeaders.findIndex(
                    label => label.trim() === workpieceHeaders[1]
                  )
              ),
              'workpiece columns follow the main table order'
            );
          }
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
            content: el.scrollHeight,
            width: el.clientWidth,
            contentWidth: el.scrollWidth
          }));
          if (inDashboard) {
            assert(
              scroll.contentWidth <= scroll.width + 1,
              'compact column labels fit without horizontal scrolling'
            );
          }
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
          if (bodyIds[id]) {
            const footerAfterScroll = await page
              .getByTestId(testId + '-Modal-Bottom')
              .evaluate(el => ({
                bottom: el.getBoundingClientRect().bottom,
                parentBottom: el.parentElement.getBoundingClientRect().bottom,
                parentPadding: parseFloat(
                  getComputedStyle(el.parentElement).paddingBottom
                )
              }));
            near(
              footerAfterScroll.bottom,
              footerAfterScroll.parentBottom - footerAfterScroll.parentPadding,
              'scrolling the column list preserves only the parent bottom padding'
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
            if (id.startsWith('TaskByTOperation')) {
              assert.equal(
                sent.filters.taskId,
                589,
                'operation export keeps the task from the URL'
              );
              assert.equal(sent.filters.operationTypeId, 26);
              assert.equal(
                sent.filters.productionOperationType,
                props.productionOperationType
              );
            }
            if (id === 'TaskByEquipment' || id === 'TaskByUser') {
              assert.equal(
                sent.filters.taskId,
                props.taskId === 'null' ? null : Number(props.taskId),
                'route null means all tasks; a numeric route keeps its task filter'
              );
              assert.equal(
                id === 'TaskByEquipment'
                  ? sent.filters.equipmentId
                  : sent.filters.userId,
                Number(
                  id === 'TaskByEquipment' ? props.equipmentId : props.userId
                ),
                'the export uses the entity from the real page route'
              );
            }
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
          if (bodyIds[id]) {
            await button.click();
            await panel.waitFor();
            await checkboxes.first().locator('..').click();
            await page.getByTestId(testId + '-Modal-Main-CloseButton').click();
            await panel.waitFor({ state: 'hidden' });
            assert.equal(
              await table.locator('th.selected-th').count(),
              0,
              'closing modal clears highlights'
            );
            await button.click();
            await panel.waitFor();
            assert(
              await checkboxes.evaluateAll(items =>
                items.every(input => !input.checked)
              ),
              'modal close resets selection'
            );
            // YUI игнорирует закрытие в первые 300 мс анимации открытия.
            await page.waitForTimeout(400);
            await page.keyboard.press('Escape');
            await panel.waitFor({ state: 'hidden' });
          }
          if (inDashboard) {
            await page.waitForTimeout(300);
            near(
              (await table.boundingBox()).width,
              before.width,
              'closing restores the original dashboard columns'
            );
          }
          if (id === 'TaskByEquipment' || id === 'TaskByUser') {
            await button.click();
            await panel.waitFor();
            await checkboxes.first().locator('..').click();
            const summary = layout.locator('.accordion__summary').first();
            await summary.click();
            await panel.waitFor({ state: 'hidden' });
            await summary.click();
            await button.waitFor();
            await button.click();
            await panel.waitFor();
            assert(
              await checkboxes.evaluateAll(items =>
                items.every(input => !input.checked)
              ),
              'collapsing clears the external panel and its selection'
            );
            await page.getByTestId(testId + '-Buttons-Cancel').click();
            await panel.waitFor({ state: 'hidden' });
          }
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
