import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { compileScript, parse } from '@vue/compiler-sfc';
import * as vue from 'vue';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const root = new URL('../src/views/ProductionModel/', import.meta.url);
const filename = fileURLToPath(
  new URL('components/ProductionFloorPlan.vue', root)
);
const { descriptor } = parse(readFileSync(filename, 'utf8'), { filename });
const compiled = compileScript(descriptor, {
  id: 'floor-plan-test',
  fs: {
    fileExists: path => existsSync(path) && statSync(path).isFile(),
    readFile: path => readFileSync(path, 'utf8')
  }
});

/** Выполняет реальный редактор с заменой только DOM и уведомлений. @returns {object} */
function evaluate(code, imports = {}, globals = {}) {
  const module = { exports: {} };
  runInNewContext(
    ts.transpileModule(code, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022
      }
    }).outputText,
    {
      module,
      exports: module.exports,
      require: id => (id in imports ? imports[id] : require(id)),
      ...globals
    }
  );

  return module.exports;
}

const geometry = evaluate(readFileSync(new URL('floor-plan.ts', root), 'utf8'));

/** Подменяет только выбор DOM-объекта под указателем. */
class Target {
  constructor(kind = '', id = '') {
    this.kind = kind;
    this.id = id;
  }
  closest() {
    return this.kind ? this : null;
  }
  getAttribute(name) {
    return name === `data-${this.kind}-id` ? this.id : null;
  }
}

/** План уже в координатах сетки: браузерное преобразование матрицы единичное. */
class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  matrixTransform() {
    return this;
  }
}

/** Изолированный черновик не обращается к API и не меняет рабочую карту. @returns {object} */
function harness() {
  const messages = [];
  const props = vue.reactive({
    walls: [],
    zones: [],
    stations: [],
    dimensions: { columns: 20, rows: 16 },
    disabled: false
  });
  const module = evaluate(
    compiled.content,
    {
      vue,
      '../floor-plan': geometry,
      '@/utils/helpers/show-message': {
        showMessage: (...args) => messages.push(args)
      }
    },
    { Element: Target, DOMPoint: Point }
  );
  const editor = module.default.setup(props, {
    expose() {},
    emit: (_event, plan) => {
      props.walls = plan.walls;
      props.zones = plan.zones;
    }
  });
  editor.svg.value = {
    getScreenCTM: () => ({ inverse: () => ({}) }),
    setPointerCapture() {},
    releasePointerCapture() {},
    hasPointerCapture: () => true,
    focus() {}
  };

  return { editor, props, messages };
}

/** Формирует жест без имитации бизнес-логики редактора. @returns {object} */
function pointer(x, y, kind = '', id = '') {
  return {
    button: 0,
    pointerId: 1,
    clientX: x,
    clientY: y,
    target: new Target(kind, id)
  };
}

test('стена рисуется протягиванием или двумя нажатиями и привязывается к одной оси', () => {
  const { editor, props } = harness();
  editor.setTool('wall');
  editor.pointerDown(pointer(2, 2));
  editor.pointerUp(pointer(2, 2));
  assert.equal(props.walls.length, 0);
  editor.pointerMove(pointer(9, 3));
  assert.equal(editor.preview.value.walls[0].y2, 2);
  editor.pointerDown(pointer(9, 3));
  editor.pointerUp(pointer(9, 3));
  assert.equal(props.walls.length, 1);
  assert.equal(props.walls[0].x2, 9);
  assert.equal(props.walls[0].y2, 2);
  editor.pointerDown(pointer(9, 2));
  editor.pointerUp(pointer(9, 8));
  assert.equal(props.walls.length, 2);
});

test('зона выделяется в любом направлении, переименовывается, переносится и восстанавливается', async () => {
  const { editor, props } = harness();
  editor.setTool('zone');
  editor.pointerDown(pointer(10, 8));
  editor.pointerUp(pointer(2, 2));
  await vue.nextTick();
  assert.equal(props.zones[0].width, 8);
  assert.equal(props.zones[0].depth, 6);
  editor.zoneName.value = 'Участок сборки';
  editor.finishZoneName();
  assert.equal(props.zones[0].name, 'Участок сборки');
  const id = props.zones[0].id;
  editor.pointerDown(pointer(4, 4, 'zone', id));
  editor.pointerMove(pointer(7, 6));
  assert.equal(props.zones[0].x, 2);
  assert.equal(editor.preview.value.zones[0].x, 5);
  editor.pointerUp(pointer(7, 6));
  assert.equal(props.zones[0].x, 5);
  editor.removeSelected();
  assert.equal(props.zones.length, 0);
  editor.travel('undo');
  assert.equal(props.zones[0].name, 'Участок сборки');
  editor.travel('undo');
  assert.equal(props.zones[0].x, 2);
  editor.travel('redo');
  assert.equal(props.zones[0].x, 5);
});

test('некорректная зона и наложение стен не попадают в черновик или историю', () => {
  const { editor, props, messages } = harness();
  editor.setTool('zone');
  editor.pointerDown(pointer(2, 2));
  editor.pointerUp(pointer(2, 8));
  assert.equal(props.zones.length, 0);
  assert.equal(editor.undo.value.length, 0);
  editor.setTool('wall');
  editor.pointerDown(pointer(2, 2));
  editor.pointerUp(pointer(8, 2));
  editor.pointerDown(pointer(3, 2));
  editor.pointerUp(pointer(7, 2));
  assert.equal(props.walls.length, 1);
  assert.equal(editor.undo.value.length, 1);
  assert.equal(messages.length, 2);
});

test('Escape отменяет предпросмотр, блокировка на сохранении запрещает новые объекты', () => {
  const { editor, props } = harness();
  editor.setTool('wall');
  editor.pointerDown(pointer(2, 2));
  editor.pointerMove(pointer(8, 2));
  editor.keyboard({ key: 'Escape' });
  editor.pointerUp(pointer(8, 2));
  assert.equal(props.walls.length, 0);
  props.disabled = true;
  editor.pointerDown(pointer(2, 2));
  editor.pointerUp(pointer(8, 2));
  assert.equal(props.walls.length, 0);
});
