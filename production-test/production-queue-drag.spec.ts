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
    Object.defineProperty(scrollElement, 'scrollHeight', {
      value: 2000,
      configurable: true
    });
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
  const render = (
    preserveDropPosition = true,
    preserveInitialPosition = true,
    allowPageScroll = false
  ): ReturnType<typeof mount> =>
    mount(
      defineComponent({
        setup(): () => VNode {
          controls = useProductionQueueDrag(
            () => scrollElement,
            () => enabled.value,
            preserveDropPosition,
            preserveInitialPosition,
            allowPageScroll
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

  it.each(['table', 'page', 'outside'] as const)(
    'сохраняет нативную прокрутку над %s во время активного переноса',
    (target): void => {
      render(true, true, true);
      controls.startQueueDrag({ item: row });
      const outside = document.createElement('div');
      document.body.append(scrollElement, outside);

      try {
        const event = new WheelEvent('wheel', {
          deltaY: 120,
          deltaX: 35,
          bubbles: true,
          cancelable: true
        });
        (target === 'table'
          ? row
          : target === 'page'
            ? document.body
            : outside
        ).dispatchEvent(event);

        // jsdom не прокручивает: проверяем, что выбор области оставлен браузеру.
        expect(event.defaultPrevented).toBe(false);
        expect(scrollElement.scrollTop).toBe(300);
        expect(scrollElement.scrollLeft).toBe(0);
        expect(controls.isPaginationSuspended.value).toBe(true);
        expect(
          scrollElement.classList.contains('production-queue-drag-active')
        ).toBe(true);
      } finally {
        scrollElement.remove();
        outside.remove();
      }
    }
  );

  it('нативное колесо снимает защиту исходного места, сохраняя блокировку пагинации и отмену', (): void => {
    scrollElement.classList.add('production-queue-drag-compact');
    render(true, true, true);
    controls.startQueueDrag({
      item: row,
      originalEvent: new MouseEvent('mousemove', { clientX: 180, clientY: 307 })
    });
    expect(controls.canMoveQueueDrag()).toBe(false);
    expect(wheel(120).defaultPrevented).toBe(false);
    expect(controls.canMoveQueueDrag()).toBe(true);
    // Браузер изменил прокрутку; дальнейшее удержание не должно подгружать строки.
    scrollElement.scrollTop = 420;
    expect(controls.isPaginationSuspended.value).toBe(true);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(scrollElement.scrollTop).toBe(300);
    expect(
      scrollElement.classList.contains('production-queue-drag-active')
    ).toBe(false);
  });

  it('сохраняет прежнюю доступность переноса в остальных компактных таблицах', (): void => {
    scrollElement.classList.add('production-queue-drag-compact');
    render(true, false);
    controls.startQueueDrag({
      item: row,
      originalEvent: new MouseEvent('mousemove', { clientX: 180, clientY: 307 })
    });
    expect(controls.canMoveQueueDrag()).toBe(true);
  });

  it.each([-10, 10])(
    'сохраняет исходное место после сужения до продолжения движения на %s px',
    (deltaY): void => {
      scrollElement.classList.add('production-queue-drag-compact');
      render();
      controls.startQueueDrag({
        item: row,
        originalEvent: new MouseEvent('mousemove', {
          clientX: 180,
          clientY: 307
        })
      });
      expect(controls.canMoveQueueDrag()).toBe(false);
      // Неподвижный курсор и движение вбок не должны переставлять первую строку.
      movePointer(307, 220);
      movePointer(308, 220);
      expect(controls.canMoveQueueDrag()).toBe(false);
      movePointer(307 + deltaY, 220);
      expect(controls.canMoveQueueDrag()).toBe(true);
      controls.stopQueueDrag();
      expect(controls.canMoveQueueDrag()).toBe(true);
    }
  );

  it('разрешает новое место при прокрутке, сохраняя блокировку для горизонтального колеса и Ctrl', (): void => {
    scrollElement.classList.add('production-queue-drag-compact');
    render();
    controls.startQueueDrag({
      item: row,
      originalEvent: new MouseEvent('mousemove', { clientX: 180, clientY: 307 })
    });
    wheel(0, 0, 30);
    document.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 100, ctrlKey: true })
    );
    expect(controls.canMoveQueueDrag()).toBe(false);
    wheel(40);
    expect(controls.canMoveQueueDrag()).toBe(true);
  });

  it('не запускает автопрокрутку от старой точки захвата у края до продолжения движения', (): void => {
    scrollElement.classList.add('production-queue-drag-compact');
    render();
    controls.startQueueDrag({
      item: row,
      originalEvent: new MouseEvent('mousemove', { clientX: 180, clientY: 460 })
    });
    const scrollTop = scrollElement.scrollTop;
    runFrame();
    expect(controls.canMoveQueueDrag()).toBe(false);
    expect(scrollElement.scrollTop).toBe(scrollTop);
    movePointer(470);
    runFrame();
    expect(controls.canMoveQueueDrag()).toBe(true);
    expect(scrollElement.scrollTop).toBeGreaterThan(scrollTop);
  });

  it.each([0, 0.5, 1])(
    'удерживает точку захвата на доле высоты %s при сужении строки',
    (grabRatioY): void => {
      scrollElement.classList.add('production-queue-drag-compact');
      vi.mocked(row.getBoundingClientRect).mockImplementation(
        (): DOMRect =>
          scrollElement.classList.contains('production-queue-drag-active')
            ? new DOMRect(100, 150, 600, 48)
            : new DOMRect(100, 250, 600, 120)
      );
      const preview = document.createElement('tr');
      preview.className = 'production-queue-drag-preview';
      preview.style.transform = 'matrix(1, 0, 0, 1, 30, 40)';
      vi.spyOn(preview, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(130, 290, 600, 48)
      );
      document.body.append(preview);
      render();

      try {
        controls.startQueueDrag({
          item: row,
          originalEvent: new MouseEvent('mousedown', {
            clientX: 180,
            clientY: 250 + 120 * grabRatioY
          })
        });
        expect(scrollElement.scrollTop).toBe(300 - 100 - 72 * grabRatioY);
        expect(
          preview.style.getPropertyValue(
            '--production-queue-drag-anchor-offset'
          )
        ).toBe(`${-40 + 72 * grabRatioY}px`);
        // Перемещение Sortable остаётся независимым от поправки точки захвата.
        expect(preview.style.transform).toBe('matrix(1, 0, 0, 1, 30, 40)');
        controls.stopQueueDrag();
        expect(
          preview.style.getPropertyValue(
            '--production-queue-drag-anchor-offset'
          )
        ).toBe('');
      } finally {
        preview.remove();
      }
    }
  );

  it('запоминает нижний край при нажатии до движения, запускающего Sortable', (): void => {
    scrollElement.classList.add('production-queue-drag-compact');
    vi.mocked(row.getBoundingClientRect).mockImplementation(
      (): DOMRect =>
        scrollElement.classList.contains('production-queue-drag-active')
          ? new DOMRect(100, 250, 600, 48)
          : new DOMRect(100, 250, 600, 120)
    );
    render();
    scrollElement.dispatchEvent(
      Object.assign(new Event('choose'), {
        item: row,
        oldIndex: 0,
        originalEvent: new MouseEvent('mousedown', { clientY: 370 })
      })
    );
    controls.startQueueDrag({
      item: row,
      originalEvent: new MouseEvent('mousemove', { clientY: 400 })
    });

    expect(scrollElement.scrollTop).toBe(300 - 72);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(scrollElement.scrollTop).toBe(300);
  });

  it('показывает границу поверх копии строки только в видимой части очереди', (): void => {
    row.parentElement.classList.add('executive-table__body');
    row.dataset.queueStartEdge = 'before';
    const bounds = vi.spyOn(row, 'getBoundingClientRect');
    bounds.mockReturnValue(new DOMRect(60, 250, 1200, 48));
    render();
    controls.startQueueDrag({ item: row });
    runFrame();

    const overlay = document.querySelector<HTMLElement>(
      '.production-queue-start-overlay'
    );
    expect(overlay.hidden).toBe(false);
    expect(overlay.style.top).toBe('250px');
    expect(overlay.style.left).toBe('100px');
    expect(overlay.style.width).toBe('600px');

    // Даже до следующего кадра колесо и полоса прокрутки перемещают обе линии вместе.
    bounds.mockReturnValue(new DOMRect(60, 230, 1200, 48));
    wheel(20);
    expect(overlay.style.top).toBe('230px');
    bounds.mockReturnValue(new DOMRect(60, 220, 1200, 48));
    document.body.append(scrollElement);
    try {
      scrollElement.dispatchEvent(new Event('scroll'));
    } finally {
      scrollElement.remove();
    }
    expect(overlay.style.top).toBe('220px');

    // После прокрутки за шапку метка не должна перекрывать заголовки.
    bounds.mockReturnValue(new DOMRect(60, 120, 1200, 48));
    scrollElement.dispatchEvent(new Event('change'));
    runFrame();
    expect(overlay.hidden).toBe(true);
    controls.stopQueueDrag();
    expect(overlay.isConnected).toBe(false);
  });

  it.each(['keydown', 'mousedown', 'contextmenu'] as const)(
    'отменяет перенос через %s, возвращает строку и освобождает прокрутку',
    async (eventType): Promise<void> => {
      render();
      const parent = row.parentElement;
      const nextRow = document.createElement('tr');
      parent.append(nextRow);
      const preview = document.createElement('tr');
      preview.className = 'production-queue-drag-preview';
      document.body.append(preview);
      controls.startQueueDrag({ item: row });
      wheel(200, 0, 100);
      parent.append(row);
      const event =
        eventType === 'keydown'
          ? new KeyboardEvent(eventType, {
              key: 'Escape',
              bubbles: true,
              cancelable: true
            })
          : new MouseEvent(eventType, {
              button: 2,
              buttons: 3,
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
      expect(scrollElement.scrollLeft).toBe(0);
      expect(parent.firstElementChild).toBe(row);
      expect(parent.lastElementChild).toBe(nextRow);
    }
  );

  it.each(['mousedown', 'contextmenu'])(
    'отменяет захват правой кнопкой через %s до первого движения',
    (eventType): void => {
      render();
      scrollElement.dispatchEvent(
        Object.assign(new Event('choose'), { item: row, oldIndex: 0 })
      );
      const event = new MouseEvent(eventType, {
        button: 2,
        buttons: 3,
        bubbles: true,
        cancelable: true
      });
      const downstream = vi.fn();
      document.addEventListener(eventType, downstream);

      try {
        document.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(true);
        expect(downstream).not.toHaveBeenCalled();
        expect(scrollElement.scrollTop).toBe(300);
        expect(controls.isPaginationSuspended.value).toBe(true);
      } finally {
        document.removeEventListener(eventType, downstream);
      }
    }
  );

  it('ждёт отпускания левой кнопки после отмены правой и подавляет позднее меню', (): void => {
    render();
    controls.startQueueDrag({ item: row });
    window.dispatchEvent(
      new MouseEvent('mousedown', { button: 2, buttons: 3 })
    );
    window.dispatchEvent(new MouseEvent('mouseup', { button: 2, buttons: 1 }));
    const contextMenu = new MouseEvent('contextmenu', {
      button: 2,
      cancelable: true
    });
    window.dispatchEvent(contextMenu);
    const heldMove = new MouseEvent('mousemove', {
      buttons: 1,
      cancelable: true
    });
    window.dispatchEvent(heldMove);

    expect(contextMenu.defaultPrevented).toBe(true);
    expect(heldMove.defaultPrevented).toBe(true);
    expect(controls.isPaginationSuspended.value).toBe(true);

    window.dispatchEvent(new MouseEvent('mouseup', { button: 0, buttons: 0 }));
    const normalMenu = new MouseEvent('contextmenu', {
      button: 2,
      cancelable: true
    });
    window.dispatchEvent(normalMenu);
    runFrame();
    runFrame();

    expect(normalMenu.defaultPrevented).toBe(false);
    expect(controls.isPaginationSuspended.value).toBe(false);
  });

  it('сохраняет обычные клики и меню вне переноса и очищает обработчики при уходе', (): void => {
    const wrapper = render();
    const idleMenu = new MouseEvent('contextmenu', { cancelable: true });
    window.dispatchEvent(idleMenu);
    expect(idleMenu.defaultPrevented).toBe(false);

    controls.startQueueDrag({ item: row });
    for (const button of [0, 1]) {
      const event = new MouseEvent('mousedown', { button, cancelable: true });
      window.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(wheel(20).defaultPrevented).toBe(true);
    window.dispatchEvent(
      new MouseEvent('mousedown', { button: 2, buttons: 3 })
    );
    wrapper.unmount();
    const menuAfterUnmount = new MouseEvent('contextmenu', {
      cancelable: true
    });
    window.dispatchEvent(menuAfterUnmount);
    expect(menuAfterUnmount.defaultPrevented).toBe(false);
  });

  it('возвращает высоту соседей до восстановления глубокой прокрутки по Esc', (): void => {
    let top = 800;
    scrollElement.classList.add('production-queue-drag-compact');
    Object.defineProperty(scrollElement, 'scrollTop', {
      configurable: true,
      get: (): number => top,
      set: (value: number): void => {
        // Браузер обрезает scrollTop до высоты временно сжатой таблицы.
        const limit = scrollElement.classList.contains(
          'production-queue-drag-active'
        )
          ? 600
          : 1600;
        top = Math.max(0, Math.min(limit, value));
      }
    });
    vi.mocked(row.getBoundingClientRect).mockImplementation(
      (): DOMRect =>
        new DOMRect(
          100,
          scrollElement.classList.contains('production-queue-drag-active')
            ? 150
            : 250,
          600,
          60
        )
    );
    render();
    controls.startQueueDrag({ item: row });
    expect(scrollElement.scrollTop).toBe(600);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(
      scrollElement.classList.contains('production-queue-drag-active')
    ).toBe(false);
    expect(scrollElement.scrollTop).toBe(800);
  });

  it.each([900, -150])(
    'удерживает место вставки при изменении высоты строк на %s пикселей',
    async (heightChange): Promise<void> => {
      render();
      controls.startQueueDrag({ item: row });
      // Колесо доводит таблицу до места вставки, отличного от места захвата.
      wheel(200);
      scrollElement.dispatchEvent(new Event('unchoose'));
      // Отложенные Vue-события end/unchoose не должны терять сохранённую привязку.
      controls.stopQueueDrag();
      controls.stopQueueDrag();

      // Vue обновляет порядок, а обычная высота строк сдвигает место вставки.
      let rowTop = 250 + heightChange;
      vi.mocked(row.getBoundingClientRect).mockImplementation(
        (): DOMRect =>
          new DOMRect(100, rowTop - (scrollElement.scrollTop - 500), 600, 60)
      );
      // Временное изъятие строки из DOM может сбросить прокрутку в начало.
      scrollElement.scrollTop = 0;
      await nextTick();
      runFrame();

      expect(scrollElement.scrollTop).toBe(500 + heightChange);
      expect(row.getBoundingClientRect().top).toBe(250);
      expect(controls.isPaginationSuspended.value).toBe(true);
      // Восстановление однократное и не мешает дальнейшей ручной прокрутке.
      rowTop += 100;
      expect(wheel(20).defaultPrevented).toBe(false);
    }
  );

  it('после drop сохраняет горизонтальную прокрутку и пропускает удалённую строку', (): void => {
    render();
    controls.startQueueDrag({ item: row });
    wheel(100, 0, 120);
    scrollElement.dispatchEvent(new Event('unchoose'));
    scrollElement.scrollLeft = 0;
    runFrame();
    expect(scrollElement.scrollLeft).toBe(120);

    controls.startQueueDrag({ item: row });
    scrollElement.dispatchEvent(new Event('unchoose'));
    row.remove();
    scrollElement.scrollTop = 50;
    runFrame();
    expect(scrollElement.scrollTop).toBe(50);
  });

  it('сохраняет прежнее завершение переноса в остальных таблицах', (): void => {
    render(false);
    controls.startQueueDrag({ item: row });
    scrollElement.dispatchEvent(new Event('unchoose'));
    controls.stopQueueDrag();
    vi.mocked(row.getBoundingClientRect).mockReturnValue(
      new DOMRect(100, 1000, 600, 60)
    );
    runFrame();
    expect(scrollElement.scrollTop).toBe(300);
  });

  it('отменяет восстановление места вставки при размонтировании', (): void => {
    const wrapper = render();
    controls.startQueueDrag({ item: row });
    scrollElement.dispatchEvent(new Event('unchoose'));
    vi.mocked(window.cancelAnimationFrame).mockClear();
    wrapper.unmount();

    // Удаляем оба отложенных кадра: восстановление позиции и возврат пагинации.
    expect(window.cancelAnimationFrame).toHaveBeenCalledTimes(2);
  });

  it('не применяет место вставки при нативном unchoose во время отмены по Esc', (): void => {
    render();
    controls.startQueueDrag({ item: row });
    wheel(200);
    // При отмене Sortable завершает перенос, пока строка временно вынута из DOM.
    row.parentElement.addEventListener('mouseup', (): void => {
      scrollElement.dispatchEvent(new Event('unchoose'));
    });
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    vi.mocked(row.getBoundingClientRect).mockReturnValue(
      new DOMRect(100, 1000, 600, 60)
    );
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

  it('не измеряет геометрию и не держит цикл кадров при переносе в центре', (): void => {
    render();
    controls.startQueueDrag({ item: row });
    runFrame();
    const measurements = vi.mocked(scrollElement.getBoundingClientRect).mock
      .calls.length;
    const frames = vi.mocked(window.requestAnimationFrame).mock.calls.length;

    for (let index = 0; index < 60; index++) movePointer(280 + (index % 20));

    expect(scrollElement.getBoundingClientRect).toHaveBeenCalledTimes(
      measurements
    );
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(frames);
    expect(scrollElement.scrollTop).toBe(300);
  });

  it('прокручивает у края по сохранённым границам и засыпает у предела', (): void => {
    render();
    controls.startQueueDrag({ item: row });
    movePointer(650);
    const measurements = vi.mocked(scrollElement.getBoundingClientRect).mock
      .calls.length;

    for (let index = 1; index <= 10; index++) runFrame(index * 16);

    expect(scrollElement.getBoundingClientRect).toHaveBeenCalledTimes(
      measurements
    );
    expect(scrollElement.scrollTop).toBeGreaterThan(300);
    scrollElement.scrollTop = 1600;
    const frames = vi.mocked(window.requestAnimationFrame).mock.calls.length;
    runFrame(176);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(frames);
    // Движение от нижнего предела к верхнему снова запускает тот же захват.
    movePointer(120);
    runFrame(192);
    expect(scrollElement.scrollTop).toBeLessThan(1600);
  });

  it('объединяет изменения viewport и игнорирует внутреннюю прокрутку таблицы', (): void => {
    render();
    controls.startQueueDrag({ item: row });
    runFrame();
    const measurements = vi.mocked(scrollElement.getBoundingClientRect).mock
      .calls.length;
    const frames = vi.mocked(window.requestAnimationFrame).mock.calls.length;
    // Scroll не всплывает, но capture-подписка окна должна распознать контейнер.
    const scrollEvent = new Event('scroll');
    Object.defineProperty(scrollEvent, 'target', { value: scrollElement });
    window.dispatchEvent(scrollEvent);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(frames);

    vi.mocked(scrollElement.getBoundingClientRect).mockReturnValue(
      new DOMRect(100, -30, 600, 400)
    );
    for (let index = 0; index < 10; index++)
      window.dispatchEvent(new Event('resize'));
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(frames + 1);
    expect(scrollElement.getBoundingClientRect).toHaveBeenCalledTimes(
      measurements
    );
    runFrame(32);
    expect(scrollElement.getBoundingClientRect).toHaveBeenCalledTimes(
      measurements + 1
    );

    controls.stopQueueDrag();
    const stoppedMeasurements = vi.mocked(scrollElement.getBoundingClientRect)
      .mock.calls.length;
    window.dispatchEvent(new Event('resize'));
    runFrame(48);
    expect(scrollElement.getBoundingClientRect).toHaveBeenCalledTimes(
      stoppedMeasurements
    );
  });

  it('выносит fixed-копию из ScrollWrapper, сохраняя её внутри dialog', (): void => {
    const dialog = document.createElement('dialog');
    const preview = row.cloneNode(true);
    if (!(preview instanceof HTMLElement)) throw new Error('Нет копии строки');
    preview.className = 'production-queue-drag-preview';
    preview.style.position = 'fixed';
    dialog.append(scrollElement);
    row.parentElement.append(preview);
    document.body.append(dialog);
    render();

    try {
      controls.startQueueDrag({ item: row });
      expect(preview.parentElement).toBe(dialog);
      expect(scrollElement.contains(preview)).toBe(false);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(preview.isConnected).toBe(false);
    } finally {
      dialog.remove();
    }
  });

  it('сохраняет родителя absolute-копии для системы координат Sortable на iOS', (): void => {
    const dialog = document.createElement('dialog');
    const preview = document.createElement('tr');
    preview.className = 'production-queue-drag-preview';
    preview.style.position = 'absolute';
    dialog.append(scrollElement);
    row.parentElement.append(preview);
    document.body.append(dialog);
    render();

    try {
      controls.startQueueDrag({ item: row });
      expect(preview.parentElement).toBe(row.parentElement);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(preview.isConnected).toBe(false);
    } finally {
      dialog.remove();
    }
  });

  it('обновляет геометрию после изменения размеров и отключает наблюдатель после переноса', (): void => {
    let resized: ResizeObserverCallback;
    const disconnected = vi.fn();
    const observer: ResizeObserver = {
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: disconnected
    };
    vi.spyOn(globalThis, 'ResizeObserver').mockImplementation(
      /** Сохраняет уведомление браузера без зависимости от layout jsdom. */
      function createObserver(
        callback: ResizeObserverCallback
      ): ResizeObserver {
        resized = callback;

        return observer;
      }
    );
    render();
    controls.startQueueDrag({ item: row });
    runFrame();
    const measurements = vi.mocked(scrollElement.getBoundingClientRect).mock
      .calls.length;
    const frames = vi.mocked(window.requestAnimationFrame).mock.calls.length;
    resized([], observer);
    resized([], observer);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(frames + 1);
    runFrame(32);
    expect(scrollElement.getBoundingClientRect).toHaveBeenCalledTimes(
      measurements + 1
    );
    controls.stopQueueDrag();
    expect(disconnected).toHaveBeenCalledOnce();
    const stoppedFrames = vi.mocked(window.requestAnimationFrame).mock.calls
      .length;
    resized([], observer);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(stoppedFrames);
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
