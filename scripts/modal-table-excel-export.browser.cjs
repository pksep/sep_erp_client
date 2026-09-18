const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const shared = require('@pksep/zod-shared');
const {
  checkExcelColumnGroupStyle
} = require('./fixtures/excel-column-group-style.cjs');

const date = '2026-09-10T08:00:00Z';
const spec = (id, name) => ({
  id,
  name,
  designation: `К-${id}`,
  quantity: 2,
  measureId: 1,
  order: id,
  discontinued: false
});
const operation = {
  id: 7,
  idx: 0,
  name: 26,
  full_name: 'Сборочная',
  preTime: 5,
  helperTime: 1,
  mainTime: 2,
  equipment: '[]',
  instrument: '[]',
  instrumentOsn: '[]',
  instrumentMer: '[]',
  marks: [],
  work_start_calc_type: 'automatic'
};
const operationCard = {
  ...operation,
  eqList: '[]',
  instrumentList: '[]',
  instrumentOsnList: '[]',
  instrumentMerList: '[]',
  description: 'Сохранённая операция',
  typeOperation: { id: 26, name: 'Сборочная', workStartCalcType: 'automatic' }
};
const companyCard = {
  id: 7,
  name: 'Компания QA',
  inn: '0012345678',
  cpp: '001234567',
  description: 'Примечание компании',
  type: ['provider'],
  requisites: [{ title: { type: 'phone' }, value: '+7 999 123-45-67' }],
  documents: [],
  contacts: [
    { id: 2, initial: 'Контакт QA', position: 'Менеджер', requisites: [] }
  ],
  materials: [
    { id: 2, name: 'Сталь', aliases: [{ id: 1, alias: 'Лист тестовый' }] }
  ],
  instruments: [],
  equipments: [],
  inventary: []
};
const product = {
  id: 1,
  name: 'Изделие для проверки',
  designation: 'ИЗД-1',
  articl: 'АРТ-01',
  quantity: 10,
  in_kit: 1,
  deficit: -3,
  deficit_by_sclad: -4,
  production_ordered: 2,
  attention: false,
  discontinued: false,
  description: '',
  documents: [],
  shipments: [],
  listCbed: [spec(2, 'Сборка')],
  listDetal: [spec(3, 'Деталь')],
  listPokDet: [spec(4, 'Крепёж')],
  materialList: [spec(5, 'Материал')],
  techProcesses: { operations: [operation] }
};
const child = {
  ...product,
  id: 2,
  name: 'Сборка',
  designation: 'СБ-2',
  listCbed: [],
  listDetal: [],
  materialList: [],
  listPokDet: [],
  assemble: [],
  kolForIzd: 2
};
const detal = {
  ...child,
  id: 3,
  name: 'Деталь',
  designation: 'Д-3',
  metaloworking: [],
  mat_za_obj: {
    name: 'Сталь',
    characteristics: { length: { used: true, znach: 20 } }
  }
};
const shipment = {
  id: 11,
  parent_id: null,
  productId: 1,
  product,
  number_order: 'Заказ-11',
  kol: 2,
  shipped: 0,
  date_order: date,
  date_shipments: date,
  warehouse_readiness_date: date,
  status: 'Заказано',
  base: 'Основание',
  company: { id: 1, name: 'Заказчик' },
  description: '',
  documents: [],
  managers: { login: 'Менеджер' },
  lvl_complectation: 50
};
const assembly = {
  id: 8,
  cbed_id: 1,
  type_izd: 'cbed',
  cbed: product,
  kolvo_shipments: 4,
  kolvo_create: 1,
  collected: 1,
  precentCreated: 25,
  shipment,
  cbeds: [child],
  detal: [detal],
  assembleShipments: [],
  documents: []
};
const material = id => ({
  id,
  name: id === 4 ? 'Крепёж' : 'Материал',
  quantity: 3,
  in_kit: 1,
  deficit: -2,
  deficit_by_sclad: -5,
  delivery_ordered: 2,
  units_measurement: [{ unitTypeId: 1, convertRate: 1, isBase: true }],
  documents: [],
  description: ''
});
const deep = id => ({
  childId: id,
  childName: id === 2 ? 'Сборка' : id === 3 ? 'Деталь' : 'Материал',
  childDesignation: `К-${id}`,
  parendId: 1,
  parentType: 'cbed',
  parentName: product.name,
  parentDesignation: product.designation,
  needsBySpecification: 2,
  needsTotal: 4,
  freeQuantity: 1,
  quantity: 2,
  inKit: 1,
  complectationDeficit: 3,
  deficitBySclad: 5,
  totalDeficit: -3,
  parentCollected: 1,
  productionOrdered: 2,
  measureId: 1,
  percentCreated: 25
});
const graph = {
  ...product,
  cbedGraph: [
    {
      ...child,
      parent_id: 1,
      parent_type: 'product',
      parent_designation: product.designation,
      needs: 2
    }
  ],
  detalsGraph: [
    {
      ...detal,
      parent_id: 2,
      parent_type: 'cbed',
      parent_designation: child.designation,
      needs: 3,
      mat_zag: 5,
      characteristic: [{ znach: 1 }],
      workpiece_characterization: { length: 200, width: 50 }
    }
  ],
  materialGraph: [1, 2, 3].map((instance_type, i) => ({
    ...material(i + 5),
    instance_type,
    needs: 2,
    count_to_obj: 2
  }))
};
const waybill = type => ({
  id: 15,
  name: 'НК-15',
  type_сoming: type,
  documents: [],
  description: '',
  company: { name: 'Поставщик' },
  waybill_product: [
    {
      id: 1,
      entity_type: 'cbed',
      cbed: child,
      quantity: 3,
      sum: -2,
      description: 'Примечание',
      ez: { short_name: 'pcs' }
    }
  ]
});

const cases = [
  ...[false, true].map(isChild => [
    isChild ? 'ProductionTaskCard-Child' : 'ProductionTaskCard',
    'Production/ModalOneProductionTaskNew',
    { id: isChild ? 8 : 7 },
    Object.fromEntries(
      Object.entries(shared.ProductionTaskCardExcelColumnDefinitions).filter(
        ([key]) => !isChild || key !== 'positions.transferable'
      )
    )
  ]),
  [
    'OperationCard',
    'BaseDetal/ModalAddOperation',
    {
      operation: { id: 7 },
      entityType: 'detal',
      isCanUpdateTechProcess: true,
      techProcessId: 7
    },
    shared.OperationCardExcelColumnDefinitions
  ],
  [
    'CompanyCard',
    'Company/ModalCompany',
    { id: 7 },
    shared.CompanyCardExcelColumnDefinitions
  ],
  [
    'TechProcess',
    'BaseDetal/ModalTechProcess',
    { techProcessId: 7, entityId: 3, entityType: 'detal', documents: [] },
    shared.TechProcessExcelExportColumnDefinitions
  ],
  ...['product', 'cbed'].map(type => [
    'FullSpecification-' + type,
    'BaseProduct/ModalComplect',
    { id: 1, type },
    shared.FullSpecificationExcelColumnDefinitions
  ]),
  [
    'ShipmentSpecification',
    'IssueShipment/ModalShipmentComplect',
    { shipment },
    shared.ShipmentSpecificationExcelExportColumnDefinitions
  ],
  [
    'LegacySpecification',
    'IssueShipment/ModalComplect',
    { shipmentId: 11, shipments: shipment },
    shared.getShipmentSpecificationExcelColumnDefinitions(true)
  ],
  [
    'ShipmentPositions',
    'IssueShipment/ModalShipments',
    { idShipments: 11, shipmentSclad: true },
    shared.ShipmentExcelExportColumnDefinitions
  ],
  [
    'ShortDeficit',
    'Sclad/Complect/ModalsDeficit/ModalDeficitForObject',
    { assembleId: 8, entityType: shared.IzdType.cbed },
    shared.getDeficitModalExcelColumnDefinitions(false)
  ],
  [
    'DeepDeficit',
    'Sclad/Complect/ModalsDeficit/ModalDeepDeficitForObject',
    { assembly },
    shared.getDeficitModalExcelColumnDefinitions(true)
  ],
  ...['assemblyId', 'productId', 'cbedId'].map(key => [
    'Complectation-' + key,
    'Sclad/Complect/ModalAddWaybill',
    {
      [key]: key === 'assemblyId' ? 8 : 1,
      typeOpen: process.env.EXCEL_EXPORT_WAYBILL_MODE || 'see'
    },
    shared.ComplectationWaybillExcelColumnDefinitions
  ]),
  [
    'Dispatch',
    'Sclad/IssueToPull/ModalShComlit',
    { shipmentsId: 11, selectedShipments: [shipment] },
    shared.ShipmentDispatchExcelExportColumnDefinitions
  ],
  ...Object.values(shared.WaybilTypeComingEnums).map(type => [
    'Receipt-' + type,
    'Sclad/ComingToSclad/ModalUpComing',
    { waybillId: 15, order: waybill(type) },
    shared.getWaybillPositionsExcelColumnDefinitions(type)
  ])
];

/** Пока запрос удерживается тестом, окно показывает только штатный центральный loader. */
async function checkWaybillLoading(page, id, phase) {
  const modal = page.getByTestId('ModalReview');
  const loader = modal.locator('.modal-right__loader');
  await loader.waitFor();
  await page.waitForTimeout(400);
  assert.equal(
    await modal.locator('.modal-right__bottom').count(),
    0,
    id + ': no footer shell while ' + phase
  );
  assert.equal(
    await modal.locator('table').count(),
    0,
    id + ': no stale tables while ' + phase
  );
  const { bounds, spinner } = await modal.evaluate(element => ({
    bounds: element.getBoundingClientRect().toJSON(),
    spinner: element
      .querySelector('.modal-right__loader')
      .getBoundingClientRect()
      .toJSON()
  }));
  if (process.env.EXCEL_EXPORT_LOADING_SCREENSHOT)
    await page.screenshot({
      path: process.env.EXCEL_EXPORT_LOADING_SCREENSHOT
    });
  assert(bounds && spinner, id + ': loading bounds');
  assert(
    Math.abs(spinner.x + spinner.width / 2 - bounds.x - bounds.width / 2) < 2,
    id + ': loader horizontally centered ' + JSON.stringify({ bounds, spinner })
  );
  assert(
    Math.abs(spinner.y + spinner.height / 2 - bounds.y - bounds.height / 2) < 2,
    id + ': loader vertically centered ' + JSON.stringify({ bounds, spinner })
  );
}

/** Реальные компоненты и правое окно; подменены только ответы API, записей в ERP нет. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const failures = [];
  try {
    for (const [id, component, props, definitions] of cases) {
      if (
        process.env.EXCEL_EXPORT_MODAL &&
        process.env.EXCEL_EXPORT_MODAL !== id
      )
        continue;
      if (process.env.EXCEL_EXPORT_TRACE) console.log('START', id);
      const page = await browser.newPage({
        viewport: {
          width: Number(process.env.EXCEL_EXPORT_VIEWPORT_WIDTH || 1720),
          height: Number(process.env.EXCEL_EXPORT_VIEWPORT_HEIGHT || 900)
        }
      });
      const requests = [],
        errors = [],
        paths = new Set(),
        forbidden = [];
      let releaseMainData = () => {};
      let mainDataGate = id.startsWith('Complectation-')
        ? new Promise(resolve => {
            releaseMainData = resolve;
          })
        : Promise.resolve();
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/erp398-modal-check', route =>
        route.fulfill({
          contentType: 'text/html',
          body: '<html><body style="margin:0"><div id="app"><div id="check"></div></div></body></html>'
        })
      );
      await page.route('**/*', async route => {
        const path = new URL(route.request().url()).pathname;
        if (!path.startsWith('/dev-erp-api/') && !path.startsWith('/api/'))
          return route.fallback();
        paths.add(path);
        if (
          id.startsWith('Complectation-') &&
          (/\/assemble\/(?:waybill\/)?8$/.test(path) ||
            /\/(?:product|cbed)\/one\/?$/.test(path))
        ) {
          await mainDataGate;
        }
        const method = route.request().method();
        if (id.startsWith('ProductionTaskCard')) {
          if (path.includes('/production-task/by-id/')) {
            const taskId = Number(path.split('/').pop());
            return route.fulfill({
              json: {
                id: taskId,
                working_type: 'ass',
                parent_production_task_id: taskId === 8 ? 5 : null,
                subtask_number: 2,
                due_data: date,
                description: 'Сохранённое ПЗ',
                details_filters: { byOrder: { orderId: [11] } },
                children: [],
                workingPosition: [
                  {
                    id: 9,
                    idx: 0,
                    cbed: child,
                    myQuantity: 6,
                    kolvo_shipments: 10,
                    kolvo_create: 2,
                    operationExecutionTime: 8,
                    shipment: { number_order: '26-11', date_shipments: date }
                  }
                ],
                production_operation_pos: [
                  {
                    id: 1,
                    ass_id: 9,
                    type: 'ass',
                    quantity: 6,
                    idx: 0,
                    countByProductionTask: 6,
                    maxAvailable: 2,
                    operation_positions: [
                      { operation_id: 7, user_id: 2, count_created: 2 }
                    ]
                  }
                ]
              }
            });
          }
          if (path.endsWith('/production-task/display-numbers'))
            return route.fulfill({
              json: [
                {
                  productionTaskId: props.id,
                  displayNumber: props.id === 8 ? '5.2' : '7'
                }
              ]
            });
          if (/\/shipments\/attributes\/?$/.test(path))
            return route.fulfill({
              json: [{ id: 11, number_order: '26-11', date_shipments: date }]
            });
          if (path.includes('/users/'))
            return route.fulfill({
              json: [
                {
                  id: 2,
                  login: 'Сотрудник QA',
                  tabel: '0002',
                  initial: 'Сотрудник QA'
                }
              ]
            });
        }
        if (['PUT', 'DELETE', 'PATCH'].includes(method)) {
          forbidden.push(method + ' ' + path);
          return route.fulfill({ status: 400, json: {} });
        }
        if (path.endsWith('/excel-exports')) {
          if (method === 'GET')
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
            json: { id: 'modal-' + requests.length, status: 'queued' }
          });
        }
        if (path.includes('/excel-exports/'))
          return route.fulfill({
            json: { id: 'modal', status: 'completed', rowCount: 1 }
          });
        if (
          method === 'POST' &&
          !/\/(?:(?:product|cbed|detal)\/one\/?|(?:product|cbed)\/(?:graph-childrens|getinclude\/\d+)|shipments\/getinclude\/\d+\/?|specification\/attributes\/?|assemble\/deficit\/deep|companies\/include|deliveries\/by-company\/\d+|operation\/typeoperation\/get)$/.test(
            path
          )
        ) {
          forbidden.push(method + ' ' + path);
          return route.fulfill({ status: 400, json: {} });
        }
        if (path.endsWith('/operation/operation/get/7'))
          return route.fulfill({ json: operationCard });
        if (path.includes('/operation/typeoperation/'))
          return route.fulfill({ json: [operationCard.typeOperation] });
        if (
          path.endsWith('/companies/7') ||
          path.endsWith('/companies/include')
        )
          return route.fulfill({ json: companyCard });
        if (path.includes('/deliveries/by-company/'))
          return route.fulfill({
            json: [
              {
                id: 3,
                number_order: 'Заказ QA',
                number_check: 'Счёт QA',
                count: 0,
                date_shipments: date,
                createdAt: date,
                status_computed: 'ordered',
                positions_count: 0
              }
            ]
          });
        if (path.includes('/tech-process/'))
          return route.fulfill({
            json: {
              id: 7,
              operations: [operation],
              documents: [],
              description: '',
              isCanUpdated: true
            }
          });
        if (path.includes('/specification/attributes/'))
          return route.fulfill({ json: { cbeds: [child], detals: [detal] } });
        if (path.includes('/settings/typeedizm'))
          return route.fulfill({
            json: [{ id: 1, name: 'Штуки', short_name: 'pcs' }]
          });
        if (path.includes('/graph-childrens'))
          return route.fulfill({ json: graph });
        if (path.includes('/assemble/deficit/deep'))
          return route.fulfill({
            json: {
              cbeds: [deep(2)],
              detals: [deep(3)],
              pokDets: [deep(4)],
              materials: [deep(5)]
            }
          });
        if (path.includes('/assemble/deficit/components/'))
          return route.fulfill({
            json: {
              cbeds: [child],
              detals: [detal],
              pokDets: [material(4)],
              materials: [material(5)]
            }
          });
        if (/\/assemble\/(?:waybill\/)?8$/.test(path))
          return route.fulfill({
            json: {
              ...assembly,
              materialPok: [material(4)],
              material: [material(5)],
              stockOrders: []
            }
          });
        if (/\/material\/material\/get\//.test(path))
          return route.fulfill({
            json: material(Number(path.split('/').at(-2)))
          });
        if (/\/cbed\/one\/?$/.test(path))
          return route.fulfill({
            json:
              route.request().postDataJSON()?.id === 2
                ? child
                : {
                    ...product,
                    cbeds: [child],
                    detals: [detal],
                    materials: [material(5)]
                  }
          });
        if (/\/detal\//.test(path) && /one|get/.test(path))
          return route.fulfill({ json: detal });
        if (/\/product\/one\/?$/.test(path))
          return route.fulfill({
            json: {
              ...product,
              cbeds: [child],
              detals: [detal],
              materials: [material(5)]
            }
          });
        if (/\/(product|cbed)\/getinclude\//.test(path))
          return route.fulfill({
            json: { ...product, shipments: [], documents: [] }
          });
        if (
          /\/shipments\/(light|oneships|getinclude|complectation)\//.test(path)
        )
          return route.fulfill({
            json: {
              ...shipment,
              childrens: [
                {
                  ...shipment,
                  id: 12,
                  product: {
                    ...product,
                    name: 'Дочерняя позиция',
                    articl: 'АРТ-02'
                  }
                }
              ]
            }
          });
        if (/\/stock-order\/by-obj-id\//.test(path))
          return route.fulfill({ json: [] });
        if (path.includes('/waybill/15'))
          return route.fulfill({ json: props.order });
        if (/pagination/.test(path))
          return route.fulfill({ json: { rows: [], count: 0 } });
        return route.fulfill({ json: [] });
      });
      try {
        await page.goto(
          `${process.env.EXCEL_EXPORT_BASE_URL || 'http://127.0.0.1:8180'}/erp398-modal-check`
        );
        if (process.env.EXCEL_EXPORT_TRACE) console.log('MOUNT', id);
        await page.evaluate(
          async ({ component, props }) => {
            const source = await (await fetch('/src/main.ts')).text();
            const dep = name =>
              source.match(
                new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
              )[1];
            const { createApp, h, reactive, nextTick } = await import(
              dep('vue')
            );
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
                  name: 'production-task-by-toperation',
                  path: '/qa-assembly-operation',
                  component: { render: () => null }
                },
                {
                  name: 'task-by-toperation-metalloworking',
                  path: '/qa-metal-operation',
                  component: { render: () => null }
                },
                { path: '/:pathMatch(.*)*', component: { render: () => null } }
              ]
            });
            await router.push('/production/assembly');
            const { default: Page } = await import(
              '/src/components/' + component + '.vue'
            );
            const { default: Loader } = await import('/src/UI/Loader.vue');
            const state = reactive({
              ...props,
              open: false,
              dataTestid: 'ModalReview'
            });
            const app = createApp({ render: () => h(Page, state) });
            window.reviewProps = state;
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
            const policies = await import(
              '/src/utils/permissions/permission-policies.ts'
            );
            const { default: permissionDisabled } = await import(
              '/src/utils/directives/v-permission-disabled.ts'
            );
            const permissionKeys = new Set();
            const collectPermissions = value => {
              if (!value || typeof value !== 'object') return;
              if (value.resource && value.action)
                permissionKeys.add(`${value.resource}:${value.action}`);
              Object.values(value).forEach(collectPermissions);
            };
            Object.values(policies).forEach(collectPermissions);
            // Проверка сохранённой карточки также открывает разрешённый режим редактирования.
            permissionKeys.add('catalog.companies:update');
            usePermissionsStore(pinia).$patch({
              _permissionKeys: [...permissionKeys],
              _roleId: 1,
              _loaded: true,
              _available: true
            });
            app.directive('permission-disabled', permissionDisabled);
            app.mount('#check');
            const style = document.createElement('link');
            style.rel = 'stylesheet';
            style.href = '/node_modules/@pksep/yui/dist/style.css';
            document.head.append(style);
            await import('/node_modules/@fontsource-variable/inter/index.css');
            await import('/src/assets/style/style.css');
            await import('/src/App.vue?vue&type=style&index=1&lang.css');
            await nextTick();
            state.open = true;
          },
          { component, props }
        );
        if (id.startsWith('Complectation-')) {
          await checkWaybillLoading(page, id, 'initial load');
          releaseMainData();
        }
        const buttons = page.locator(
          '.table-excel-export-control__button:visible'
        );
        await buttons.first().waitFor({ timeout: 30000 });
        if (process.env.EXCEL_EXPORT_TRACE) console.log('BUTTON', id);
        // Полный дефицит: сначала проверяется выгрузка всего окна, без выделения строк.
        const button = id === 'DeepDeficit' ? buttons.last() : buttons.first();
        await page.waitForFunction(
          () =>
            [
              ...document.querySelectorAll(
                '.table-excel-export-control__button'
              )
            ].some(el => el.offsetWidth && !el.disabled),
          { timeout: 30000 }
        );
        await page.evaluate(() => document.fonts.ready);
        if (id === 'ShortDeficit' || id === 'DeepDeficit') {
          const sizes = await button.evaluate(el => ({
            exportHeight: el.getBoundingClientRect().height,
            others: [
              ...el.closest('.modal-right__bottom').querySelectorAll('button')
            ]
              .filter(
                item =>
                  item !== el && !item.closest('.table-excel-export-control')
              )
              .map(item => item.getBoundingClientRect().height)
              .filter(Boolean)
          }));
          assert(
            sizes.others.length &&
              sizes.others.every(
                height => Math.abs(height - sizes.exportHeight) <= 1
              ),
            id +
              ': export matches footer button height ' +
              JSON.stringify(sizes)
          );
        }
        if (id === 'LegacySpecification') {
          assert(
            await button.evaluate(el =>
              Boolean(el.closest('.modal-right__bottom'))
            ),
            'shipment complectation export is in standard footer'
          );
        }
        assert.deepEqual(
          await page.evaluate(() => window.componentErrors),
          [],
          id + ': component errors'
        );
        assert.equal(
          await page
            .getByText('Таблица не загрузилась', { exact: true })
            .count(),
          0,
          id + ': source failed'
        );
        // Расходные материалы в исходном окне свёрнуты; раскрываем как пользователь.
        for (const summary of await page
          .locator(
            '.accordion:not(.accordion_open) > .accordion__summary:visible'
          )
          .all())
          await summary.click();
        if (
          ['TechProcess', 'OperationCard', 'CompanyCard'].includes(id) ||
          id.startsWith('ProductionTaskCard')
        ) {
          const footer = button.locator(
            'xpath=ancestor::*[contains(@class,"modal-right__bottom")][1]'
          );
          const height = (await button.boundingBox()).height;
          for (const neighbor of await footer.locator('button:visible').all()) {
            if ((await neighbor.textContent()).trim() === 'Печать') continue;

            assert(
              Math.abs((await neighbor.boundingBox()).height - height) < 1,
              id +
                ': export has standard footer button height ' +
                JSON.stringify({
                  height,
                  neighbor: await neighbor.textContent(),
                  neighborHeight: (await neighbor.boundingBox()).height
                })
            );
          }
          const printOrder = await footer
            .locator('button:visible')
            .evaluateAll(buttons => {
              const printButton = buttons.find(
                item => item.textContent.trim() === 'Печать'
              );
              const exportButton = buttons.find(item =>
                item.closest('.table-excel-export-control')
              );

              return {
                hasPrint: Boolean(printButton),
                hasExport: Boolean(exportButton),
                isPrintBeforeExport: Boolean(
                  printButton &&
                    exportButton &&
                    printButton.compareDocumentPosition(exportButton) &
                      Node.DOCUMENT_POSITION_FOLLOWING
                )
              };
            });
          assert.equal(printOrder.hasPrint, true, id + ': printing restored');
          assert.equal(
            printOrder.hasExport,
            true,
            id + ': Excel export remains in footer'
          );
          assert.equal(
            printOrder.isPrintBeforeExport,
            true,
            id + ': printing is placed before Excel export'
          );
        }
        if (id.startsWith('Complectation-')) {
          const actions = page.getByTestId(
            'ModalAddWaybill-ControlButtons-Container'
          );
          const refresh = page.getByTestId(
            'ModalAddWaybill-ControlButtons-ActualizeButton'
          );
          if (await refresh.count()) {
            const exportHeight = (await button.boundingBox()).height;
            for (const neighbor of await actions
              .locator('button:visible')
              .all()) {
              assert(
                Math.abs((await neighbor.boundingBox()).height - exportHeight) <
                  1,
                id +
                  ': export matches all footer buttons ' +
                  JSON.stringify({
                    exportHeight,
                    neighbor: await neighbor.textContent(),
                    height: (await neighbor.boundingBox()).height
                  })
              );
            }
            mainDataGate = new Promise(resolve => {
              releaseMainData = resolve;
            });
            await refresh.click();
            await checkWaybillLoading(page, id, 'refresh');
            releaseMainData();
            await actions.waitFor();
            await page
              .locator('.modal-right__loader')
              .waitFor({ state: 'hidden' });
          }
          assert.equal(
            await actions.evaluate(
              el =>
                el.parentElement
                  .closest('.modal-right__bottom')
                  ?.querySelectorAll('table').length ?? -1
            ),
            0,
            id + ': footer contains no tables'
          );
          assert.equal(
            await page
              .locator(
                '.modal-right__main .modal-add-waybill__table, .modal-right__main [data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTable"]'
              )
              .count(),
            7,
            id + ': all tables in main scroll area'
          );
          if (process.env.EXCEL_EXPORT_SCREENSHOT)
            await page.screenshot({
              path: process.env.EXCEL_EXPORT_SCREENSHOT
            });
        }
        if (id.startsWith('ProductionTaskCard')) {
          const description = page.locator(
            '.modal-one-product-task__description textarea'
          );
          await description.fill('Несохранённое описание');
          await description.press('Tab');
          assert(
            await button.isDisabled(),
            'Dirty production task cannot export saved values'
          );
          await description.fill('Сохранённое ПЗ');
          await description.press('Tab');
          assert(
            !(await button.isDisabled()),
            'Restoring task fields allows export without saving'
          );
          const headers = await page
            .locator('.production-task-family-position-table thead th')
            .allTextContents();
          assert.equal(
            headers.some(header => header.includes('Можно разделить ПЗ')),
            id === 'ProductionTaskCard'
          );
        }
        if (id === 'OperationCard') {
          const time = page
            .getByTestId('ModalReview-MainTimeInput')
            .locator('input');
          await time.fill('99');
          await time.press('Tab');
          assert(
            await button.isDisabled(),
            'Dirty operation cannot export saved values as if they were the draft'
          );
          assert.equal(
            requests.length,
            0,
            'Editing does not enqueue or save anything'
          );
          await time.fill('2');
          await time.press('Tab');
          assert(
            !(await button.isDisabled()),
            'Restoring saved values enables export'
          );
        }
        if (id === 'CompanyCard') {
          await page
            .getByPlaceholder('Поиск по номеру счета и заказа')
            .fill('QA');
          await page
            .locator('.select_attachment')
            .getByPlaceholder('Поиск', { exact: true })
            .fill('лист');
        }
        await button.click();
        const panel = page.locator(
          '.table-excel-export-control__column-selection_modal:visible'
        );
        await panel.waitFor();
        const checkboxes = panel.locator('input[type="checkbox"]');
        assert.equal(
          await checkboxes.count(),
          Object.keys(definitions).length + 1,
          id + ': available columns'
        );
        const labels = await panel.locator('tbody tr').allTextContents();
        assert(
          !(await panel.textContent()).includes(' — '),
          id + ': no repeated group separators'
        );
        assert.deepEqual(
          await panel.locator('.export-table__group-title').allTextContents(),
          [
            ...new Set(
              Object.values(definitions)
                .map(item => item.group)
                .filter(Boolean)
            )
          ],
          id + ': one subheading per group'
        );
        await checkExcelColumnGroupStyle(page, panel, id);
        if (process.env.EXCEL_EXPORT_GROUP_SCREENSHOT) {
          await page.screenshot({
            path: process.env.EXCEL_EXPORT_GROUP_SCREENSHOT
          });
        }
        for (const definition of Object.values(definitions))
          assert(
            labels.some(text => text.includes(definition.header)),
            id + ': ' + definition.header
          );
        await checkboxes.first().locator('..').click();
        assert.equal(
          await checkboxes.first().isChecked(),
          true,
          id + ': select all'
        );
        assert.equal(
          await page.locator('th.selected-th').count(),
          id === 'OperationCard'
            ? 4
            : id.startsWith('ProductionTaskCard')
              ? id === 'ProductionTaskCard'
                ? 22
                : 21
              : id === 'CompanyCard'
                ? 15
                : Object.keys(definitions).length,
          id + ': highlighting'
        );
        // Ключ в начале списка не перемещается в конец после выключения/включения.
        await checkboxes.nth(1).locator('..').click();
        assert.equal(
          await checkboxes.nth(1).isChecked(),
          false,
          id + ': uncheck one'
        );
        assert.equal(
          await checkboxes.first().isChecked(),
          false,
          id + ': master unchecked'
        );
        await checkboxes.nth(1).locator('..').click();
        assert.equal(
          await checkboxes.nth(1).isChecked(),
          true,
          id + ': recheck one'
        );
        assert.equal(
          await checkboxes.first().isChecked(),
          true,
          id + ': master restored'
        );
        const modal = page.locator(
          '.table-excel-export-control__modal:visible'
        );
        const submit = modal.getByRole('button', {
          name: 'Экспортировать',
          exact: true
        });
        const box = await submit.boundingBox();
        assert(
          box &&
            box.y + box.height <= page.viewportSize().height &&
            box.x + box.width <= page.viewportSize().width,
          id + ': footer in viewport'
        );
        const scroll = await panel
          .locator('.scroll-wrapper__slot')
          .last()
          .evaluate(el => ({
            height: el.clientHeight,
            total: el.scrollHeight,
            overflow: getComputedStyle(el).overflowY
          }));
        if (Object.keys(definitions).length > 20)
          assert(
            scroll.total > scroll.height &&
              ['auto', 'scroll'].includes(scroll.overflow),
            id + ': internal scroll'
          );
        await submit.click();
        await panel.waitFor({ state: 'hidden' });
        assert.deepEqual(
          requests[0]?.columns,
          Object.keys(definitions),
          id + ': canonical request order'
        );
        if (id === 'OperationCard')
          assert.deepEqual(requests[0].filters, { operationId: 7 });
        if (id.startsWith('ProductionTaskCard')) {
          assert.equal(requests[0].reportType, 'production.task-card');
          assert.deepEqual(requests[0].filters, {
            productionTaskId: id === 'ProductionTaskCard' ? 7 : 8
          });
          assert.deepEqual(Object.keys(requests[0]).sort(), [
            'columns',
            'filters',
            'reportType'
          ]);
        }
        if (id === 'CompanyCard')
          assert.deepEqual(requests[0].filters, {
            companyId: 7,
            deliveries: { searchString: 'QA', statuses: [] },
            supplied: { category: 'material', search: 'лист' }
          });
        await button.click();
        await panel.waitFor();
        assert.equal(
          await panel.locator('input:checked').count(),
          0,
          id + ': reopened selection is reset'
        );
        assert.equal(
          await page.locator('th.selected-th').count(),
          0,
          id + ': highlight reset'
        );
        await modal
          .getByRole('button', { name: 'Отменить', exact: true })
          .click();
        await panel.waitFor({ state: 'hidden' });
        if (id === 'OperationCard') {
          await page.evaluate(() => {
            window.reviewProps.open = false;
          });
          await page.waitForTimeout(500);
          await page.evaluate(() => {
            window.reviewProps.operation = null;
            window.reviewProps.open = true;
          });
          await button.waitFor({ state: 'visible' });
          assert(
            await button.isDisabled(),
            'New unsaved operation cannot be exported'
          );
          assert.equal(
            requests.length,
            1,
            'No draft or business write was submitted'
          );
        }
        if (id === 'CompanyCard') {
          await page.getByTestId('ModalReview-Buttons-Edit').click();
          assert.equal(
            await buttons.count(),
            0,
            'Company export is unavailable in editing mode'
          );
          assert.equal(
            requests.length,
            1,
            'Switching company to editing does not save or export'
          );
        }
        if (id === 'DeepDeficit') {
          assert.equal(
            await buttons.first().isDisabled(),
            true,
            'no selected entities'
          );
          await page
            .locator(
              '.deficit-complectation-table tbody input[type="checkbox"]'
            )
            .first()
            .locator('..')
            .click();
          await buttons.first().click();
          await panel.waitFor();
          await panel
            .locator('input[type="checkbox"]')
            .first()
            .locator('..')
            .click();
          await page
            .locator('.table-excel-export-control__modal:visible')
            .getByRole('button', { name: 'Экспортировать', exact: true })
            .click();
          await panel.waitFor({ state: 'hidden' });
          assert.deepEqual(
            requests[1].columns,
            Object.keys(
              shared.getDeficitModalExcelColumnDefinitions(true, true)
            ),
            'selected deficit columns'
          );
          assert.deepEqual(
            requests[1].filters.selectedItems.filter(group => group.ids.length),
            [{ type: 'listCbed', ids: [2] }],
            'only selected deficit entity'
          );
          assert.equal(
            requests[0].filters.selectedItems,
            undefined,
            'whole report is independent of entity selection'
          );
        }
        if (id === 'ShipmentPositions') {
          assert.deepEqual(
            requests[0].filters.positionIds,
            [11, 12],
            'all remaining positions'
          );
          await page
            .locator('.shipments-table tbody input[type="checkbox"]')
            .first()
            .locator('..')
            .click();
          await page.getByTestId('ModalReview-AddButton').click();
          await page
            .getByTestId('ModalReview-SelectedExcelExport-Button')
            .click();
          await panel.waitFor();
          await panel
            .locator('input[type="checkbox"]')
            .first()
            .locator('..')
            .click();
          await page
            .locator('.table-excel-export-control__modal:visible')
            .getByRole('button', { name: 'Экспортировать', exact: true })
            .click();
          await panel.waitFor({ state: 'hidden' });
          assert.deepEqual(
            requests[1].filters.positionIds,
            [11],
            'only added shipment position'
          );
        }
        if (id === 'Dispatch') {
          const quantity = page
            .getByTestId('ModalShComlit-TableBody-NeedByShipment')
            .locator('input');
          await quantity.fill('1');
          await quantity.press('Tab');
          assert.equal(
            await button.isDisabled(),
            true,
            'unsaved quantity blocks export'
          );
          assert.equal(
            requests.length,
            1,
            'editing quantity does not enqueue or save'
          );
          await quantity.fill('2');
          await quantity.press('Tab');
          assert.equal(
            await button.isDisabled(),
            false,
            'restoring source quantity enables export'
          );
        }
        assert.deepEqual(forbidden, [], id + ': no business writes');
        assert.deepEqual(errors, [], id + ': browser errors');
        assert.deepEqual(
          await page.evaluate(() => window.componentErrors),
          [],
          id + ': component errors after export'
        );
        console.log(
          'PASS',
          id,
          Object.keys(definitions).length,
          'columns, standard modal, request, reset'
        );
      } catch (error) {
        console.error(
          'FAIL',
          id,
          String(error),
          'componentErrors=',
          await page.evaluate(() => window.componentErrors),
          'api=',
          [...paths],
          'forbidden=',
          forbidden,
          'headers=',
          await page
            .locator('th:not(.export-table__table-th)')
            .evaluateAll(els =>
              els.map(el => ({
                text: el.textContent.trim(),
                selected: el.classList.contains('selected-th'),
                id: el.getAttribute('data-testid')
              }))
            )
        );
        failures.push(id + ': ' + error.message);
      } finally {
        releaseMainData();
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
  assert.deepEqual(failures, [], 'all modal export cases');
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
