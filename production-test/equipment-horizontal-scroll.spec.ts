import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  shallowMount
} from '@vue/test-utils';
import { defineComponent, h, ref, type VNode } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import {
  IzdType,
  ProductionOperationType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import ExecutiveEquipment from '@/components/ProductionTask/ExecutiveEquipment.vue';
import type { IExecutiveTableItem } from '@/components/ProductionTask/interface';

const resize = vi.hoisted(() => ({
  callbacks: new Map<Element, () => void>()
}));

vi.mock('@/utils/observers/shared-element-observers', async importOriginal => ({
  ...(await importOriginal<
    typeof import('@/utils/observers/shared-element-observers')
  >()),
  observeElementResize: (
    element: Element,
    callback: () => void
  ): (() => void) => {
    resize.callbacks.set(element, callback);

    return (): void => {
      resize.callbacks.delete(element);
    };
  }
}));

enableAutoUnmount(afterEach);

const item: IExecutiveTableItem = {
  id: 1,
  type: IzdType.detal,
  entityId: 1,
  productionOperationType: ProductionOperationType.metalworking,
  attention: false,
  discontinued: false,
  shipmentId: null,
  mainShipment: null,
  typeLabel: 'Деталь',
  designation: 'А-1',
  name: 'Деталь',
  dateShipment: '',
  dateExecution: '',
  countByProductionTask: 1,
  remaining: 1,
  transferableQuantity: 0,
  parentProductionTaskId: null,
  timeToPrepare: '',
  deltaTime: '',
  operation: 0,
  operationArr: [],
  productionTaskId: 1,
  startTime: '',
  marks: []
};

/** Монтирует единую таблицу с управляемой геометрией jsdom. */
const render = async (): Promise<{
  root: HTMLElement;
  viewport: HTMLElement;
  footer: HTMLTableSectionElement;
  scrollbar: HTMLElement;
  measure: () => void;
  table: HTMLTableElement;
}> => {
  const wrapper = shallowMount(ExecutiveEquipment, {
    props: {
      items: [item],
      selectedColumns: new Set(),
      sortArr: [
        tablesEnumConfig.name,
        tablesEnumConfig.designation,
        tablesEnumConfig.orderedByProduction
      ]
    },
    global: {
      plugins: [
        createRouter({
          history: createMemoryHistory(),
          routes: [{ path: '/', component: { render: (): null => null } }]
        })
      ],
      stubs: {
        YTable: defineComponent({
          name: 'YTable',
          setup(_props, { slots, expose }): () => VNode {
            const table = ref<HTMLTableElement | null>(null);
            expose({ tableRef: table });
            // Сохраняем контракт default-слота YTable и ссылку на его единственный table.
            return (): VNode =>
              h('div', [h('table', { ref: table }, slots.default?.())]);
          }
        }),
        YTableRow: { template: '<tr><slot/></tr>' },
        YTableTd: { template: '<td><slot/></td>' }
      }
    }
  });
  const root = wrapper.get<HTMLElement>('.executive-table').element;
  const viewport = wrapper.get<HTMLElement>(
    '.executive-table__viewport'
  ).element;
  const table = wrapper.get<HTMLTableElement>(
    '.executive-table__table-shell table'
  ).element;
  const footer = wrapper.get<HTMLTableSectionElement>('tfoot').element;

  // Основная таблица шире видимой области и содержит итог в собственной сетке.
  vi.spyOn(table, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 900, 200)
  );
  Object.defineProperties(table, {
    scrollWidth: { value: 900, configurable: true }
  });
  Object.defineProperties(viewport, {
    clientWidth: { value: 400, configurable: true }
  });
  await flushPromises();
  const measure = resize.callbacks.get(table)!;
  measure();
  await flushPromises();
  const scrollbar = wrapper.get<HTMLElement>(
    '.executive-table__horizontal-scroll'
  ).element;
  let position = 0;
  Object.defineProperties(scrollbar, {
    scrollWidth: { value: 900, configurable: true },
    clientWidth: { value: 400, configurable: true },
    scrollLeft: {
      configurable: true,
      get: (): number => position,
      set: (left: number): void => {
        // Повторяем нативное ограничение, которого нет в jsdom без layout.
        position = Math.max(
          0,
          Math.min(scrollbar.scrollWidth - scrollbar.clientWidth, left)
        );
      }
    }
  });

  return { root, viewport, footer, scrollbar, measure, table };
};

/** Передаёт событие без ожидания, сохраняя порядок отложенных событий браузера. */
const scroll = (element: HTMLElement, left: number): void => {
  element.scrollLeft = left;
  element.dispatchEvent(new Event('scroll'));
};

/** Считывает общую позицию, применяемую ко всей таблице вместе с tfoot. */
const tableOffset = (root: HTMLElement): number =>
  Number.parseFloat(
    root.style.getPropertyValue('--executive-table-scroll-left')
  );

describe('Горизонтальная прокрутка таблицы оборудования', () => {
  it('не откатывает новое положение полосы запоздалым событием основной таблицы', async (): Promise<void> => {
    const { root, viewport, scrollbar } = await render();
    scroll(scrollbar, 100);

    // Пользователь успел сдвинуть полосу до доставки старого scroll таблицы.
    scrollbar.scrollLeft = 180;
    viewport.dispatchEvent(new Event('scroll'));
    expect(scrollbar.scrollLeft).toBe(180);
    scrollbar.dispatchEvent(new Event('scroll'));
    await flushPromises();
    expect(tableOffset(root)).toBe(180);
  });

  it('содержит итог в единственной таблице с общей сеткой столбцов', async (): Promise<void> => {
    const { root, table, footer } = await render();
    expect(root.querySelectorAll('table')).toHaveLength(1);
    expect(footer.parentElement).toBe(table);
    expect(footer.querySelector('.executive-table__row_result')).not.toBeNull();
  });

  it('не сбрасывает движение полосы при изменении только высоты таблицы', async (): Promise<void> => {
    const { root, scrollbar, measure } = await render();
    scroll(scrollbar, 100);
    scrollbar.scrollLeft = 180;
    measure();
    await flushPromises();
    expect(scrollbar.scrollLeft).toBe(180);
    scrollbar.dispatchEvent(new Event('scroll'));
    await flushPromises();
    expect(tableOffset(root)).toBe(180);
  });

  it('ограничивает общую позицию доступной шириной после изменения размеров', async (): Promise<void> => {
    const { root, table, scrollbar, measure } = await render();
    scroll(scrollbar, 400);
    vi.mocked(table.getBoundingClientRect).mockReturnValue(
      new DOMRect(0, 0, 600, 200)
    );
    Object.defineProperty(table, 'scrollWidth', {
      value: 600,
      configurable: true
    });
    Object.defineProperty(scrollbar, 'scrollWidth', {
      value: 600,
      configurable: true
    });
    measure();
    await flushPromises();
    expect(scrollbar.scrollLeft).toBe(200);
    expect(tableOffset(root)).toBe(200);
  });

  it('передаёт горизонтальный трекпад полосе, оставляя вертикальный жест странице', async (): Promise<void> => {
    const { root, viewport, scrollbar } = await render();
    const horizontal = new WheelEvent('wheel', {
      deltaX: 120,
      cancelable: true
    });
    viewport.dispatchEvent(horizontal);
    await flushPromises();
    expect(scrollbar.scrollLeft).toBe(120);
    expect(tableOffset(root)).toBe(120);
    expect(horizontal.defaultPrevented).toBe(true);

    const vertical = new WheelEvent('wheel', { deltaY: 100, cancelable: true });
    viewport.dispatchEvent(vertical);
    expect(vertical.defaultPrevented).toBe(false);
    expect(scrollbar.scrollLeft).toBe(120);
  });

  it('управляет единой полосой с клавиатуры', async (): Promise<void> => {
    const { root, viewport, scrollbar } = await render();
    viewport.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', cancelable: true })
    );
    await flushPromises();
    expect(scrollbar.scrollLeft).toBe(500);
    expect(tableOffset(root)).toBe(500);
    viewport.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', cancelable: true })
    );
    await flushPromises();
    expect(tableOffset(root)).toBe(0);
  });

  it('сохраняет горизонтальный свайп без перехвата вертикального жеста', async (): Promise<void> => {
    const { root, viewport, scrollbar } = await render();
    /** Передаёт одно касание без зависимости от отсутствующего в jsdom конструктора Touch. */
    const touch = (type: string, clientX: number, clientY: number): Event => {
      const event = new Event(type, { cancelable: true });
      Object.defineProperty(event, 'touches', {
        value: [{ clientX, clientY }]
      });
      viewport.dispatchEvent(event);
      return event;
    };
    touch('touchstart', 200, 100);
    const horizontal = touch('touchmove', 140, 100);
    await flushPromises();
    expect(horizontal.defaultPrevented).toBe(true);
    expect(tableOffset(root)).toBe(60);
    touch('touchstart', 200, 100);
    const vertical = touch('touchmove', 190, 180);
    expect(vertical.defaultPrevented).toBe(false);
    expect(scrollbar.scrollLeft).toBe(60);
  });
});
