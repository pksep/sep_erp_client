import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import QueueStartBoundary from '@/components/ProductionTask/QueueStartBoundary.vue';
import {
  getQueueStartSlot,
  vQueueStartBoundary
} from '@/components/ProductionTask/utils/queue-start-boundary';

const start = new Date('2026-12-01T08:00:00+03:00');
const early = '2026-12-01T07:59:00+03:00';
const later = '2026-12-01T08:01:00+03:00';

describe('граница сохранённого начала очереди', (): void => {
  it.each([
    { starts: [early, start, start, later], desc: false, more: false, slot: 1 },
    { starts: [later, start, start, early], desc: true, more: false, slot: 3 },
    { starts: [early, later], desc: false, more: true, slot: 1 },
    { starts: [later, early, start], desc: false, more: false, slot: 2 },
    { starts: [early], desc: false, more: true, slot: null },
    { starts: [early], desc: false, more: false, slot: 1 },
    { starts: [later], desc: false, more: false, slot: 0 },
    { starts: [later], desc: true, more: true, slot: null },
    { starts: [later], desc: true, more: false, slot: 1 },
    { starts: [null, 'invalid'], desc: false, more: false, slot: null },
    { starts: [], desc: false, more: false, slot: null }
  ])(
    'очередь $starts, по убыванию $desc, есть продолжение $more',
    ({ starts, desc, more, slot }): void => {
      expect(getQueueStartSlot(start, starts, desc, more)).toBe(slot);
    }
  );

  it('сохраняет выбранный промежуток между одинаковыми началами и игнорирует устаревшую привязку', (): void => {
    expect(
      getQueueStartSlot(start, [early, start, start, later], false, false, 2)
    ).toBe(2);
    expect(
      getQueueStartSlot(start, [early, start, later], false, false, 2)
    ).toBe(1);
    expect(getQueueStartSlot(start, [early, start], false, false, -1)).toBe(1);
  });

  it('после смены общего времени сохраняет линию у связанной строки с прежней датой', (): void => {
    const newStart = new Date('2026-12-01T10:00:00+03:00');
    const starts = [newStart, later, newStart];
    expect(getQueueStartSlot(newStart, starts, false, false, 1, true)).toBe(1);
    expect(getQueueStartSlot(newStart, starts, false, false, 1)).toBe(0);
    expect(
      getQueueStartSlot(newStart, [newStart], false, true, -1, true)
    ).toBeNull();
  });

  it('сохраняет границу на месте, когда Sortable переносит отмеченную строку', async (): Promise<void> => {
    const table = mount(
      {
        directives: { queueStartBoundary: vQueueStartBoundary },
        props: { slotIndex: Number },
        template:
          '<table><tbody v-queue-start-boundary="slotIndex"><tr/><tr/><tr/></tbody></table>'
      },
      { props: { slotIndex: 1 } }
    );
    const body = table.get('tbody').element;
    const first = body.rows[0];
    const moved = body.rows[1];

    try {
      expect(moved.dataset.queueStartEdge).toBe('before');
      expect(first.hasAttribute('data-before-queue-start')).toBe(true);
      expect(moved.hasAttribute('data-before-queue-start')).toBe(false);
      body.insertBefore(moved, first);
      await Promise.resolve();
      expect(first.dataset.queueStartEdge).toBe('before');
      expect(moved.dataset.queueStartEdge).toBeUndefined();
      expect(body.querySelectorAll('[data-queue-start-edge]')).toHaveLength(1);
      expect(moved.hasAttribute('data-before-queue-start')).toBe(true);
      expect(first.hasAttribute('data-before-queue-start')).toBe(false);

      await table.setProps({ slotIndex: 3 });
      expect(body.rows[2].dataset.queueStartEdge).toBe('after');
      expect(body.querySelectorAll('[data-before-queue-start]')).toHaveLength(
        3
      );
      await table.setProps({ slotIndex: 0 });
      expect(body.querySelector('[data-before-queue-start]')).toBeNull();
      await table.setProps({ slotIndex: null });
      expect(body.querySelector('[data-queue-start-edge]')).toBeNull();
      expect(body.querySelector('[data-before-queue-start]')).toBeNull();

      await table.setProps({ slotIndex: 2 });
    } finally {
      table.unmount();
    }

    expect(body.querySelector('[data-before-queue-start]')).toBeNull();
  });

  it('захват точки сохраняет дату строки только при отпускании над работой с датой', async (): Promise<void> => {
    const host = document.createElement('div');
    host.className = 'scroll-wrapper';
    host.innerHTML =
      '<div><table><tbody class="executive-table__body"><tr data-queue-start-edge="before"><td>1</td></tr><tr><td>2</td></tr><tr><td>3</td></tr></tbody></table></div>';
    document.body.append(host);
    const viewport = host.firstElementChild as HTMLElement;
    const rows = viewport.querySelector('tbody').rows;
    Object.defineProperty(viewport, 'clientHeight', { value: 400 });
    vi.spyOn(viewport, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(50, 100, 500, 400)
    );
    vi.spyOn(rows[0], 'getBoundingClientRect').mockReturnValue(
      new DOMRect(50, 180, 500, 40)
    );
    const hit = vi.fn<Document['elementFromPoint']>();
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: hit
    });
    const boundary = mount(QueueStartBoundary, {
      props: { viewport, starts: [early, later, null] }
    });

    try {
      // Ручка живёт за пределами table, число и порядок её ячеек прежние.
      const handle = host.querySelector('button');
      expect(handle).toBeTruthy();
      expect(handle.getAttribute('aria-label')).toBe(
        'Перенести начало работ списка'
      );
      expect(handle.hasAttribute('title')).toBe(false);
      const trigger = handle.closest('.tooltip-yui-kit');
      const hintSelector = '.tooltip-yui-kit__hint';

      expect(handle.closest('table')).toBeNull();
      expect(rows[0].cells).toHaveLength(1);
      handle.setPointerCapture = vi.fn();
      handle.hasPointerCapture = (): boolean => false;

      /** Указатель остаётся в поле слева от таблицы на всём пути. */
      const pointer = (name: string, clientY: number): void => {
        handle.dispatchEvent(
          Object.assign(
            new MouseEvent(name, {
              button: 0,
              clientX: 44,
              clientY
            }),
            { isPrimary: true, pointerId: 1 }
          )
        );
      };

      // Отмена, пустое место и работа без даты сохраняют выбранное ранее время.
      for (const cell of [null, rows[2].cells[0]]) {
        hit.mockReturnValue(cell);
        pointer('pointerdown', 180);
        pointer('pointermove', 220);
        await new Promise<void>(resolve =>
          requestAnimationFrame(() => resolve())
        );
        await boundary.vm.$nextTick();
        const line = host.querySelector<HTMLElement>('.queue-start-boundary');
        expect(line.style.display).not.toBe('none');
        expect(line.style.getPropertyValue('--queue-start-offset')).toBe(
          '220px'
        );
        pointer('pointerup', 220);
        await boundary.vm.$nextTick();
      }
      hit.mockReturnValue(rows[1].cells[0]);
      trigger.dispatchEvent(new MouseEvent('mouseenter'));
      await boundary.vm.$nextTick();
      const hint = document.querySelector(hintSelector);
      expect(hint?.textContent).toBe('Перенести начало работ списка');
      expect(
        hint?.classList.contains('tooltip-yui-kit__hint_left-center')
      ).toBe(true);
      expect(hint?.classList.contains('queue-start-boundary__hint')).toBe(true);
      pointer('pointerdown', 180);
      await boundary.vm.$nextTick();
      expect(document.querySelector(hintSelector)).toBeNull();
      expect(handle.closest('.queue-start-boundary_held')).toBeTruthy();
      pointer('pointermove', 220);
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await boundary.vm.$nextTick();
      expect(handle.closest('.queue-start-boundary_held')).toBeNull();
      pointer('pointerup', 220);
      expect(boundary.emitted('change')).toBeUndefined();

      pointer('pointerdown', 180);
      pointer('pointermove', 220);
      expect(boundary.emitted('change')).toBeUndefined();
      pointer('pointerup', 220);
      expect(boundary.emitted('change')).toEqual([[new Date(later), 1]]);

      // Колесо с неподвижной мышью тоже может подвести к точке другую работу.
      const wheel = (): WheelEvent => {
        const event = new WheelEvent('wheel', {
          deltaY: 40,
          cancelable: true,
          bubbles: true
        });
        handle.dispatchEvent(event);

        return event;
      };
      pointer('pointerdown', 180);
      expect(wheel().defaultPrevented).toBe(true);
      expect(viewport.scrollTop).toBe(40);
      pointer('pointerup', 180);
      expect(boundary.emitted('change')).toHaveLength(2);
      expect(wheel().defaultPrevented).toBe(false);

      // Связанная операция и следующая работа начинаются одновременно.
      // Выбор перед третьей строкой должен отличаться от выбора перед второй.
      await boundary.setProps({ starts: [early, later, later] });
      hit.mockReturnValue(rows[2].cells[0]);
      pointer('pointerdown', 180);
      pointer('pointermove', 260);
      pointer('pointerup', 260);
      expect(boundary.emitted('change')?.[2]).toEqual([new Date(later), 2]);
    } finally {
      boundary.unmount();
      host.remove();
      Reflect.deleteProperty(document, 'elementFromPoint');
      vi.restoreAllMocks();
    }
  });
});
