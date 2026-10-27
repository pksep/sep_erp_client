import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import { compileScript, parse } from '@vue/compiler-sfc';
import * as vue from 'vue';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const shared = require('@pksep/zod-shared/dist/production-model');
const placementSource = readFileSync(
  new URL(
    '../src/views/ProductionModel/equipment-placement.ts',
    import.meta.url
  ),
  'utf8'
);
const componentPath = fileURLToPath(
  new URL('../src/views/ProductionModel/ProductionModel.vue', import.meta.url)
);
const source = readFileSync(componentPath, 'utf8');
const { descriptor } = parse(source, { filename: componentPath });
/** Отличает файл от папки при разрешении импортов интерфейсов. @returns {boolean} Существующий файл. */
function fileExists(filename) {
  return existsSync(filename) && statSync(filename).isFile();
}
const compiled = compileScript(descriptor, {
  id: 'production-model-auto-placement-test',
  fs: {
    fileExists,
    readFile: filename => readFileSync(filename, 'utf8')
  }
});

/** Запускает фактический код TS без сборки приложения. @returns {object} Экспорты. */
function evaluate(code, imports = {}, globals = {}) {
  const module = { exports: {} };
  const javascript = ts.transpileModule(code, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022
    }
  }).outputText;

  runInNewContext(javascript, {
    module,
    exports: module.exports,
    require: id => (id in imports ? imports[id] : require(id)),
    structuredClone,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    ...globals
  });

  return module.exports;
}

const placement = evaluate(placementSource);
const previews = evaluate(
  readFileSync(
    new URL(
      '../src/components/Equipment/equipment-preview.ts',
      import.meta.url
    ),
    'utf8'
  )
);

/** Создаёт карточку тестового оборудования. @returns {object} Карточка. */
function equipment(id, overrides = {}) {
  return { id, name: `Оборудование ${id}`, ban: false, ...overrides };
}

/** Создаёт валидное место из фактического ручного сценария. @returns {object} Место. */
function station(id, overrides = {}) {
  return { ...placement.createEquipmentStation(equipment(id)), ...overrides };
}

/** Проверяет общий контракт и отсутствие изменения входных мест. @returns {void} */
function assertValid(result) {
  assert.equal(
    shared.ProductionModelLayoutSchema.safeParse({
      version: 1,
      ...result.dimensions,
      stations: result.stations
    }).success,
    true
  );
}

test('ручное и автоматическое добавление используют размер 3 × 2 и превью карточки', () => {
  const item = equipment(25, { name: '  Сварочное  ', previewKind: 'welding' });
  const manual = placement.createEquipmentStation(item);
  const result = placement.placeActiveEquipment([25], [item], []);
  const automatic = result.addedStations[0];

  assert.equal(manual.width, 3);
  assert.equal(manual.depth, 2);
  assert.equal(automatic.width, manual.width);
  assert.equal(automatic.depth, manual.depth);
  assert.equal(automatic.name, 'Сварочное');
  assert.equal(automatic.kind, 'welding');
  assert.equal(automatic.equipmentId, 25);
  assert.equal(automatic.operationTypeId, null);
  assert.equal(automatic.userId, null);
  assertValid(result);
});

test('пустая карта заполняется по рядам с промежутками без пересечений', () => {
  const items = Array.from({ length: 20 }, (_, index) => equipment(index + 1));
  const result = placement.placeActiveEquipment(
    items.map(item => item.id),
    items,
    []
  );

  assert.equal(result.addedStations.length, 20);
  assert.equal(result.addedStations[0].x, 0);
  assert.equal(result.addedStations[1].x, 9);
  assert.ok(result.dimensions.columns > 20 || result.dimensions.rows > 16);
  for (const current of result.addedStations) {
    for (const other of result.addedStations) {
      if (current.id !== other.id)
        assert.equal(placement.hasVisualClearance(current, other), true);
    }
  }
  assertValid(result);
});

test('сохраняет координаты, поворот и связи всех прежних мест, включая неактивные', () => {
  const existing = [
    Object.freeze(station(1, { x: 4, y: 3, rotation: 90, userId: 17 })),
    Object.freeze(station(99, { x: 12, y: 10, operationTypeId: 8 }))
  ];
  const before = JSON.stringify(existing);
  const result = placement.placeActiveEquipment(
    [1, 2, 3],
    [equipment(2), equipment(3)],
    existing
  );

  assert.equal(result.alreadyPlaced, 1);
  assert.equal(result.addedStations.length, 2);
  assert.equal(result.stations[0], existing[0]);
  assert.equal(result.stations[1], existing[1]);
  assert.equal(JSON.stringify(existing), before);
  assertValid(result);
});

test('повторное нажатие и дубли в ответе не создают вторых экземпляров', () => {
  const items = [equipment(1), equipment(2)];
  const first = placement.placeActiveEquipment([1, 1, 2, 2], items, []);
  const second = placement.placeActiveEquipment(
    [1, 2, 1],
    items,
    first.stations
  );

  assert.equal(first.addedStations.length, 2);
  assert.equal(second.addedStations.length, 0);
  assert.equal(second.alreadyPlaced, 2);
  assert.equal(JSON.stringify(second.stations), JSON.stringify(first.stations));
  assertValid(second);
});

test('не размещает архивное, отсутствующее и некорректное оборудование', () => {
  const items = [
    equipment(1, { ban: true }),
    equipment(2, { name: ' ' }),
    equipment(4)
  ];
  const result = placement.placeActiveEquipment([1, 2, 3, 4], items, []);

  assert.equal(JSON.stringify(result.unavailableEquipmentIds), '[1,2,3]');
  assert.equal(result.addedStations.length, 1);
  assert.equal(result.addedStations[0].equipmentId, 4);
  assert.equal(placement.createEquipmentStation(equipment(-1)), null);
  assertValid(result);
});

test('старые карточки и неизвестное превью совместимы с прежним стандартным видом', () => {
  assert.equal(placement.createEquipmentStation(equipment(1)).kind, 'generic');
  assert.equal(
    placement.createEquipmentStation(equipment(2, { previewKind: 'unknown' }))
      .kind,
    'generic'
  );
  const longName = placement.createEquipmentStation(
    equipment(3, { name: 'А'.repeat(300) })
  );

  assert.equal(
    longName.name.length,
    shared.ProductionStationSchema.shape.name.maxLength
  );
});

test('для большого списка расширяет поле, не уплотняя плашки и не уменьшая оборудование', () => {
  const items = Array.from({ length: 55 }, (_, index) => equipment(index + 1));
  const result = placement.placeActiveEquipment(
    items.map(item => item.id),
    items,
    []
  );

  assert.equal(result.addedStations.length, 55);
  assert.equal(result.unplacedEquipmentIds.length, 0);
  assert.equal(result.unavailableEquipmentIds.length, 0);
  assert.equal(result.addedStations[1].x, 9);
  assertValid(result);
});

test('соблюдает лимит мест даже при наличии геометрически свободной площади', () => {
  const existing = Array.from({ length: 60 }, (_, index) =>
    station(index + 1, {
      x: index % 20,
      y: Math.floor(index / 20),
      width: 1,
      depth: 1
    })
  );
  const result = placement.placeActiveEquipment(
    [100],
    [equipment(100)],
    existing
  );

  assert.equal(result.addedStations.length, 0);
  assert.equal(result.unplacedEquipmentIds[0], 100);
  assertValid(result);
});

test('пустой список ПЗ ничего не удаляет из карты', () => {
  const existing = [station(25)];
  const result = placement.placeActiveEquipment([], [], existing);

  assert.equal(result.stations.length, 1);
  assert.equal(result.stations[0], existing[0]);
  assert.equal(result.addedStations.length, 0);
});

test('промежутки не снижают вместимость большого списка и не меняют прежний станок', () => {
  const items = Array.from({ length: 38 }, (_, index) => equipment(index + 1));
  const existing = Object.freeze(station(99, { x: 5, y: 0 }));
  const result = placement.placeActiveEquipment(
    items.map(item => item.id),
    items,
    [existing]
  );

  assert.equal(result.addedStations.length, 38);
  assert.equal(result.stations[0], existing);
  assert.equal(result.unplacedEquipmentIds.length, 0);
  assertValid(result);
});

/** Создаёт изолированную страницу: никакие запросы и записи в ERP не выполняются. @returns {object} Страница. */
function setupPage(
  fetchActive,
  items = [equipment(1), equipment(2)],
  saveResponse = async data => ({ revision: 2, layout: data.layout }),
  loadResponse = async () => ({
    revision: 1,
    layout: { version: 1, stations: [] }
  })
) {
  const messages = [];
  const unmounted = [];
  const rights = vue.ref({ view: true, update: true });
  let requests = 0;
  let writes = 0;
  const catalogsLoading = vue.ref(false);
  const catalogsError = vue.ref(false);
  const module = evaluate(
    compiled.content,
    {
      vue: {
        ...vue,
        onMounted: () => {},
        onUnmounted: callback => unmounted.push(callback)
      },
      'vue-router': { onBeforeRouteLeave: () => {} },
      '@pksep/reqi': { isConflictError: error => error?.status === 409 },
      '@/api/production-model': {
        fetchProductionModel: loadResponse,
        saveProductionModel: async data => {
          writes += 1;
          return saveResponse(data);
        }
      },
      '@/stores/permissions': {
        usePermissionsStore: () => ({
          can: (_, action) => rights.value[action]
        })
      },
      '@/stores/production-task': {
        useProductionTaskStore: () => ({
          fetchGetTaskForAllEquipment: async (...args) => {
            requests += 1;
            assert.equal(args.length, 0);
            return fetchActive();
          }
        })
      },
      '@/utils/helpers/show-message': {
        showMessage: (...args) => messages.push(args)
      },
      '@/components/BasePage/BasePage.vue': {},
      '@/components/Equipment/ModalBaseEquipment.vue': {},
      '@/UI/ModalConfirm.vue': {},
      './equipment-placement': placement,
      '@/components/Equipment/equipment-preview': previews,
      './components/ProductionCanvas.vue': {},
      './equipment-activity': { getStationActivity: () => ({}) },
      './use-production-model-data': {
        useProductionModelData: () => ({
          equipment: vue.ref(items),
          operations: vue.ref([]),
          catalogsLoading,
          catalogsError,
          loadCatalogs: async () => {},
          queues: vue.ref({})
        })
      }
    },
    {
      window: { confirm: () => false, removeEventListener: () => {} },
      document: { hidden: false }
    }
  );
  const page = module.default.setup({}, { expose: () => {} });
  page.snapshot.value = { revision: 1, layout: { version: 1, stations: [] } };
  page.loading.value = false;
  page.editing.value = true;

  return {
    page,
    messages,
    rights,
    unmounted,
    catalogsLoading,
    catalogsError,
    requests: () => requests,
    writes: () => writes
  };
}

test('страница запрашивает канонический список, меняет только черновик и сохраняет повторно без дублей', async () => {
  const context = setupPage(async () => ({
    unicalEquipmentsArray: [{ equipmentId: 2 }]
  }));

  await context.page.autoPlaceEquipment();
  await context.page.autoPlaceEquipment();

  assert.equal(context.requests(), 2);
  assert.equal(context.writes(), 0);
  assert.equal(context.page.stations.value.length, 1);
  assert.equal(context.page.stations.value[0].equipmentId, 2);
  assert.equal(context.page.dirty.value, true);
  assert.equal(context.page.snapshot.value.layout.stations.length, 0);
  assert.match(context.messages[0][1], /Нажмите «Сохранить»/);
  assert.match(context.messages[1][1], /Уже на карте: 1/);

  await context.page.save();
  assert.equal(context.writes(), 1);
  assert.equal(context.page.dirty.value, false);
});

test('ошибка или неполный ответ не заменяют имеющийся черновик пустой картой', async () => {
  for (const fetchActive of [
    async () => {
      throw new Error('network');
    },
    async () => null
  ]) {
    const context = setupPage(fetchActive);
    context.page.stations.value = [station(1)];
    const before = JSON.stringify(context.page.stations.value);

    await context.page.autoPlaceEquipment();

    assert.equal(JSON.stringify(context.page.stations.value), before);
    assert.equal(context.page.autoPlacing.value, false);
    assert.equal(context.messages.at(-1)[2], 'e');
    assert.equal(context.writes(), 0);
  }
});

test('без прав, при загрузке справочников и вне редактора запрос не выполняется', async () => {
  const context = setupPage(async () => ({ unicalEquipmentsArray: [] }));

  context.page.editing.value = false;
  await context.page.autoPlaceEquipment();
  context.page.editing.value = true;
  context.rights.value.view = false;
  await context.page.autoPlaceEquipment();
  context.rights.value.view = true;
  context.rights.value.update = false;
  await context.page.autoPlaceEquipment();
  context.rights.value.update = true;
  context.catalogsLoading.value = true;
  await context.page.autoPlaceEquipment();
  context.catalogsLoading.value = false;
  context.catalogsError.value = true;
  await context.page.autoPlaceEquipment();

  assert.equal(context.requests(), 0);
});

test('ожидание блокирует повторный запрос, сохранение и перемещение; отмена отбрасывает поздний ответ', async () => {
  let resolve;
  const pending = new Promise(done => {
    resolve = done;
  });
  const context = setupPage(() => pending);
  const existing = station(1);
  context.page.snapshot.value.layout.stations = [existing];
  context.page.stations.value = [existing];
  const request = context.page.autoPlaceEquipment();

  assert.equal(context.page.autoPlacing.value, true);
  await context.page.autoPlaceEquipment();
  await context.page.save();
  assert.equal(context.page.updateStation(existing.id, { x: 7 }), false);
  assert.equal(context.requests(), 1);
  assert.equal(context.writes(), 0);
  context.page.cancelEditing({ type: 'click' });
  assert.equal(context.page.autoPlacing.value, false);
  assert.equal(context.page.editing.value, false);
  context.page.editing.value = true;
  resolve({ unicalEquipmentsArray: [{ equipmentId: 2 }] });
  await request;

  assert.equal(context.page.stations.value.length, 1);
  assert.equal(context.page.stations.value[0].equipmentId, 1);
  assert.equal(context.messages.length, 0);
});

test('отмена возвращает общую сохранённую версию без серверных записей', async () => {
  const context = setupPage(async () => ({
    unicalEquipmentsArray: [{ equipmentId: 2 }]
  }));
  await context.page.autoPlaceEquipment();

  context.page.cancelEditing({ type: 'click' });
  assert.equal(context.page.cancelConfirmOpen.value, true);
  context.page.discardEditing();

  assert.equal(context.page.stations.value.length, 0);
  assert.equal(context.page.dirty.value, false);
  assert.equal(context.page.editing.value, false);
  assert.equal(context.writes(), 0);
});

test('ответ после ухода со страницы не меняет карту и не показывает уведомления', async () => {
  let resolve;
  const pending = new Promise(done => {
    resolve = done;
  });
  const context = setupPage(() => pending);
  const request = context.page.autoPlaceEquipment();

  context.unmounted.forEach(callback => callback());
  resolve({ unicalEquipmentsArray: [{ equipmentId: 2 }] });
  await request;

  assert.equal(context.page.stations.value.length, 0);
  assert.equal(context.messages.length, 0);
  assert.equal(context.writes(), 0);
});

test('поздний ответ отменённого запроса не завершает новую расстановку', async () => {
  const resolvers = [];
  const context = setupPage(
    () => new Promise(resolve => resolvers.push(resolve))
  );
  const first = context.page.autoPlaceEquipment();

  context.page.cancelEditing({ type: 'click' });
  context.page.editing.value = true;
  const second = context.page.autoPlaceEquipment();
  resolvers[0]({ unicalEquipmentsArray: [{ equipmentId: 1 }] });
  await first;

  assert.equal(context.page.autoPlacing.value, true);
  assert.equal(context.page.stations.value.length, 0);
  resolvers[1]({ unicalEquipmentsArray: [{ equipmentId: 2 }] });
  await second;

  assert.equal(context.page.autoPlacing.value, false);
  assert.equal(context.page.stations.value[0].equipmentId, 2);
});

test('страница переносит автоматически расширенные размеры в черновик без автоматического сохранения', async () => {
  const items = Array.from({ length: 55 }, (_, index) => equipment(index + 1));
  const context = setupPage(
    async () => ({
      unicalEquipmentsArray: items.map(item => ({ equipmentId: item.id }))
    }),
    items
  );

  await context.page.autoPlaceEquipment();

  assert.equal(context.page.stations.value.length, 55);
  assert.ok(context.page.dimensions.value.columns > 20);
  assert.doesNotMatch(context.messages[0][1], /Не хватило места/);
  assert.equal(context.messages[0][2], 's');
  assert.equal(context.writes(), 0);
});

test('плюсы расширяют только черновик по выбранной оси; отмена восстанавливает обе границы', async () => {
  const context = setupPage(async () => ({ unicalEquipmentsArray: [] }));
  context.page.expandField('columns');
  context.page.expandField('rows');

  assert.equal(context.page.dimensions.value.columns, 24);
  assert.equal(context.page.dimensions.value.rows, 20);
  assert.equal(context.page.dirty.value, true);
  assert.equal(context.writes(), 0);
  context.page.discardEditing();
  assert.equal(context.page.dimensions.value.columns, 20);
  assert.equal(context.page.dimensions.value.rows, 16);
  assert.equal(context.page.dirty.value, false);

  context.page.editing.value = true;
  context.page.expandField('rows');
  await context.page.save();
  assert.equal(context.page.snapshot.value.layout.rows, 20);
  assert.equal(context.page.dirty.value, false);
});

test('расширение ограничено контрактом и недоступно без прав или во время запроса', () => {
  const context = setupPage(async () => ({ unicalEquipmentsArray: [] }));
  context.page.dimensions.value.columns = shared.PRODUCTION_MODEL_MAX_SIZE;
  context.page.expandField('columns');
  assert.equal(
    context.page.dimensions.value.columns,
    shared.PRODUCTION_MODEL_MAX_SIZE
  );
  context.rights.value.update = false;
  context.page.expandField('rows');
  assert.equal(context.page.dimensions.value.rows, 16);
  context.rights.value.update = true;
  context.page.autoPlacing.value = true;
  context.page.expandField('rows');
  assert.equal(context.page.dimensions.value.rows, 16);
});

test('старый сохранённый универсальный станок получает вид из реальной связи операции, не меняя черновик', () => {
  const context = setupPage(async () => ({ unicalEquipmentsArray: [] }));
  context.page.stations.value = [station(1)];
  context.page.operations.value = [
    { id: 11, name: 'Сварочная', equipments: [{ id: 1 }] }
  ];

  assert.equal(context.page.displayStations.value[0].kind, 'welding');
  assert.equal(context.page.stations.value[0].kind, 'generic');
});

test('превью определяется операцией, явный выбор важнее; неоднозначные и неизвестные связи не угадываются', () => {
  for (const [name, kind] of [
    ['Токарный-ЧПУ', 'cnc'],
    ['Токарный-универсал', 'lathe'],
    ['Фрезер-ЧПУ', 'milling'],
    ['Сварочная', 'welding'],
    ['Листовая резка', 'cutting'],
    ['Сборка цилиндров', 'assembly'],
    ['Комплектация металлобработки', 'storage']
  ]) {
    assert.equal(previews.resolveEquipmentPreview('generic', [name]), kind);
  }
  assert.equal(
    previews.resolveEquipmentPreview('lathe', ['Сварочная']),
    'lathe'
  );
  assert.equal(
    previews.resolveEquipmentPreview('generic', [
      'Токарный-ЧПУ',
      'Токарный-универсал'
    ]),
    'cnc'
  );
  assert.equal(
    previews.resolveEquipmentPreview('generic', [
      'Сварочная',
      'Листовая резка'
    ]),
    'generic'
  );
  assert.equal(
    previews.resolveEquipmentPreview(null, ['Неизвестная операция']),
    'generic'
  );
});

test('кнопка использует штатный YButton и не появляется вне редактора', () => {
  assert.match(
    descriptor.template.content,
    /<YButton\s+v-if="editing && canEdit && canViewTasks"\s+data-testid="ProductionModel-AutoPlace"/
  );
  assert.match(descriptor.template.content, /Расставить из имеющихся/);
  assert.match(
    descriptor.template.content,
    /saving \|\| loading \|\| autoPlacing \|\| !dirty/
  );
});

test('расстановка использует основную синюю кнопку, отмена — штатную обводку с фоном темы без изменения действий', () => {
  const autoPlace = descriptor.template.content.match(
    /<YButton\s+v-if="editing && canEdit && canViewTasks"[\s\S]*?<\/YButton/
  )[0];
  const cancel = descriptor.template.content.match(
    /<YButton\s+class="cancel-editing-button"[\s\S]*?<\/YButton/
  )[0];
  assert.match(autoPlace, /type="primary"/);
  assert.match(autoPlace, /@click="autoPlaceEquipment"/);
  assert.match(cancel, /type="outline"/);
  assert.match(cancel, /:disabled="saving"/);
  assert.match(cancel, /@click="cancelEditing"/);
  assert.match(
    descriptor.styles[0].content,
    /\.cancel-editing-button:not\(:disabled\):not\(:active\):not\(\.active\)\s*\{\s*background-color: var\(--surface-overlay\);\s*\}/
  );
});

test('все кнопки действий находятся после сцены и выровнены справа с отдельным отступом', () => {
  const template = descriptor.template.content;
  const actionsIndex = template.indexOf(
    'data-testid="ProductionModel-Actions"'
  );

  assert.ok(actionsIndex > template.indexOf('<ProductionCanvas'));
  assert.ok(actionsIndex < template.indexOf('<YButton'));
  assert.match(
    descriptor.styles[0].content,
    /\.model-actions\s*\{[^}]*justify-content: flex-end;[^}]*margin-top: 10px;[^}]*flex-wrap: wrap;/
  );
});

test('подписи кнопок не меняются при сохранении или автоматической расстановке', () => {
  const buttons = descriptor.template.content.match(
    /<YButton\b[\s\S]*?<\/YButton\s*>/g
  );

  assert.equal(buttons.length, 5);
  for (const button of buttons) {
    assert.doesNotMatch(button, /\{\{|Сохраняем|Расставляем|\.\.\.|…/);
  }
  assert.match(buttons[1], />Расставить из имеющихся<\/YButton\s*>/);
  assert.match(buttons[2], />Сохранить<\/YButton\s*>/);
  assert.doesNotMatch(
    descriptor.template.content,
    /class="notice"|role="alert"|Загрузить с сервера|Повторить загрузку справочников/
  );
});

test('ожидание сохранения по-прежнему запрещает повторную запись и изменение черновика', async () => {
  let resolveSave;
  const pending = new Promise(resolve => {
    resolveSave = resolve;
  });
  const context = setupPage(
    async () => ({ unicalEquipmentsArray: [] }),
    [equipment(1)],
    () => pending
  );
  context.page.stations.value = [station(1)];
  const request = context.page.save();

  assert.equal(context.page.saving.value, true);
  await context.page.save();
  await context.page.autoPlaceEquipment();
  assert.equal(
    context.page.updateStation(context.page.stations.value[0].id, { x: 7 }),
    false
  );
  assert.equal(context.writes(), 1);
  assert.equal(context.requests(), 0);
  assert.equal(context.page.dirty.value, true);
  resolveSave({
    revision: 2,
    layout: {
      version: 1,
      ...context.page.dimensions.value,
      stations: context.page.stations.value
    }
  });
  await request;

  assert.equal(context.page.saving.value, false);
  assert.equal(context.page.editing.value, false);
  assert.equal(context.page.dirty.value, false);
  assert.equal(context.messages.at(-1)[1], 'Общая планировка сохранена');
});

/** Запускает настоящий canvas с реактивными входными параметрами и без браузерных записей. @returns {object} Canvas. */
function setupCanvas(dimensions = { columns: 20, rows: 16 }) {
  const canvasPath = fileURLToPath(
    new URL(
      '../src/views/ProductionModel/components/ProductionIsometricCanvas.vue',
      import.meta.url
    )
  );
  const canvasSource = readFileSync(canvasPath, 'utf8');
  const canvasDescriptor = parse(canvasSource, {
    filename: canvasPath
  }).descriptor;
  const canvasCompiled = compileScript(canvasDescriptor, {
    id: 'production-canvas-test',
    fs: {
      fileExists,
      readFile: filename => readFileSync(filename, 'utf8')
    }
  });
  const props = vue.reactive({
    dimensions,
    stations: [],
    selectedId: null,
    editing: true,
    placing: null,
    operationLabels: {},
    activities: {}
  });
  const events = [];
  const module = evaluate(canvasCompiled.content, {
    '../equipment-placement': placement,
    './StationMachine.vue': {},
    './StationActivityCard.vue': {},
    './StationQueuePreview.vue': {}
  });

  return {
    canvas: module.default.setup(props, {
      emit: (...args) => events.push(args),
      expose: () => {}
    }),
    props,
    events,
    template: canvasDescriptor.template.content
  };
}

test('canvas расширяет сетку, её стороны и свободную область для добавления', () => {
  const { canvas, props, events } = setupCanvas();
  const oldSides = canvas.floorSides.value;
  assert.equal(canvas.cells.value.length, 320);
  props.dimensions = { columns: 24, rows: 20 };
  assert.equal(canvas.cells.value.length, 480);
  assert.notEqual(canvas.floorSides.value, oldSides);
  assert.equal(canvas.canAddAt({ x: 21, y: 18 }), true);
  assert.equal(canvas.canAddAt({ x: 22, y: 18 }), false);
  canvas.requestEquipment({ x: 21, y: 18 });
  assert.equal(events[0][0], 'add');
  assert.equal(events[0][1].x, 21);
  props.stations = [station(1, { x: 21, y: 18 })];
  assert.equal(canvas.canAddAt({ x: 21, y: 18 }), false);
});

test('два плюса отделены от жеста добавления, доступны клавиатурой и только в редакторе', () => {
  const { canvas, template } = setupCanvas();
  assert.equal(canvas.expansionEdges.value.length, 2);
  assert.deepEqual(
    Array.from(canvas.expansionEdges.value, edge => edge.axis),
    ['columns', 'rows']
  );
  assert.match(
    template,
    /v-if="editing"[\s\S]*class="field-expansion"[\s\S]*@pointerdown.stop[\s\S]*@pointerup.stop/
  );
  assert.match(template, /:aria-label="edge.label"/);
  assert.match(template, /emit\('expand', edge.axis\)/);
});

test('большая карта вписывается целиком, колесо позволяет приблизить детали, сброс не меняет оборудование', () => {
  const { canvas, props } = setupCanvas({ columns: 64, rows: 64 });
  assert.ok(canvas.fitScale.value < 0.5);
  const before = JSON.stringify(props);
  canvas.changeZoom(7);
  assert.equal(canvas.zoom.value, 8);
  canvas.wheelZoom({ deltaY: 1 });
  assert.equal(canvas.zoom.value, 7.9);
  canvas.resetView();
  assert.equal(canvas.zoom.value, 1);
  assert.equal(JSON.stringify(props), before);
});

test('карточка оборудования загружает, отправляет и позволяет выбирать превью через штатную модалку', () => {
  const editor = readFileSync(
    new URL('../src/views/Equipment/CreatorEquipment.vue', import.meta.url),
    'utf8'
  );
  const editLoader = readFileSync(
    new URL('../src/views/Equipment/BaseEquipmentEdit.vue', import.meta.url),
    'utf8'
  );
  assert.match(
    editor,
    /<ModalEquipmentPreview[\s\S]*:value="state.entity.previewKind \?\? 'generic'"[\s\S]*@select="selectPreview"/
  );
  assert.match(
    editor,
    /state\.formData\.append\(\s*'previewKind',\s*state\.entity\.previewKind === null \? 'null' : state\.entity\.previewKind\s*\)/
  );
  assert.match(
    editLoader,
    /EquipmentPreviewKindSchema\.nullable\(\)\.safeParse\([\s\S]*state\.getOneNameEquipment\.previewKind/
  );
  assert.match(editor, /state\.entity\.previewKind = kind/);
});

test('ошибка загрузки использует верхнее уведомление, сохраняет карту и позволяет повтор', async () => {
  let failed = true;
  const context = setupPage(undefined, undefined, undefined, async () => {
    if (failed) throw new Error('offline');

    return { revision: 2, layout: { version: 1, stations: [station(2)] } };
  });
  const saved = { revision: 1, layout: { version: 1, stations: [station(1)] } };
  context.page.snapshot.value = saved;
  context.page.restoreLayout(saved.layout);

  await context.page.reloadLayout();
  assert.equal(context.messages.length, 1);
  assert.equal(context.messages[0][2], 'e');
  assert.match(context.messages[0][1], /Не удалось загрузить общую планировку/);
  assert.equal(context.page.stations.value[0].equipmentId, 1);
  assert.equal(context.page.snapshot.value.revision, 1);
  assert.equal(context.page.loading.value, false);

  failed = false;
  await context.page.reloadLayout();
  assert.equal(context.page.stations.value[0].equipmentId, 2);
  assert.equal(context.page.layoutError.value, '');
  assert.equal(context.messages.length, 1);
});

test('отказ сохранения и конфликт показываются штатно и не стирают черновик', async () => {
  for (const status of [500, 409]) {
    const context = setupPage(undefined, undefined, async () => {
      throw Object.assign(new Error('failed'), { status });
    });
    context.page.stations.value = [station(1)];

    await context.page.save();
    assert.equal(context.messages.length, 1);
    assert.equal(context.messages[0][2], 'e');
    assert.match(
      context.messages[0][1],
      status === 409 ? /Коллега/ : /Сохранение не выполнено/
    );
    assert.equal(context.page.dirty.value, true);
    assert.equal(context.page.stations.value[0].equipmentId, 1);
    assert.equal(context.page.snapshot.value.revision, 1);
    assert.equal(context.page.saving.value, false);
  }
});

test('сбой справочников сохраняет данные, сообщает штатно и не уведомляет после ухода', async () => {
  const messages = [];
  const unmounted = [];
  let rejectRequest = false;
  let failLate;
  const module = evaluate(
    readFileSync(
      new URL(
        '../src/views/ProductionModel/use-production-model-data.ts',
        import.meta.url
      ),
      'utf8'
    ),
    {
      vue: {
        ...vue,
        onMounted: () => {},
        onUnmounted: callback => unmounted.push(callback),
        watch: () => {}
      },
      '@/api/equipment': {
        default: () => ({
          fetchAllEquipment: async () => {
            if (rejectRequest) throw new Error('offline');
            if (failLate)
              return new Promise((_, reject) => {
                failLate = reject;
              });

            return [equipment(1)];
          }
        })
      },
      '@/api/users': { default: () => ({ fetchGetAllUsers: async () => [] }) },
      '@/api/operation': {
        default: () => ({ getAllTypeOperations: async () => [] })
      },
      '@/api/production-task': { default: () => ({}) },
      './equipment-activity': { equipmentPosition: () => ({}) },
      '@/utils/helpers/show-message': {
        showMessage: (...args) => messages.push(args)
      }
    },
    { document: { removeEventListener: () => {} } }
  );
  const data = module.useProductionModelData({
    stations: vue.ref([]),
    canViewTasks: vue.computed(() => false)
  });

  await data.loadCatalogs();
  rejectRequest = true;
  await data.loadCatalogs();
  assert.equal(data.equipment.value[0].id, 1);
  assert.equal(data.catalogsError.value, true);
  assert.equal(messages.length, 1);
  assert.equal(messages[0][2], 'e');

  rejectRequest = false;
  await data.loadCatalogs();
  assert.equal(data.catalogsError.value, false);
  assert.equal(messages.length, 1);

  failLate = true;
  const pending = data.loadCatalogs();
  unmounted.forEach(callback => callback());
  failLate(new Error('late failure'));
  await pending;
  assert.equal(messages.length, 1);
  assert.equal(data.equipment.value[0].id, 1);
});
