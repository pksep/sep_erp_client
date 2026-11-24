import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref, type VNode } from 'vue';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import type { IProductionQueueDragControls } from '@/components/ProductionTask/interface/production-queue-drag';

enableAutoUnmount(afterEach);

describe('прокрутка при переносе строки локальной очереди', (): void => {
  let controls: IProductionQueueDragControls;
  let scrollElement: HTMLDivElement;
  let row: HTMLTableRowElement;
  let nextFrame: FrameRequestCallback;
  const enabled = ref(true);

  /** Запускает кадр без ожидания реального времени. */
  const runFrame = (time = 16): void => nextFrame(time);

  /** Передаёт координаты так же, как при переносе мышью. */
  const movePointer = (clientY: number, clientX = 180): void => {
    document.dispatchEvent(
      new MouseEvent('pointermove', { clientX, clientY, bubbles: true })
    );
  };

  /** Проверяет обычный wheel, а не изменение scrollTop сторонним кодом. */
  const wheel = (deltaY: number, deltaMode = 0, deltaX = 0): WheelEvent => {
    const event = new WheelEvent('wheel', {
      deltaY,
      deltaX,
      deltaMode,
      bubbles: true,
      cancelable: true
    });
    document.dispatchEvent(event);

    return event;
  };

  beforeEach((): void => {
    enabled.value = true;
    scrollElement = document.createElement('div');
    scrollElement.innerHTML =
      '<table><thead></thead><tbody><tr><td>ПЗ</td></tr></tbody>' +
      '<tbody><tr class="executive-table__row_result"><td>Итого</td></tr></tbody></table>';
    row = scrollElement.querySelector('tbody tr');
    scrollElement.scrollTop = 300;
    Object.defineProperty(scrollElement, 'clientHeight', { value: 400 });
    vi.spyOn(scrollElement, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(100, 100, 600, 400)
    );
    vi.spyOn(
      scrollElement.querySelector('thead'),
      'getBoundingClientRect'
    ).mockReturnValue(new DOMRect(100, 100, 600, 80));
    vi.spyOn(
      scrollElement.querySelector('.executive-table__row_result'),
      'getBoundingClientRect'
    ).mockReturnValue(new DOMRect(100, 470, 600, 30));
    vi.spyOn(row, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(100, 250, 600, 60)
    );
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
      nextFrame = callback;

      return 17;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((): void => {});
  });

  afterEach((): void => {
    controls?.stopQueueDrag();
    vi.restoreAllMocks();
  });

  /** Привязывает lifecycle composable к настоящему компоненту Vue. */
  const render = (): ReturnType<typeof mount> =>
    mount(
      defineComponent({
        setup(): () => VNode {
          controls = useProductionQueueDrag(
            () => scrollElement,
            () => enabled.value
          );

          return (): VNode => h('div');
        }
      })
    );

  it('оставляет прежние настройки других таблиц и не перехватывает их колесо', (): void => {
    enabled.value = false;
    render();
    expect(controls.productionQueueDragOptions.value).toEqual({});
    controls.startQueueDrag({ item: row });
    expect(wheel(100).defaultPrevented).toBe(false);
    expect(scrollElement.scrollTop).toBe(300);
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('включает перенос мышью вместо HTML drag, блокирующего колесо', (): void => {
    render();
    expect(controls.productionQueueDragOptions.value).toMatchObject({
      forceFallback: true,
      fallbackOnBody: true,
      scroll: false,
      ghostClass: 'production-queue-drag-placeholder'
    });
  });

  it('отменяет перенос по Esc, удаляет копию и освобождает прокрутку до отпускания мыши', async (): Promise<void> => {
    render();
    const preview = document.createElement('tr');
    preview.className = 'production-queue-drag-preview';
    document.body.append(preview);
    controls.startQueueDrag({ item: row });
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true
    });
    window.dispatchEvent(event);
    await nextTick();

    expect(event.defaultPrevented).toBe(true);
    expect(controls.isPaginationSuspended.value).toBe(true);
    expect(preview.isConnected).toBe(false);
    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(17);
    expect(wheel(100).defaultPrevented).toBe(false);
    expect(
      scrollElement.classList.contains('production-queue-drag-active')
    ).toBe(false);
    runFrame();
    expect(scrollElement.scrollTop).toBe(300);
  });

  it('отменяет захват до первого движения и не передаёт этот Esc обработчику модалки', (): void => {
    render();
    scrollElement.dispatchEvent(
      Object.assign(new Event('choose', { bubbles: true }), {
        item: row,
        oldIndex: 0
      })
    );
    const closeModal = vi.fn();
    document.addEventListener('keydown', closeModal);

    try {
      document.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true
        })
      );
      expect(controls.isPaginationSuspended.value).toBe(true);
      expect(closeModal).not.toHaveBeenCalled();

      // Следующее отдельное нажатие возвращается обычному обработчику окна.
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
      );
      expect(closeModal).toHaveBeenCalledOnce();
    } finally {
      document.removeEventListener('keydown', closeModal);
    }
  });

  it('не отменяет перенос по другой клавише и не перехватывает Esc без захваченной строки', (): void => {
    render();
    const idleEscape = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true
    });
    window.dispatchEvent(idleEscape);
    expect(idleEscape.defaultPrevented).toBe(false);
    controls.startQueueDrag({ item: row });
    const enter = new KeyboardEvent('keydown', {
      key: 'Enter',
      cancelable: true
    });
    window.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(false);
    expect(controls.isPaginationSuspended.value).toBe(true);
    expect(wheel(100).defaultPrevented).toBe(true);
  });

  it('снимает ожидание Esc и подписку на захват после размонтирования', (): void => {
    const wrapper = render();
    scrollElement.dispatchEvent(
      Object.assign(new Event('choose', { bubbles: true }), {
        item: row,
        oldIndex: 0
      })
    );
    wrapper.unmount();
    scrollElement.dispatchEvent(
      Object.assign(new Event('choose', { bubbles: true }), {
        item: row,
        oldIndex: 0
      })
    );
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true
    });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(controls.isPaginationSuspended.value).toBe(false);
  });

  it('блокирует выделение после отмены только до отпускания удерживаемой кнопки', (): void => {
    render();
    controls.startQueueDrag({ item: row });
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    const heldMove = new MouseEvent('mousemove', {
      buttons: 1,
      cancelable: true
    });
    window.dispatchEvent(heldMove);
    expect(heldMove.defaultPrevented).toBe(true);
    expect(
      scrollElement.classList.contains('production-queue-drag-cancelled')
    ).toBe(true);

    window.dispatchEvent(new MouseEvent('mouseup'));
    const nextMove = new MouseEvent('mousemove', {
      buttons: 1,
      cancelable: true
    });
    window.dispatchEvent(nextMove);
    expect(nextMove.defaultPrevented).toBe(false);
    expect(
      scrollElement.classList.contains('production-queue-drag-cancelled')
    ).toBe(false);
  });

  it('оставляет копию строки внутри модального dialog', (): void => {
    const dialog = document.createElement('dialog');
    dialog.append(scrollElement);
    render();
    expect(controls.productionQueueDragOptions.value.fallbackOnBody).toBe(
      false
    );
  });

  it('освобождает прокрутку, когда таблица скрыта или сортировка отключена', async (): Promise<void> => {
    render();
    controls.startQueueDrag({ item: row });
    enabled.value = false;
    await nextTick();
    expect(wheel(100).defaultPrevented).toBe(false);
    expect(
      scrollElement.classList.contains('production-queue-drag-active')
    ).toBe(false);
    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(17);
  });

  it('прокручивает вверх под закреплённой шапкой и продолжает за верхним краем', (): void => {
    render();
    controls.startQueueDrag({ item: row });
    movePointer(185);
    runFrame();
    expect(scrollElement.scrollTop).toBeLessThan(300);

    movePointer(20);
    runFrame(32);
    const previous = scrollElement.scrollTop;
    // Нового pointermove нет: удержание у края продолжает прокрутку.
    runFrame(48);
    expect(scrollElement.scrollTop).toBeLessThan(previous);
  });

  it('прокручивает вниз над итогом и за нижним краем, останавливается в центре и сбоку', (): void => {
    render();
    controls.startQueueDrag({ item: row });
    movePointer(460);
    runFrame();
    expect(scrollElement.scrollTop).toBeGreaterThan(300);

    const previous = scrollElement.scrollTop;
    movePointer(650);
    runFrame(32);
    expect(scrollElement.scrollTop).toBeGreaterThan(previous);

    const stopped = scrollElement.scrollTop;
    movePointer(300);
    runFrame(48);
    movePointer(650, 800);
    runFrame(64);
    expect(scrollElement.scrollTop).toBe(stopped);
  });

  it('поддерживает колесо, трекпад, строки и страницы при захваченной строке', (): void => {
    render();
    controls.startQueueDrag({ item: row });
    expect(wheel(35, 0, 12).defaultPrevented).toBe(true);
    expect(scrollElement.scrollTop).toBe(335);
    expect(scrollElement.scrollLeft).toBe(12);
    wheel(-2, 1);
    expect(scrollElement.scrollTop).toBe(295);
    wheel(1, 2);
    expect(scrollElement.scrollTop).toBe(695);
  });

  it('освобождает колесо и отменяет кадр при отпускании, потере фокуса и размонтировании', (): void => {
    const wrapper = render();
    controls.startQueueDrag({ item: row });
    expect(
      scrollElement.classList.contains('production-queue-drag-active')
    ).toBe(true);
    controls.stopQueueDrag();
    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(17);
    expect(wheel(100).defaultPrevented).toBe(false);

    controls.startQueueDrag({ item: row });
    window.dispatchEvent(new Event('blur'));
    expect(wheel(100).defaultPrevented).toBe(false);

    controls.startQueueDrag({ item: row });
    wrapper.unmount();
    expect(wheel(100).defaultPrevented).toBe(false);
    expect(
      scrollElement.classList.contains('production-queue-drag-active')
    ).toBe(false);
    runFrame();
    expect(scrollElement.scrollTop).toBe(300);
  });
});
