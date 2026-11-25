import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import {
  defineComponent,
  h,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  type VNode
} from 'vue';
import Draggable from 'vuedraggable';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';

enableAutoUnmount(afterEach);

afterEach((): void => {
  vi.useRealTimers();
});

describe('Esc с настоящим vuedraggable', (): void => {
  it.each([
    { binding: 'list', appendPage: false },
    { binding: 'model', appendPage: true }
  ])(
    'отменяет $binding без изменения данных и сохраняет подгруженные строки: $appendPage',
    async ({ binding, appendPage }): Promise<void> => {
      vi.useFakeTimers();
      const rows = ref([
        { id: 1, quantity: 10 },
        { id: 2, quantity: 20 },
        { id: 3, quantity: 30 }
      ]);
      const changed = vi.fn();
      const updated = vi.fn();
      const rowMounted = vi.fn();
      const rowUnmounted = vi.fn();
      const paginated = vi.fn();
      const Row = defineComponent({
        props: { id: Number, quantity: Number },
        setup(props): () => VNode {
          const draft = ref('Черновик');
          onMounted(() => rowMounted(props.id));
          onUnmounted(() => rowUnmounted(props.id));

          return (): VNode =>
            h('tr', { 'data-row-id': props.id }, [
              h('td', [
                String(props.quantity),
                h('input', {
                  value: draft.value,
                  onInput: (event: Event): void => {
                    if (event.target instanceof HTMLInputElement)
                      draft.value = event.target.value;
                  }
                })
              ])
            ]);
        }
      });
      const wrapper = mount(
        defineComponent({
          setup(): () => VNode {
            const scroll = ref<HTMLElement | null>(null);
            const drag = useProductionQueueDrag(
              () => scroll.value,
              () => true
            );

            return (): VNode =>
              h(
                'div',
                {
                  ref: scroll,
                  onScroll: (): void => {
                    if (!drag.isPaginationSuspended.value) paginated();
                  }
                },
                [
                  h('table', [
                    h(
                      Draggable,
                      {
                        ...drag.productionQueueDragOptions.value,
                        ...(binding === 'list'
                          ? { list: rows.value }
                          : {
                              modelValue: rows.value,
                              'onUpdate:modelValue': (
                                value: typeof rows.value
                              ): void => {
                                updated(value);
                                rows.value = value;
                              }
                            }),
                        itemKey: 'id',
                        tag: 'tbody',
                        onStart: drag.startQueueDrag,
                        onEnd: drag.stopQueueDrag,
                        onUnchoose: drag.stopQueueDrag,
                        onChange: changed
                      },
                      {
                        item: ({ element }): VNode => h(Row, element)
                      }
                    )
                  ])
                ]
              );
          }
        }),
        { attachTo: document.body }
      );
      await nextTick();

      const hasPointerEvents = typeof window.PointerEvent === 'function';
      const sourceRow = wrapper.get('[data-row-id="1"]').element;
      const sourceInput = wrapper.get('[data-row-id="1"] input').element;
      const sourceBody = wrapper.get('tbody').element;
      const scrollElement = wrapper.element;
      scrollElement.scrollTop = 80;
      scrollElement.scrollLeft = 25;
      await wrapper
        .get('[data-row-id="1"] input')
        .setValue('Несохранённый текст');
      sourceRow.dispatchEvent(
        new MouseEvent(hasPointerEvents ? 'pointerdown' : 'mousedown', {
          button: 0,
          buttons: 1,
          clientX: 30,
          clientY: 50,
          bubbles: true,
          cancelable: true
        })
      );
      document.dispatchEvent(
        new MouseEvent(hasPointerEvents ? 'pointermove' : 'mousemove', {
          buttons: 1,
          clientX: 30,
          clientY: 70,
          bubbles: true,
          cancelable: true
        })
      );
      await vi.advanceTimersByTimeAsync(1);
      await nextTick();
      expect(
        document.querySelector('.production-queue-drag-preview')
      ).not.toBeNull();

      // Sortable переставляет DOM до отпускания; сами данные ещё не изменяются.
      wrapper
        .get('tbody')
        .element.appendChild(wrapper.get('[data-row-id="1"]').element);
      expect(
        wrapper
          .findAll('[data-row-id]')
          .map(row => row.attributes('data-row-id'))
      ).toEqual(['2', '3', '1']);
      if (appendPage) {
        rows.value.push({ id: 4, quantity: 40 });
        await nextTick();
      }
      const mountsBeforeEscape = rowMounted.mock.calls.length;
      scrollElement.scrollTop = 250;
      scrollElement.scrollLeft = 50;
      scrollElement.dispatchEvent(new Event('scroll'));
      expect(paginated).not.toHaveBeenCalled();

      document.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true
        })
      );
      await nextTick();
      scrollElement.dispatchEvent(new Event('scroll'));
      expect(paginated).not.toHaveBeenCalled();
      expect(scrollElement.scrollTop).toBe(80);
      expect(scrollElement.scrollLeft).toBe(25);
      expect(wrapper.get('tbody').element).toBe(sourceBody);
      expect(wrapper.get('[data-row-id="1"]').element).toBe(sourceRow);
      expect(wrapper.get('[data-row-id="1"] input').element).toBe(sourceInput);
      if (sourceInput instanceof HTMLInputElement)
        expect(sourceInput.value).toBe('Несохранённый текст');
      expect(rowMounted).toHaveBeenCalledTimes(mountsBeforeEscape);
      expect(rowUnmounted).not.toHaveBeenCalled();
      document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      await vi.advanceTimersByTimeAsync(16);
      scrollElement.dispatchEvent(new Event('scroll'));
      expect(paginated).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(60);
      await nextTick();

      expect(changed).not.toHaveBeenCalled();
      expect(updated).not.toHaveBeenCalled();
      expect(rows.value).toEqual(
        appendPage
          ? [
              { id: 1, quantity: 10 },
              { id: 2, quantity: 20 },
              { id: 3, quantity: 30 },
              { id: 4, quantity: 40 }
            ]
          : [
              { id: 1, quantity: 10 },
              { id: 2, quantity: 20 },
              { id: 3, quantity: 30 }
            ]
      );
      expect(
        wrapper
          .findAll('[data-row-id]')
          .map(row => Number(row.attributes('data-row-id')))
      ).toEqual(rows.value.map(row => row.id));
      expect(
        document.querySelector('.production-queue-drag-preview')
      ).toBeNull();
      // Следующая обычная прокрутка после окончания жеста снова допускает пагинацию.
      scrollElement.dispatchEvent(new Event('scroll'));
      expect(paginated).toHaveBeenCalledOnce();
      wrapper.unmount();
    }
  );
});
