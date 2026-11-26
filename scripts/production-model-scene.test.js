import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import {
  compileScript,
  compileStyle,
  compileTemplate,
  parse
} from '@vue/compiler-sfc';
import * as three from 'three';
import * as vue from 'vue';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const shared = require('@pksep/zod-shared/dist/production-model');

/** Читает фактическую реализацию без копирования её логики в тесты. @returns {string} */
function source(path) {
  return readFileSync(
    new URL('../src/views/ProductionModel/' + path, import.meta.url),
    'utf8'
  );
}

/** Выполняет TS с управляемыми только браузерными ресурсами. @returns {object} */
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
    ...globals
  });

  return module.exports;
}

const mesh = evaluate(source('equipment-mesh.ts'), { three });
const labelLayout = evaluate(source('scene-labels.ts'));
const placement = evaluate(source('equipment-placement.ts'));
const palette = Object.fromEntries(
  ['body', 'brand', 'accent', 'metal', 'dark', 'border', 'floor'].map(
    (key, index) => [key, new three.Color().setHSL(index / 8, 0.3, 0.7)]
  )
);

/** Станции создаются тем же сценарием, что ручной выбор оборудования. @returns {object} */
function station(id, overrides = {}) {
  return {
    ...placement.createEquipmentStation({
      id,
      name: 'Станок ' + id,
      ban: false
    }),
    ...overrides
  };
}

test('стены и зоны видны в сцене, удаление освобождает геометрию и сохраняет оборудование', () => {
  const context = sceneHarness();
  const wall = { id: 'wall', x1: 0, y1: 0, x2: 8, y2: 0 };
  const zone = {
    id: 'zone',
    name: 'Сборка',
    color: '#80adba',
    x: 0,
    y: 0,
    width: 8,
    depth: 6
  };
  const stationIds = [...context.scene.machines.keys()];
  context.scene.setArchitecture([wall], [zone]);
  context.flush();
  assert.equal(context.scene.architecture.children.length, 2);
  assert.equal(context.frame().zones[0].name, 'Сборка');
  const objects = [...context.scene.architecture.children];
  let disposed = 0;
  objects.forEach(object =>
    object.geometry.addEventListener('dispose', () => {
      disposed += 1;
    })
  );
  context.scene.setArchitecture([], []);
  context.flush();
  assert.equal(disposed, 2);
  assert.equal(context.scene.architecture.children.length, 0);
  assert.equal(context.frame().zones.length, 0);
  assert.deepEqual([...context.scene.machines.keys()], stationIds);
  context.scene.dispose();
});

test('восемь моделей действительно объёмные, различаются и помещаются в одинаковый размер 3 × 2', () => {
  const signatures = new Set();
  for (const kind of [
    'cnc',
    'lathe',
    'milling',
    'cutting',
    'welding',
    'assembly',
    'storage',
    'generic'
  ]) {
    const model = mesh.createEquipmentMesh(kind, palette);
    const bounds = new three.Box3().setFromObject(model);
    const size = bounds.getSize(new three.Vector3());
    assert.ok(size.x <= 3, kind);
    assert.ok(size.z <= 2, kind);
    assert.ok(size.y > 1.2, kind);
    assert.ok(model.children.length <= 6, 'один вызов отрисовки на материал');
    assert.ok(
      model.children.every(child => !child.castShadow && !child.receiveShadow)
    );
    signatures.add(
      model.children
        .map(child =>
          Array.from(child.geometry.attributes.position.array).join(',')
        )
        .join('|')
    );
    mesh.disposeSceneObject(model);
  }
  assert.equal(signatures.size, 8);
});

test('24 и 60 плотных экранных якорей получают плашки без взаимных пересечений', () => {
  for (const count of [24, 60]) {
    const anchors = Array.from({ length: count }, (_, index) => ({
      id: String(index),
      visible: true,
      span: 35,
      point: {
        x: 140 + (index % 8) * 130,
        y: 120 + Math.floor(index / 8) * 48
      },
      base: { x: 140 + (index % 8) * 130, y: 180 + Math.floor(index / 8) * 48 }
    }));
    const before = JSON.stringify(anchors);
    const labels = labelLayout.layoutSceneLabels(
      anchors,
      { x: 1360, y: 700 },
      '15'
    );
    assert.equal(labels.length, count);
    assert.equal(JSON.stringify(anchors), before);
    assert.equal(labels.find(label => label.id === '15').compact, false);
    for (const current of labels) {
      assert.ok(current.left >= 12 && current.top >= 60);
      assert.ok(current.left + current.width <= 1348);
      assert.ok(current.top + current.height <= 635);
      for (const other of labels) {
        if (other.id !== current.id)
          assert.equal(labelLayout.labelsOverlap(current, other), false);
      }
    }
  }
});

test('якоря вне обзора не создают недоступные ссылки, выбранная станция имеет приоритет', () => {
  const anchors = [
    {
      id: 'hidden',
      visible: false,
      span: 100,
      point: { x: 200, y: 200 },
      base: { x: 200, y: 250 }
    },
    ...Array.from({ length: 8 }, (_, index) => ({
      id: String(index),
      visible: true,
      span: 20,
      point: { x: 200, y: 200 },
      base: { x: 200, y: 250 }
    }))
  ];
  const labels = labelLayout.layoutSceneLabels(
    anchors,
    { x: 400, y: 400 },
    '7'
  );
  assert.equal(labels[0].id, '7');
  assert.equal(labels[0].compact, false);
  assert.ok(labels.every(label => label.id !== 'hidden'));
});

test('плашки не перекрывают кнопки расширения поля', () => {
  const anchors = [
    {
      id: '1',
      visible: true,
      span: 35,
      point: { x: 300, y: 200 },
      base: { x: 300, y: 250 }
    }
  ];
  const button = { left: 240, top: 150, width: 44, height: 44 };
  const labels = labelLayout.layoutSceneLabels(
    anchors,
    { x: 800, y: 600 },
    null,
    [button]
  );
  assert.equal(labels.length, 1);
  assert.equal(labelLayout.labelsOverlap(labels[0], button), false);
});

/** Графический контекст — единственная подмена; геометрия, камера и лучи настоящие. @returns {object} */
function sceneHarness(
  stations = [station(1)],
  dimensions = { columns: 20, rows: 16 }
) {
  const callbacks = new Map();
  let nextId = 0;
  let renderer;
  let controls;
  let lastFrame;
  let unavailable = 0;
  const navigationChanges = [];

  class Renderer {
    constructor() {
      // Тест сохраняет созданный графический ресурс для проверки его освобождения.
      // eslint-disable-next-line @typescript-eslint/no-this-alias
      renderer = this;
      this.domElement = {
        setAttribute() {},
        addEventListener() {},
        removeEventListener() {},
        remove() {}
      };
    }
    setPixelRatio() {}
    setSize() {}
    render(scene, camera) {
      scene.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
    }
    dispose() {
      this.disposed = true;
    }
    forceContextLoss() {
      this.lost = true;
    }
  }
  class Controls extends three.EventDispatcher {
    constructor(camera) {
      super();
      // eslint-disable-next-line @typescript-eslint/no-this-alias
      controls = this;
      this.camera = camera;
      this.target = new three.Vector3();
      this.mouseButtons = {};
      this.enabled = true;
    }
    update() {
      this.camera.lookAt(this.target);
      this.camera.updateMatrixWorld(true);
    }
    dispose() {
      this.disposed = true;
    }
  }
  class Observer {
    observe() {}
    disconnect() {
      this.disconnected = true;
    }
  }
  const host = {
    clientWidth: 1360,
    clientHeight: 700,
    appendChild() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1360, height: 700 })
  };
  const module = evaluate(
    source('production-scene.ts'),
    {
      three: { ...three, WebGLRenderer: Renderer },
      'three/examples/jsm/controls/OrbitControls.js': {
        OrbitControls: Controls
      },
      './equipment-mesh': mesh
    },
    {
      window: { devicePixelRatio: 1 },
      document: { documentElement: {}, body: {} },
      getComputedStyle: () => ({ getPropertyValue: () => '#88aaff' }),
      ResizeObserver: Observer,
      MutationObserver: Observer,
      requestAnimationFrame: callback => {
        const id = ++nextId;
        callbacks.set(id, callback);
        return id;
      },
      cancelAnimationFrame: id => callbacks.delete(id)
    }
  );
  const scene = new module.ProductionScene(host, {
    onFrame: frame => {
      lastFrame = frame;
    },
    onUnavailable: () => {
      unavailable += 1;
    },
    onNavigationChange: active => navigationChanges.push(active)
  });
  scene.setContent(dimensions, stations);

  /** Завершает заказанные кадры, не имитируя бесконечную анимацию. @returns {void} */
  function flush() {
    for (const [id, callback] of callbacks) {
      callbacks.delete(id);
      callback();
    }
  }
  flush();

  return {
    scene,
    flush,
    frame: () => lastFrame,
    renderer: () => renderer,
    controls: () => controls,
    callbacks,
    navigationChanges,
    unavailable: () => unavailable
  };
}

test('3D вращает настоящую камеру, план сверху выбирает те же координаты пола', () => {
  const existing = station(1, { x: 5, y: 4, rotation: 90 });
  const before = JSON.stringify(existing);
  const context = sceneHarness([existing]);
  const first = context.frame().anchors[0];
  context.scene.orbit(Math.PI / 4);
  context.flush();
  const rotated = context.frame().anchors[0];
  assert.notEqual(first.point.x, rotated.point.x);
  context.scene.setMode('top');
  context.flush();
  const top = context.frame().anchors[0];
  const floorCenter = context.scene.project(new three.Vector3(6, 0, 5.5));
  assert.equal(
    context.scene.hit(floorCenter.x, floorCenter.y).stationId,
    existing.id
  );
  assert.equal(context.scene.hit(floorCenter.x, floorCenter.y).cell.x, 6);
  assert.equal(context.scene.hit(floorCenter.x, floorCenter.y).cell.y, 5);
  assert.notEqual(top.point.y, rotated.point.y);
  assert.equal(JSON.stringify(existing), before);
  context.scene.dispose();
});

test('плашки 24 автоматически расставленных станков не закрывают соседние модели в обоих видах', () => {
  const equipment = Array.from({ length: 24 }, (_, index) => ({
    id: index + 1,
    name: 'Станок ' + index,
    ban: false
  }));
  const layout = placement.placeActiveEquipment(
    equipment.map(item => item.id),
    equipment,
    []
  );
  const context = sceneHarness(layout.stations, layout.dimensions);
  for (const mode of ['3d', 'top']) {
    context.scene.setMode(mode);
    context.flush();
    const anchors = context.frame().anchors;
    const labels = labelLayout.layoutSceneLabels(
      anchors,
      { x: 1360, y: 700 },
      null
    );
    assert.equal(labels.length, 24);
    for (const label of labels) {
      for (const anchor of anchors)
        assert.equal(labelLayout.labelsOverlap(label, anchor.bounds), false);
    }
  }
  context.scene.dispose();
});

test('каждый обзор восстанавливает свой масштаб и камеру; обновление очереди/выбора не меняет обзор', () => {
  const item = station(1);
  const context = sceneHarness([item]);
  context.scene.changeZoom(2);
  context.scene.orbit(0.4);
  context.flush();
  const first = JSON.stringify(context.frame().anchors);
  context.scene.setMode('top');
  context.scene.changeZoom(3);
  context.scene.setMode('3d');
  context.flush();
  assert.equal(context.frame().zoom, 2);
  assert.equal(JSON.stringify(context.frame().anchors), first);
  context.scene.setContent({ columns: 20, rows: 16 }, [
    { ...item, name: 'Обновлённое имя' }
  ]);
  context.scene.setSelected(item.id);
  context.flush();
  assert.equal(context.frame().zoom, 2);
  assert.equal(JSON.stringify(context.frame().anchors), first);
  context.scene.setMode('top');
  context.flush();
  assert.equal(context.frame().zoom, 3);
  context.scene.dispose();
});

test('границы 80 × 80, два края и поворот 3 × 2 сохраняют каноническую площадь', () => {
  const context = sceneHarness([station(1, { x: 77, y: 77, rotation: 90 })], {
    columns: 80,
    rows: 80
  });
  context.scene.setMode('top');
  context.flush();
  assert.equal(context.frame().edges.length, 2);
  assert.ok(context.frame().edges.every(edge => edge.visible));
  assert.equal(context.frame().anchors.length, 1);
  context.scene.changeZoom(100);
  context.flush();
  assert.equal(context.frame().zoom, 8);
  context.scene.changeZoom(0.0001);
  context.flush();
  assert.equal(context.frame().zoom, 0.5);
  context.scene.dispose();
});

test('смена темы сохраняет данные, снятие сцены освобождает ресурсы и не оставляет бесконечные кадры', () => {
  const context = sceneHarness();
  context.scene.changeZoom(2);
  context.scene.themeChanged();
  context.flush();
  assert.equal(context.frame().zoom, 2);
  assert.equal(context.frame().anchors.length, 1);
  assert.equal(context.callbacks.size, 0);
  context.scene.contextLost({ preventDefault() {} });
  assert.equal(context.unavailable(), 1);
  context.scene.dispose();
  assert.equal(context.renderer().disposed, true);
  assert.equal(context.renderer().lost, true);
  assert.equal(context.controls().disposed, true);
  assert.equal(context.callbacks.size, 0);
});

/** Компилирует настоящий редактор с управляемым указателем, без API и записей. @returns {object} */
function canvasHarness() {
  const filename = fileURLToPath(
    new URL(
      '../src/views/ProductionModel/components/ProductionSceneCanvas.vue',
      import.meta.url
    )
  );
  const descriptor = parse(readFileSync(filename, 'utf8'), {
    filename
  }).descriptor;
  const compiled = compileScript(descriptor, {
    id: 'scene-test',
    fs: {
      fileExists: name => existsSync(name) && statSync(name).isFile(),
      readFile: name => readFileSync(name, 'utf8')
    }
  });
  const mounts = [];
  const unmounts = [];
  const events = [];
  const timers = new Map();
  let timerId = 0;
  let hit = {
    stationId: null,
    cell: { x: 10, y: 10 },
    ground: { x: 10, y: 10 }
  };
  class Scene {
    constructor(_host, options) {
      this.options = options;
    }
    hit() {
      return hit;
    }
    setNavigationEnabled(value) {
      this.enabled = value;
    }
    setHighlight() {}
    setMode(mode) {
      this.mode = mode;
    }
    setContent() {}
    setArchitecture() {}
    setSelected() {}
    dispose() {}
  }
  const module = evaluate(
    compiled.content,
    {
      vue: {
        ...vue,
        onMounted: callback => mounts.push(callback),
        onUnmounted: callback => unmounts.push(callback)
      },
      '../production-scene': { ProductionScene: Scene },
      '../scene-labels': labelLayout,
      '../equipment-placement': placement,
      './StationActivityCard.vue': {},
      './StationQueuePreview.vue': {}
    },
    {
      setTimeout: (callback, delay) => {
        timers.set(++timerId, { callback, delay });
        return timerId;
      },
      clearTimeout: id => timers.delete(id)
    }
  );
  const item = station(1, { x: 5, y: 5 });
  const props = vue.reactive({
    dimensions: { columns: 20, rows: 16 },
    stations: [item],
    selectedId: item.id,
    editing: true,
    placing: null,
    operationLabels: {},
    activities: {}
  });
  const canvas = module.default.setup(props, {
    emit: (...args) => events.push(args),
    expose() {}
  });
  let captured = null;
  canvas.host.value = {
    clientWidth: 1360,
    clientHeight: 700,
    setPointerCapture: id => {
      captured = id;
    },
    hasPointerCapture: id => captured === id,
    releasePointerCapture: () => {
      captured = null;
    }
  };
  mounts.forEach(callback => callback());

  return {
    canvas,
    props,
    events,
    timers,
    unmounts,
    item,
    setHit: value => {
      hit = value;
    },
    captured: () => captured,
    descriptor
  };
}

/** Создаёт входной жест указателя. @returns {object} */
function pointer(overrides = {}) {
  return {
    button: 0,
    pointerId: 1,
    clientX: 100,
    clientY: 100,
    stopPropagation() {},
    ...overrides
  };
}

test('свободный клик открывает штатный выбор один раз, вращение фона не открывает модалку', () => {
  const context = canvasHarness();
  context.canvas.pointerDown(pointer());
  context.canvas.pointerUp(pointer());
  assert.equal(context.events.filter(event => event[0] === 'add').length, 1);
  assert.equal(context.canvas.gesture.value, null);
  context.events.length = 0;
  context.canvas.pointerDown(pointer());
  context.canvas.pointerMove(pointer({ clientX: 130 }));
  context.canvas.pointerUp(pointer({ clientX: 130 }));
  assert.equal(context.events.length, 0);
});

test('перенос сохраняет точку захвата, блокирует камеру и вызывает только старое событие move', () => {
  const context = canvasHarness();
  context.setHit({
    stationId: context.item.id,
    cell: { x: 6, y: 5 },
    ground: { x: 6.2, y: 5.7 }
  });
  context.canvas.pointerDown(pointer());
  assert.equal(context.captured(), 1);
  assert.equal(context.canvas.scene.value.enabled, false);
  context.setHit({
    stationId: null,
    cell: { x: 12, y: 10 },
    ground: { x: 12.2, y: 10.7 }
  });
  context.canvas.pointerMove(pointer({ clientX: 130 }));
  assert.equal(context.canvas.gesture.value.candidate.x, 11);
  assert.equal(context.canvas.gesture.value.candidate.y, 10);
  context.canvas.pointerUp(pointer({ clientX: 130 }));
  assert.equal(context.captured(), null);
  assert.equal(context.canvas.scene.value.enabled, true);
  assert.equal(context.events.length, 1);
  assert.equal(context.events[0][0], 'move');
  assert.equal(context.props.stations[0].x, 5);
});

test('Escape/отмена жеста освобождают указатель без move; позднее отпускание не добавляет оборудование', () => {
  const context = canvasHarness();
  context.setHit({
    stationId: context.item.id,
    cell: { x: 5, y: 5 },
    ground: { x: 5.2, y: 5.7 }
  });
  context.canvas.pointerDown(pointer());
  context.canvas.pointerMove(pointer({ clientX: 140 }));
  context.canvas.keyboard({ key: 'Escape' });
  context.canvas.pointerUp(pointer({ clientX: 140 }));
  assert.equal(context.events.length, 0);
  assert.equal(context.captured(), null);
  assert.equal(context.canvas.scene.value.enabled, true);
});

test('режим просмотра не открывает базу, занятая/внешняя ячейка не добавляет второй станок', () => {
  const context = canvasHarness();
  context.props.editing = false;
  context.canvas.requestEquipment({ x: 10, y: 10 });
  context.props.editing = true;
  context.canvas.requestEquipment({ x: 5, y: 5 });
  context.canvas.requestEquipment({ x: 19, y: 15 });
  assert.equal(context.events.length, 0);
  assert.equal(
    shared.canPlaceStation(
      context.props.stations[0],
      [],
      context.props.dimensions
    ),
    true
  );
});

test('переключатели видов — подписанные иконки внутри нижней панели камеры; лупа центрирована', () => {
  const { descriptor } = canvasHarness();
  const root = descriptor.template.ast.children.find(
    node => node.tag === 'div'
  );
  const toolbar = root.children.find(node =>
    node.props?.some(
      prop => prop.name === 'class' && prop.value?.content === 'canvas-tools'
    )
  );
  const group = toolbar.children.find(node =>
    node.props?.some(
      prop =>
        prop.name === 'class' && prop.value?.content === 'canvas-view-tools'
    )
  );
  const buttons = group.children.filter(node => node.tag === 'button');
  assert.equal(buttons.length, 2);
  for (const [index, mode] of ['3d', 'top'].entries()) {
    const button = buttons[index];
    const attributes = Object.fromEntries(
      button.props
        .filter(prop => prop.type === 6)
        .map(prop => [prop.name, prop.value?.content])
    );
    assert.equal(
      attributes['aria-label'],
      mode === '3d' ? '3D-обзор' : 'План сверху'
    );
    assert.equal(attributes.title, attributes['aria-label']);
    assert.ok(
      button.props.some(
        prop =>
          prop.arg?.content === 'click' &&
          prop.exp?.content === `setMode('${mode}')`
      )
    );
    assert.ok(
      button.props.some(
        prop =>
          prop.arg?.content === 'aria-pressed' &&
          prop.exp?.content === `viewMode === '${mode}'`
      )
    );
    const icon = button.children.find(node => node.tag === 'YIcon');
    assert.ok(
      icon.props.some(
        prop =>
          prop.name === 'name' &&
          prop.value?.content === (mode === '3d' ? 'box' : 'table')
      )
    );
  }
  assert.doesNotMatch(descriptor.template.content, /class="view-tools"/);
  assert.match(
    descriptor.template.content,
    /name="search-normal"\s+viewBox="0 0 20 20"/
  );
});

test('переключение вида использует прежнюю камеру и не изменяет планировку или события редактора', () => {
  const context = canvasHarness();
  const before = JSON.stringify(context.props);
  for (const mode of ['top', '3d']) {
    context.canvas.setMode(mode);
    assert.equal(context.canvas.viewMode.value, mode);
    assert.equal(context.canvas.scene.value.mode, mode);
    assert.equal(context.canvas.gesture.value, null);
  }
  assert.equal(JSON.stringify(context.props), before);
  assert.equal(context.events.length, 0);
});

test('жесты штатной камеры сообщают начало/конец для любого вида, подписки снимаются вместе со сценой', () => {
  const context = sceneHarness();
  for (const mode of ['3d', 'top']) {
    context.scene.setMode(mode);
    context.controls().dispatchEvent({ type: 'start' });
    context.controls().dispatchEvent({ type: 'end' });
  }
  assert.deepEqual(context.navigationChanges, [true, false, true, false]);
  context.scene.dispose();
  context.controls().dispatchEvent({ type: 'start' });
  context.controls().dispatchEvent({ type: 'end' });
  assert.deepEqual(context.navigationChanges, [true, false, true, false]);
  assert.equal(context.callbacks.size, 0);
});

test('плашки и их линии неподвижны во время навигации и серии прокруток, затем получают только окончательные координаты', () => {
  const context = canvasHarness();
  const options = context.canvas.scene.value.options;
  const before = JSON.stringify(context.props);
  const frame = {
    anchors: [
      {
        id: context.item.id,
        visible: true,
        span: 100,
        point: { x: 500, y: 300 },
        base: { x: 500, y: 380 }
      }
    ],
    edges: [],
    hover: null,
    zoom: 1
  };
  options.onFrame(frame);
  const first = context.canvas.labels.value;
  assert.equal(first.length, 1);
  options.onNavigationChange(true);
  options.onFrame({
    ...frame,
    anchors: [{ ...frame.anchors[0], point: { x: 700, y: 350 }, span: 30 }],
    zoom: 1.2
  });
  assert.equal(context.canvas.labels.value, first);
  assert.equal(
    context.canvas.frame.value.zoom,
    1.2,
    'камера и индикатор масштаба не заморожены'
  );
  options.onNavigationChange(false);
  assert.equal(context.timers.size, 1);
  assert.equal(context.canvas.labels.value, first);
  options.onNavigationChange(true);
  assert.equal(
    context.timers.size,
    0,
    'продолжение колеса отменяет промежуточную раскладку'
  );
  options.onFrame({
    ...frame,
    anchors: [{ ...frame.anchors[0], point: { x: 850, y: 400 }, span: 30 }],
    zoom: 1.4
  });
  assert.equal(context.canvas.labels.value, first);
  options.onNavigationChange(false);
  const timer = [...context.timers.values()][0];
  assert.equal(timer.delay, 120);
  timer.callback();
  assert.equal(context.canvas.frozenLabels.value, null);
  assert.equal(context.canvas.labels.value[0].point.x, 850);
  assert.notEqual(context.canvas.labels.value, first);
  assert.equal(JSON.stringify(context.props), before);
  assert.equal(context.events.length, 0);
});

test('смена вида и уход со страницы снимают фиксацию плашек и отменяют отложенное обновление', () => {
  const context = canvasHarness();
  const options = context.canvas.scene.value.options;
  options.onNavigationChange(true);
  options.onNavigationChange(false);
  context.canvas.setMode('top');
  assert.equal(context.canvas.frozenLabels.value, null);
  assert.equal(context.timers.size, 0);
  options.onNavigationChange(true);
  options.onNavigationChange(false);
  context.unmounts.forEach(callback => callback());
  assert.equal(context.canvas.frozenLabels.value, null);
  assert.equal(context.timers.size, 0);
  assert.equal(context.canvas.scene.value, null);
  assert.equal(context.events.length, 0);
});

test('во время навигации плашки и линии скрыты только стилем, очередь и ссылки не снимаются', () => {
  const { descriptor } = canvasHarness();
  assert.match(
    descriptor.template.content,
    /:class="\{ 'is-navigating': frozenLabels !== null \}"/
  );
  assert.match(
    descriptor.styles[0].content,
    /\.is-navigating \.station-queue-link,\s*\.is-navigating \.label-leaders\s*\{\s*visibility: hidden;\s*pointer-events: none;/
  );
  assert.match(descriptor.template.content, /v-for="label in labels"/);
  assert.doesNotMatch(
    descriptor.template.content,
    /v-(?:if|show)="!?frozenLabels/
  );
  assert.match(descriptor.template.content, /<StationQueuePreview/);
  assert.match(
    descriptor.template.content,
    /:href="activities\[label.id\]\?\.href \|\| undefined"/
  );
});

test('плюсы расширения в обоих отображениях — центрированные штатные иконки, действие и ограничения прежние', () => {
  for (const filename of [
    'ProductionSceneCanvas.vue',
    'ProductionIsometricCanvas.vue'
  ]) {
    const text = source('components/' + filename);
    assert.match(text, /name="plus"\s+viewBox="0 0 24 24"/);
    assert.match(text, /@click="emit\('expand', edge.axis\)"/);
    assert.match(
      text,
      /:disabled="dimensions\[edge.axis\] >= PRODUCTION_MODEL_MAX_SIZE"/
    );
    assert.match(text, /display: grid;\s+place-items: center;/);
    assert.match(text, /:deep\(\.icon-yui-kit\)\s*\{\s*display: block;/);
  }
});

test('оба вида заполняют доступную высоту без внешней рамки и фиксированного мобильного ограничения', () => {
  for (const filename of [
    'ProductionSceneCanvas.vue',
    'ProductionIsometricCanvas.vue'
  ]) {
    const descriptor = parse(source('components/' + filename)).descriptor;
    const style = descriptor.styles[0].content;
    const frame = style.match(/\.factory-canvas\s*\{([^}]+)\}/)[1];

    assert.match(frame, /height: calc\(100dvh - 210px\);/);
    assert.match(frame, /min-height: 320px;/);
    assert.match(frame, /overflow: hidden;/);
    assert.match(frame, /background: var\(--surface-main\);/);
    assert.doesNotMatch(frame, /border(?:-radius)?:/);
    assert.doesNotMatch(style, /height: 520px|100vh - 260px/);
    assert.deepEqual(
      compileStyle({ source: style, filename, id: filename, scoped: true })
        .errors,
      []
    );
  }
});

test('новый и резервный шаблоны компилируются; общие контракты, права и палитра не заменены', () => {
  for (const filename of [
    'ProductionCanvas.vue',
    'ProductionSceneCanvas.vue',
    'ProductionIsometricCanvas.vue'
  ]) {
    const text = source('components/' + filename);
    const descriptor = parse(text).descriptor;
    const result = compileTemplate({
      source: descriptor.template.content,
      filename,
      id: filename
    });
    assert.deepEqual(result.errors, []);
  }
  const text = source('components/ProductionSceneCanvas.vue');
  assert.match(text, /StationQueuePreview/);
  assert.match(text, /StationActivityCard/);
  assert.doesNotMatch(text, /fetch\(|saveProductionModel|font-family:\s*['"]/);
  assert.match(
    source('components/ProductionCanvas.vue'),
    /@unavailable="fallback = true"/
  );
  assert.doesNotMatch(
    source('equipment-mesh.ts'),
    /fetch\(|TextureLoader|castShadow\s*=\s*true/
  );
});
