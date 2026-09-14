import { afterEach, describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { compileScript, parse, registerTS } from '@vue/compiler-sfc';
import ts from 'typescript';
import * as vue from 'vue';

registerTS(() => ts);

const filename = resolve('src/UI/OrderFilter/OrderFilterTable.vue');
const { descriptor } = parse(readFileSync(filename, 'utf8'), { filename });
const script = compileScript(descriptor, { id: 'order-filter-test' });
const compiled = ts.transpileModule(script.content, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022
  }
}).outputText;

/**
 * Подменяет только зависимости оформления, сохраняя настоящий setup компонента.
 */
const requireDependency = name => {
  if (name === 'vue') return vue;
  if (name === '@pksep/zod-shared') {
    return { OrderTypeEnum: { buyer: 'buyer', sclad: 'sclad' } };
  }
  if (name === '@/utils/translate') return { $tt: value => value };
  return { default: () => {} };
};

const moduleExports = {};
new Function('require', 'exports', compiled)(requireDependency, moduleExports);
const Table = moduleExports.default;
const cleanups = [];

afterEach(() => {
  cleanups
    .splice(0)
    .reverse()
    .forEach(cleanup => cleanup());
});

/**
 * Монтирует setup таблицы с реальной реактивностью Vue без браузерного оформления.
 */
const mountSelection = (selectedIds = [], isSingle = false) => {
  const previousWindow = globalThis.window;
  const previousObserver = globalThis.ResizeObserver;
  const previousFrame = globalThis.requestAnimationFrame;
  globalThis.window = { addEventListener() {}, removeEventListener() {} };
  globalThis.ResizeObserver = function () {
    return { observe() {} };
  };
  globalThis.requestAnimationFrame = () => 0;

  const events = [];
  let bindings;
  const renderer = vue.createRenderer({
    createComment: () => ({}),
    insert() {},
    remove() {},
    parentNode: () => null,
    nextSibling: () => null
  });
  const component = {
    ...Table,
    setup(props, context) {
      bindings = Table.setup(props, context);
      return () => null;
    }
  };
  const inputProps = vue.reactive({
    selectedIds,
    isSingle,
    items: [4926, 4463].map(id => ({ id, name: String(id), planeDate: '' })),
    'onUnmount-select': ids => events.push(ids)
  });
  const app = renderer.createApp({
    setup: () => () => vue.h(component, inputProps)
  });
  app.mount({});
  cleanups.push(() => {
    app.unmount();
    globalThis.window = previousWindow;
    globalThis.ResizeObserver = previousObserver;
    globalThis.requestAnimationFrame = previousFrame;
  });
  return { ...bindings, events, inputProps };
};

describe('Выбор заказов в общей таблице OrderFilter', () => {
  it('снимает обе галочки после смены поиска без скрытых ID в событии', async () => {
    const table = mountSelection([4926]);
    table.inputProps.items = [table.inputProps.items[1]];
    await vue.nextTick();
    expect(table.selectedItems.value.map(item => item.id)).toEqual([4926]);
    table.unmountSelect(table.unSelecteItems.value[0], true);
    table.unmountSelect(
      table.state.items.find(item => item.id === 4926),
      false
    );
    expect(table.state.items.map(item => item.id)).toEqual([4463]);
    table.unmountSelect(table.state.items[0], false);
    expect(table.events).toEqual([[4926, 4463], [4463], []]);
  });

  it('очищает сохранённые строки при внешнем сбросе выбора и смене списка', async () => {
    const table = mountSelection([4926]);
    table.inputProps.items = [];
    table.inputProps.selectedIds = [];
    await vue.nextTick();
    expect(table.state.items).toEqual([]);
    expect(table.state.selectedIds).toEqual([]);
    expect(table.events).toEqual([]);
  });

  it('не скрывает выбранный заказ при поиске другого заказа и не дублирует его при возврате', () => {
    const table = mountSelection([4926]);
    const selected = table.state.items[0];
    const other = table.state.items[1];
    table.setItems([other]);
    expect(table.selectedItems.value.map(item => item.id)).toEqual([4926]);
    expect(table.unSelecteItems.value.map(item => item.id)).toEqual([4463]);
    table.setItems([]);
    expect(table.selectedItems.value.map(item => item.id)).toEqual([4926]);
    table.setItems([selected, other]);
    expect(table.state.items.map(item => item.id)).toEqual([4926, 4463]);
  });

  it('снимает последнюю галочку и передаёт пустой массив без ожидания props', () => {
    const table = mountSelection([4926]);
    table.unmountSelect(table.state.items[0], false);
    expect(table.events).toEqual([[]]);
    expect(table.selectedItems.value).toEqual([]);
    expect(table.disabledReset.value).toBe(true);
  });

  it('при частичном снятии сохраняет остальные выбранные заказы', () => {
    const table = mountSelection([4926, 4463]);
    table.unmountSelect(table.state.items[0], false);
    expect(table.events).toEqual([[4463]]);
    expect(table.selectedItems.value.map(item => item.id)).toEqual([4463]);
  });

  it('не изменяет входные ID и ранее переданные снимки при следующем выборе', () => {
    const input = [4926];
    const table = mountSelection(input);
    table.unmountSelect(table.state.items[1], true);
    table.unmountSelect(table.state.items[0], false);
    expect(input).toEqual([4926]);
    expect(table.events).toEqual([[4926, 4463], [4463]]);
  });

  it('согласует отметки и событие при повторном выборе и полном сбросе', () => {
    const table = mountSelection();
    table.unmountSelect(table.state.items[0], true);
    table.unmountSelect(table.state.items[0], true);
    expect(table.events).toEqual([[4926], [4926]]);
    expect(table.selectedItems.value.map(item => item.id)).toEqual([4926]);
    table.handleResetSelected();
    expect(table.events.at(-1)).toEqual([]);
    expect(table.selectedItems.value).toEqual([]);
  });

  it('в одиночном режиме заменяет предыдущий выбор', () => {
    const table = mountSelection([4926], true);
    table.unmountSelect(table.state.items[1], true);
    expect(table.events).toEqual([[4463]]);
    expect(table.selectedItems.value.map(item => item.id)).toEqual([4463]);
  });
});
