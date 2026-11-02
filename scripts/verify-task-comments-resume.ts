import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { mock } from 'bun:test';
import { JSDOM } from 'jsdom';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import type { Ref } from 'vue';

// Изолированный DOM и отложенные ответы, без браузера, сессии и рабочей базы.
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
const { createPinia, setActivePinia } = await import('pinia');
const requests: {
  url: string;
  page: number;
  resolve: (value: unknown) => void;
}[] = [];
mock.module('../src/utils/api/server-api', () => ({
  default: {
    get: (url: string): Promise<unknown> =>
      new Promise(resolve => {
        const request = new URL(url, 'http://comments.test');
        requests.push({
          url: request.pathname,
          page: Number(request.searchParams.get('page')),
          resolve
        });
      })
  }
}));
const { useCommentEntityStore } = await import('../src/stores/comment-entity');
setActivePinia(createPinia());
const store = useCommentEntityStore();
const { descriptor } = parse(
  readFileSync('src/components/Comments/CommentsPanel.vue', 'utf8')
);
const script = descriptor.scriptSetup!.content;
const fragment = script.slice(script.indexOf('const commentText ='));
const code = ts.transpileModule(
  `${fragment}\n({ commentText, handleFetchPaginate });`,
  {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  }
).outputText;
const drafts = new Map<number, Ref<string>>();
const Panel = Vue.defineComponent({
  props: {
    entityId: { type: Number, required: true },
    active: { type: Boolean, default: true },
    entityType: { type: String, default: 'tasks' }
  },
  setup(props) {
    // Настоящие обработчики панели и настоящий store; редактор не нужен для проверки жизненного цикла.
    const exposed = runInNewContext(code, {
      ...Vue,
      props,
      emits: (): void => {},
      useCommentEntityStore: (): typeof store => store,
      useSubmitLock: () => ({
        isSubmitting: Vue.ref(false),
        runOnce: async (action: () => Promise<void>): Promise<void> => action()
      })
    });
    drafts.set(props.entityId, exposed.commentText);

    return (): ReturnType<typeof Vue.h> =>
      Vue.h(
        'div',
        { 'data-task': props.entityId },
        store.getCommentEntities.map(item => item.content).join('|')
      );
  }
});
const selected = Vue.ref(1);
const history = Vue.ref(false);
const app = Vue.createApp({
  setup: () => (): ReturnType<typeof Vue.h> =>
    Vue.h('main', [
      Vue.h(Vue.KeepAlive, null, {
        default: () =>
          selected.value === 1 && !history.value
            ? Vue.h(Panel, { entityId: 1, active: true })
            : null
      }),
      selected.value === 2 ? Vue.h(Panel, { entityId: 2, active: true }) : null
    ])
});
app.mount('#app');

/** Завершает только выбранный ответ и реактивные обновления компонента. */
async function answer(index: number, content: string): Promise<void> {
  requests[index].resolve({
    rows: [
      {
        id: content,
        thread_id: content,
        content,
        replies: [],
        created_at: '2026-10-14'
      }
    ],
    count: 1
  });
  await Vue.nextTick();
  await Vue.nextTick();
}

assert.equal(requests.length, 1); // mount + activated не дублируют первый запрос.
await answer(0, 'Parent comment');
drafts.get(1)!.value = 'Unsent parent draft';
assert.equal(
  document.querySelector('[data-task="1"]')!.textContent,
  'Parent comment'
);

selected.value = 2;
await Vue.nextTick();
await answer(1, 'Child comment');
selected.value = 1;
await Vue.nextTick();
assert.equal(requests.length, 3);
assert.ok(requests[2].url.endsWith('/tasks/1'));
assert.equal(requests[2].page, 0);
await answer(2, 'Parent comment');
assert.equal(
  document.querySelector('[data-task="1"]')!.textContent,
  'Parent comment'
);
assert.equal(drafts.get(1)!.value, 'Unsent parent draft');

selected.value = 2;
await Vue.nextTick(); // Второй запрос подзадачи остаётся в полёте.
selected.value = 1;
await Vue.nextTick();
assert.equal(requests.length, 5);
await answer(4, 'Parent fresh');
await answer(3, 'Late child');
assert.equal(store._commentEntityContextKey, 'tasks:1');
assert.equal(
  document.querySelector('[data-task="1"]')!.textContent,
  'Parent fresh'
);

history.value = true;
await Vue.nextTick();
history.value = false;
await Vue.nextTick();
assert.equal(requests.length, 5); // История той же задачи сохраняет список и черновик.
assert.equal(drafts.get(1)!.value, 'Unsent parent draft');
assert.equal(
  document.querySelector('[data-task="1"]')!.textContent,
  'Parent fresh'
);
app.unmount();
assert.equal(store._commentEntityContextKey, null);
dom.window.close();
console.log('Task comments resume: 4 passed, 0 failed');
