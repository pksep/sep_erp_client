import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import NotificationPortal from '@/UI/NotificationPortal.vue';
import { useNotificationsStore } from '@/stores/notifications';

let wrapper: VueWrapper | undefined;
let openPopovers: WeakSet<Element>;
let showCalls: HTMLElement[];

/** Дожидается Vue и MutationObserver без искусственной задержки. */
async function settle(): Promise<void> {
  await nextTick();
  await flushPromises();
  await nextTick();
}

beforeEach((): void => {
  openPopovers = new WeakSet<Element>();
  showCalls = [];
  const query = document.querySelectorAll.bind(document);
  const matches = Element.prototype.matches;

  /** jsdom не ведёт верхний слой dialog; open имитирует только этот browser API. */
  function queryWithModal<E extends Element = Element>(
    selector: string
  ): NodeListOf<E> {
    return query<E>(selector === 'dialog:modal' ? 'dialog[open]' : selector);
  }

  vi.spyOn(document, 'querySelectorAll').mockImplementation(queryWithModal);
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
    this: Element,
    selector: string
  ): boolean {
    return selector === ':popover-open'
      ? openPopovers.has(this)
      : matches.call(this, selector);
  });

  Object.defineProperty(HTMLElement.prototype, 'showPopover', {
    configurable: true,
    /** Повторяет браузерный запрет показывать отсоединённое уведомление. */
    value(this: HTMLElement): void {
      if (!this.isConnected)
        throw new DOMException('Disconnected popover', 'InvalidStateError');
      showCalls.push(this);
      openPopovers.add(this);
    }
  });
});

afterEach((): void => {
  wrapper?.unmount();
  wrapper = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
  Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
});

test('opens new and replaced recalculation notices in the connected document', async (): Promise<void> => {
  const store = useNotificationsStore();
  store.addUserActionNotified({
    id: 'production-recalculation',
    title: 'Расчёт',
    message: 'Выполняется',
    type: 'i',
    persistent: true
  });
  wrapper = mount(NotificationPortal, { attachTo: document.body });
  await settle();
  expect(showCalls).toHaveLength(1);
  expect(document.body.textContent).toContain('Выполняется');

  store.addUserActionNotified({
    id: 'production-recalculation',
    title: 'Расчёт',
    message: 'Завершён',
    type: 'i',
    persistent: true
  });
  await settle();
  expect(showCalls).toHaveLength(2);
  expect(document.body.textContent).toContain('Завершён');
  expect(document.body.textContent).not.toContain('Выполняется');
});

test('survives modal removal and status replacement in the same Vue update', async (): Promise<void> => {
  const store = useNotificationsStore();
  const dialog = document.createElement('dialog');
  dialog.setAttribute('open', '');
  document.body.append(dialog);
  wrapper = mount(NotificationPortal, { attachTo: document.body });
  store.addUserActionNotified({
    id: 'production-recalculation',
    title: 'Расчёт',
    message: 'Выполняется',
    type: 'i',
    persistent: true
  });
  await settle();
  expect(dialog.querySelector('.push-notification-yui-kit')).not.toBeNull();

  // Закрывающаяся форма отсоединяет старую цель Teleport до обработки observer.
  dialog.remove();
  store.addUserActionNotified({
    id: 'production-recalculation',
    title: 'Расчёт',
    message: 'Завершён',
    type: 'i',
    persistent: true
  });
  await settle();
  const notice = document.querySelector('.push-notification-yui-kit');
  expect(notice?.parentElement).toBe(document.body);
  expect(notice?.textContent).toContain('Завершён');
  expect(showCalls.every(element => element.ownerDocument === document)).toBe(
    true
  );
});

test('moves the same notice through nested dialogs without duplication', async (): Promise<void> => {
  const store = useNotificationsStore();
  wrapper = mount(NotificationPortal, { attachTo: document.body });
  store.addUserActionNotified({
    id: 'qa',
    title: 'Статус',
    message: 'Сохранено',
    type: 'i',
    persistent: true
  });
  await settle();
  const original = document.querySelector('.push-notification-yui-kit');
  const first = document.createElement('dialog');
  first.setAttribute('open', '');
  document.body.append(first);
  await settle();
  const second = document.createElement('dialog');
  second.setAttribute('open', '');
  first.append(second);
  await settle();
  expect(second.querySelector('.push-notification-yui-kit')).toBe(original);
  second.remove();
  await settle();
  expect(first.querySelector('.push-notification-yui-kit')).toBe(original);
  first.remove();
  await settle();
  expect(document.querySelectorAll('.push-notification-yui-kit')).toHaveLength(
    1
  );
  expect(original?.parentElement).toBe(document.body);
});

test('keeps the ordinary timeout and does not resurrect a hidden notice on unrelated mutations', async (): Promise<void> => {
  vi.useFakeTimers();
  const store = useNotificationsStore();
  wrapper = mount(NotificationPortal, { attachTo: document.body });
  store.addUserActionNotified({
    id: 'ordinary',
    title: 'Готово',
    message: 'Сохранено',
    type: 's'
  });
  await settle();
  const notice = document.querySelector('.push-notification-yui-kit');
  expect(showCalls).toHaveLength(1);
  if (notice) openPopovers.delete(notice);
  document.body.append(document.createElement('span'));
  await settle();
  expect(showCalls).toHaveLength(1);
  await vi.advanceTimersByTimeAsync(3000);
  await settle();
  expect(document.querySelector('.push-notification-yui-kit')).toBeNull();
});

test('does not open a popover after the layout is unmounted', async (): Promise<void> => {
  const store = useNotificationsStore();
  wrapper = mount(NotificationPortal, { attachTo: document.body });
  store.addUserActionNotified({
    id: 'qa',
    title: 'Статус',
    message: 'Расчёт',
    type: 'i',
    persistent: true
  });
  await nextTick();
  wrapper.unmount();
  wrapper = undefined;
  await settle();
  expect(document.querySelector('.push-notification-yui-kit')).toBeNull();
});
