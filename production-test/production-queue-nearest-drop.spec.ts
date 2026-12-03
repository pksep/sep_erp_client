import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h, type VNode } from 'vue';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import type { IProductionQueueDragControls } from '@/components/ProductionTask/interface/production-queue-drag';

enableAutoUnmount(afterEach);

describe('ближайшее разрешённое место производственной очереди', (): void => {
  let controls: IProductionQueueDragControls;
  let viewport: HTMLDivElement;
  let body: HTMLTableSectionElement;
  let rows: HTMLTableRowElement[];
  let frame: FrameRequestCallback;
  const allowed = new Set(['0', '3', '6']);

  beforeEach((): void => {
    viewport = document.createElement('div');
    viewport.className = 'production-queue-drag-compact';
    viewport.innerHTML =
      '<table><thead></thead><tbody></tbody><tfoot class="executive-table__row_result"></tfoot></table>';
    body = viewport.querySelector('tbody')!;
    rows = Array.from({ length: 7 }, (_, index): HTMLTableRowElement => {
      const row = document.createElement('tr');
      row.dataset.queueRowKey = String(index);
      row.innerHTML = '<td>Работа</td>';
      body.append(row);
      vi.spyOn(row, 'getBoundingClientRect').mockImplementation(
        (): DOMRect =>
          new DOMRect(
            100,
            160 + Array.from(body.children).indexOf(row) * 48,
            600,
            48
          )
      );

      return row;
    });
    document.body.append(viewport);
    vi.spyOn(viewport, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(100, 100, 600, 400)
    );
    vi.spyOn(
      viewport.querySelector('thead')!,
      'getBoundingClientRect'
    ).mockReturnValue(new DOMRect(100, 100, 600, 40));
    vi.spyOn(
      viewport.querySelector('tfoot')!,
      'getBoundingClientRect'
    ).mockReturnValue(new DOMRect(100, 480, 600, 20));
    Object.defineProperties(viewport, {
      clientHeight: { value: 400 },
      scrollHeight: { value: 400 }
    });
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
      frame = callback;
      return 17;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((): void => {});
    mount(
      defineComponent({
        setup(): () => VNode {
          controls = useProductionQueueDrag(
            () => viewport,
            () => true,
            true,
            true,
            true,
            (source, target): boolean =>
              allowed.has(source) && allowed.has(target)
          );

          return (): VNode => h('div');
        }
      })
    );
    controls.startQueueDrag({
      item: rows[3],
      oldIndex: 3,
      originalEvent: new MouseEvent('mousemove', { clientX: 180, clientY: 320 })
    });
  });

  afterEach((): void => {
    controls.stopQueueDrag();
    viewport.remove();
    vi.restoreAllMocks();
  });

  /** Продолжает жест и выполняет тот же кадр, что используется прокруткой таблицы. */
  const move = (clientY: number, clientX = 180): void => {
    document.dispatchEvent(
      new MouseEvent('mousemove', {
        clientX,
        clientY,
        buttons: 1,
        bubbles: true
      })
    );
    frame(16);
  };

  /** Возвращает порядок живых строк без изменения исходной модели до drop. */
  const order = (): string[] =>
    Array.from(body.children, row => (row as HTMLElement).dataset.queueRowKey!);

  it('сохраняет исходное место после сужения и при небольшом движении курсора', (): void => {
    frame(16);
    move(321);
    expect(order()).toEqual(['0', '1', '2', '3', '4', '5', '6']);
    expect(controls.nearestDrop.value).toBeNull();
  });

  it.each([
    {
      y: 30,
      expected: ['3', '0', '1', '2', '4', '5', '6'],
      target: '0',
      placement: 'before'
    },
    {
      y: 650,
      expected: ['0', '1', '2', '4', '5', '6', '3'],
      target: '6',
      placement: 'after'
    },
    {
      y: 230,
      expected: ['0', '3', '1', '2', '4', '5', '6'],
      target: '0',
      placement: 'after'
    }
  ])(
    'выбирает ближайшую допустимую границу при y=$y',
    ({ y, expected, target, placement }): void => {
      move(y);
      expect(order()).toEqual(expected);
      expect(controls.nearestDrop.value).toEqual({
        sourceKey: '3',
        targetKey: target,
        placement
      });
      // Повторные кадры не должны раскачивать место вставки между соседями.
      frame(32);
      expect(order()).toEqual(expected);
    }
  );

  it('выбирает ближайшую строку по высоте при выходе в сторону', (): void => {
    move(230, 900);
    expect(order()).toEqual(['0', '3', '1', '2', '4', '5', '6']);
  });

  it('может вернуть исходное место между запрещёнными строками', (): void => {
    move(230);
    move(320);
    expect(order()).toEqual(['0', '1', '2', '3', '4', '5', '6']);
    expect(controls.nearestDrop.value).toBeNull();
  });

  it('сохраняет исходное место, если больше нет разрешённых целей', (): void => {
    allowed.delete('0');
    allowed.delete('6');

    try {
      move(650);
      expect(order()).toEqual(['0', '1', '2', '3', '4', '5', '6']);
      expect(controls.nearestDrop.value).toBeNull();
    } finally {
      allowed.add('0');
      allowed.add('6');
    }
  });

  it.each(['Escape', 'right'])(
    'отмена через %s возвращает исходный DOM и очищает выбранную цель',
    (key): void => {
      move(230);
      window.dispatchEvent(
        key === 'Escape'
          ? new KeyboardEvent('keydown', { key })
          : new MouseEvent('mousedown', { button: 2, buttons: 3 })
      );
      expect(order()).toEqual(['0', '1', '2', '3', '4', '5', '6']);
      expect(controls.nearestDrop.value).toBeNull();
    }
  );
});
