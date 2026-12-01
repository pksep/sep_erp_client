import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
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
      body.insertBefore(moved, first);
      await Promise.resolve();
      expect(first.dataset.queueStartEdge).toBe('before');
      expect(moved.dataset.queueStartEdge).toBeUndefined();
      expect(body.querySelectorAll('[data-queue-start-edge]')).toHaveLength(1);

      await table.setProps({ slotIndex: 3 });
      expect(body.rows[2].dataset.queueStartEdge).toBe('after');
      await table.setProps({ slotIndex: null });
      expect(body.querySelector('[data-queue-start-edge]')).toBeNull();
    } finally {
      table.unmount();
    }
  });
});
