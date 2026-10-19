import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { JSDOM } from 'jsdom';
import { parse } from '@vue/compiler-sfc';
import { compile } from '@vue/compiler-dom';
import ts from 'typescript';
import type { RenderFunction } from 'vue';
import type { ITaskEntity } from '../src/views/TaskBoard/interface/task-entity';

// Проверяем lifecycle без подключения к браузеру, сети и производственным данным.
const dom = new JSDOM('<div id="app"></div>');
for (const key of [
  'window',
  'document',
  'Element',
  'HTMLElement',
  'SVGElement',
  'Node'
]) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    value: dom.window[key]
  });
}
const Vue = await import('vue');
const entityInfo = Vue.ref<ITaskEntity | null>(null);
const entityInfoOpen = Vue.ref(false);
const loads: { type: string; id: number; open: boolean }[] = [];
const task = parse(
  readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8')
).descriptor;
const template = task.template!.content.slice(
  task.template!.content.indexOf('<ModalProduct')
);
const render: RenderFunction = runInNewContext(
  `(function () { ${compile(template, { mode: 'function' }).code} })()`,
  { Vue }
);
const modalPaths = {
  product: 'src/components/BaseProduct/ModalProduct.vue',
  cbed: 'src/components/CbEd/ModalCbed.vue',
  detal: 'src/components/BaseDetal/ModalDetal.vue'
};

/** Использует настоящие lifecycle-обработчики стандартного окна с изолированным чтением. */
function informationComponent(
  type: keyof typeof modalPaths
): ReturnType<typeof Vue.defineComponent> {
  const script = parse(readFileSync(modalPaths[type], 'utf8')).descriptor
    .scriptSetup!.content;
  const watcher = script.match(
    /watch\(\s*\(\) => props\.open,[\s\S]*?\n\);/
  )?.[0];
  assert.ok(watcher);
  const mounted =
    type === 'detal'
      ? script.match(/onMounted\(async \(\) => \{[\s\S]*?\n\}\);/)?.[0]
      : '';
  if (type === 'detal') assert.ok(mounted);

  return Vue.defineComponent({
    props: { id: { type: Number, required: true }, open: Boolean },
    emits: ['unmount-close'],
    setup(props, { emit }) {
      /** Фиксирует загрузку вместо реального запроса к ERP. */
      const load = async (): Promise<void> => {
        loads.push({ type, id: props.id, open: props.open });
      };
      runInNewContext(
        ts.transpileModule(`${watcher}\n${mounted}`, {
          compilerOptions: { target: ts.ScriptTarget.ES2022 }
        }).outputText,
        {
          watch: Vue.watch,
          onMounted: Vue.onMounted,
          props,
          state: { isFetchError: false },
          updateProductForModal: load,
          updateCbedForModal: load,
          updateDetalForModal: load,
          resetState: (): void => {},
          closeModal: (): void => {},
          emits: (): void => {}
        }
      );

      return (): ReturnType<typeof Vue.h> =>
        Vue.h('button', { onClick: () => emit('unmount-close') }, type);
    }
  });
}

const app = Vue.createApp({
  render,
  setup: () => ({ entityInfo, entityInfoOpen })
});
app.component(
  'ModalProduct',
  Vue.defineAsyncComponent(async () => informationComponent('product'))
);
app.component(
  'ModalCbed',
  Vue.defineAsyncComponent(async () => informationComponent('cbed'))
);
app.component(
  'ModalDetal',
  Vue.defineAsyncComponent(async () => informationComponent('detal'))
);
app.mount('#app');

for (const type of ['product', 'cbed', 'detal'] as const) {
  entityInfoOpen.value = false;
  entityInfo.value = { type, id: 12, name: type, designation: '' };
  // Асинхронный компонент разрешается отдельно от очереди обновлений Vue.
  for (let tick = 0; tick < 8; tick += 1) await Vue.nextTick();
  assert.equal(loads.length, 1, `${type}: exactly one initial load`);
  assert.deepEqual(loads[0], { type, id: 12, open: true });
  document.querySelector('button')!.click();
  await Vue.nextTick();
  assert.equal(entityInfo.value, null);
  assert.equal(document.querySelector('button'), null);
  loads.length = 0;
}
app.unmount();
dom.window.close();
console.log('Entity information: product, cbed, detal passed');
