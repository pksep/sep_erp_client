import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type {
  IProductionQueueDragControls,
  IProductionQueueDragEvent,
  IProductionQueueDragOrigin,
  IProductionQueueDragOptions
} from '../interface/production-queue-drag';
import '../production-queue-drag.css';

const CANCELLED_MOVE_EVENTS = [
  'pointermove',
  'mousemove',
  'touchmove'
] as const;
const CANCELLED_RELEASE_EVENTS = [
  'pointerup',
  'mouseup',
  'pointercancel',
  'touchend',
  'touchcancel',
  'blur'
] as const;

/** Добавляет прокрутку при переносе, сохраняя сортировку и проверки vuedraggable. */
export const useProductionQueueDrag = (
  getScrollElement: () => HTMLElement | null | undefined,
  isEnabled: () => boolean
): IProductionQueueDragControls => {
  const isPaginationSuspended = ref(false);
  let origin: IProductionQueueDragOrigin | null = null;
  let isDragChosen = false;
  let scrollElement: HTMLElement | null = null;
  let previewElement: HTMLElement | null = null;
  let cancelledSelectionElement: HTMLElement | null = null;
  let frameId: number | null = null;
  let paginationResumeFrame: number | null = null;
  let lastFrameTime = 0;
  let pointerX = 0;
  let pointerY = 0;

  const productionQueueDragOptions = computed<IProductionQueueDragOptions>(
    () =>
      isEnabled()
        ? {
            // У tbody с display: contents Sortable ошибочно выбирает горизонтальную ось.
            direction: 'vertical',
            // Браузерный HTML drag блокирует колесо; fallback оставляет события мыши.
            forceFallback: true,
            // Копия внутри dialog должна оставаться в верхнем слое модального окна.
            fallbackOnBody: !getScrollElement()?.closest('dialog'),
            fallbackTolerance: 4,
            scroll: false,
            ghostClass: 'production-queue-drag-placeholder',
            fallbackClass: 'production-queue-drag-preview',
            chosenClass: 'production-queue-drag-chosen'
          }
        : {}
  );

  /** Блокирует подгрузку до завершения жеста, сохраняя обычную работу скроллбара. */
  const suspendPagination = (): void => {
    if (paginationResumeFrame !== null) {
      window.cancelAnimationFrame(paginationResumeFrame);
      paginationResumeFrame = null;
    }

    isPaginationSuspended.value = true;
  };

  /** Пропускает отложенные scroll и MutationObserver после возврата строки. */
  const resumePagination = (): void => {
    if (
      !isPaginationSuspended.value ||
      cancelledSelectionElement ||
      paginationResumeFrame !== null
    )
      return;

    // Событие scroll доставляется позже присваивания scrollTop. Подгрузку
    // возвращаем после его обработки и обновления размеров таблицы.
    paginationResumeFrame = window.requestAnimationFrame((): void => {
      paginationResumeFrame = window.requestAnimationFrame((): void => {
        paginationResumeFrame = null;
        if (!isDragChosen && !scrollElement && !cancelledSelectionElement) {
          isPaginationSuspended.value = false;
        }
      });
    });
  };

  /** Запоминает исходные DOM-узлы, не копируя и не изменяя данные таблицы. */
  const captureOrigin = (
    item: HTMLElement,
    element: HTMLElement,
    oldIndex?: number
  ): IProductionQueueDragOrigin | null => {
    const parent = item.parentElement;

    if (!parent) return null;

    const siblings = Array.from(parent.children).filter(
      child => child.tagName !== 'TEMPLATE'
    );

    return {
      item,
      parent,
      index: oldIndex ?? siblings.indexOf(item),
      scrollElement: element,
      scrollTop: element.scrollTop,
      scrollLeft: element.scrollLeft
    };
  };

  /** Завершает Sortable без изменения списка, сохраняя экземпляры строк Vue. */
  const restoreOrigin = (initial: IProductionQueueDragOrigin): void => {
    const { item, parent, index } = initial;
    const hadParent = Boolean(item.parentNode);

    // У отсоединённой строки нет индекса: Sortable завершает жест без update,
    // add и remove. Компонент Vue при этом не размонтируется.
    item.remove();
    try {
      parent.dispatchEvent(
        new MouseEvent('mouseup', {
          bubbles: true,
          cancelable: true,
          button: 0
        })
      );
    } finally {
      if (hadParent) {
        const siblings = Array.from(parent.children).filter(
          child =>
            child.tagName !== 'TEMPLATE' &&
            !child.classList.contains('production-queue-drag-preview')
        );
        parent.insertBefore(item, siblings[index] ?? null);
      }

      // Возвращаем тот же контейнер, не создавая повторно наблюдатели строк.
      initial.scrollElement.scrollTop = initial.scrollTop;
      initial.scrollElement.scrollLeft = initial.scrollLeft;
    }
  };

  /** Запоминает положение мыши или пальца, в том числе за границами таблицы. */
  const updatePointer = (event: MouseEvent | TouchEvent): void => {
    const point = 'touches' in event ? event.touches[0] : event;

    if (!point) return;

    pointerX = point.clientX;
    pointerY = point.clientY;
  };

  /** Прокручивает только текущую таблицу; поддерживает колесо и трекпад. */
  const handleWheel = (event: WheelEvent): void => {
    if (!scrollElement || event.ctrlKey) return;

    // WheelEvent может передавать расстояние в пикселях, строках или страницах.
    const unit =
      event.deltaMode === 1
        ? 20
        : event.deltaMode === 2
          ? scrollElement.clientHeight
          : 1;

    scrollElement.scrollTop += event.deltaY * unit;
    scrollElement.scrollLeft += event.deltaX * unit;
    event.preventDefault();
  };

  /** Продолжает прокрутку у края даже при неподвижном указателе за таблицей. */
  const scrollFrame = (time: number): void => {
    if (!scrollElement) return;

    const bounds = scrollElement.getBoundingClientRect();
    const head = scrollElement.querySelector('thead')?.getBoundingClientRect();
    const total = scrollElement
      .querySelector('.executive-table__row_result')
      ?.getBoundingClientRect();
    // Шапка и итог перекрывают строки и не должны уменьшать зону срабатывания.
    const top = Math.max(bounds.top, head?.bottom ?? bounds.top, 0);
    const bottom = Math.min(
      bounds.bottom,
      total?.top ?? bounds.bottom,
      window.innerHeight
    );
    const edgeSize = Math.min(64, (bottom - top) / 3);
    const elapsed = lastFrameTime ? Math.min(time - lastFrameTime, 32) : 16;
    lastFrameTime = time;

    // Выход вверх/вниз продолжает перенос; уход в сторону останавливает прокрутку.
    if (
      edgeSize > 0 &&
      pointerX >= bounds.left - 64 &&
      pointerX <= bounds.right + 64
    ) {
      const direction =
        pointerY < top + edgeSize
          ? -Math.min(1, (top + edgeSize - pointerY) / edgeSize)
          : pointerY > bottom - edgeSize
            ? Math.min(1, (pointerY - bottom + edgeSize) / edgeSize)
            : 0;

      // Скорость зависит от близости к краю, а не от частоты кадров монитора.
      scrollElement.scrollTop += direction * elapsed * 0.75;
    }

    frameId = window.requestAnimationFrame(scrollFrame);
  };

  /** Возвращает обычное выделение текста после отпускания отменённого захвата. */
  const clearCancelledSelectionGuard = (): void => {
    cancelledSelectionElement?.classList.remove(
      'production-queue-drag-cancelled'
    );
    cancelledSelectionElement = null;

    for (const eventType of CANCELLED_MOVE_EVENTS) {
      window.removeEventListener(eventType, preventCancelledSelection, true);
    }

    for (const eventType of CANCELLED_RELEASE_EVENTS) {
      window.removeEventListener(eventType, clearCancelledSelectionGuard, true);
    }

    resumePagination();
  };

  /** Блокирует выделение и браузерную автопрокрутку, пока кнопка ещё зажата. */
  const preventCancelledSelection = (event: Event): void => {
    // Потерянный за пределами окна mouseup не должен оставить защиту навсегда.
    if (event instanceof MouseEvent && event.buttons === 0) {
      clearCancelledSelectionGuard();
      return;
    }

    event.preventDefault();
  };

  /** Удаляет обработчики и останавливает прокрутку после отпускания или ухода. */
  const stopQueueDrag = (): void => {
    if (frameId !== null) window.cancelAnimationFrame(frameId);

    document.removeEventListener('pointermove', updatePointer, true);
    document.removeEventListener('mousemove', updatePointer, true);
    document.removeEventListener('touchmove', updatePointer, true);
    document.removeEventListener('wheel', handleWheel, true);
    window.removeEventListener('keydown', handleEscape, true);
    window.removeEventListener('blur', stopQueueDrag);
    scrollElement?.classList.remove('production-queue-drag-active');
    scrollElement = null;
    previewElement = null;
    isDragChosen = false;
    origin = null;
    frameId = null;
    lastFrameTime = 0;
    resumePagination();
  };

  /** Отменяет активный перенос до change и сохраняет открытое модальное окно. */
  const handleEscape = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || (!scrollElement && !isDragChosen)) return;

    // Перехватываем Esc до обработчиков модалки и стандартного закрытия dialog.
    event.preventDefault();
    event.stopImmediatePropagation();
    const initial = origin;
    previewElement?.remove();

    if (initial) restoreOrigin(initial);

    stopQueueDrag();

    // После удаления копии удерживаемая мышь не должна начать выделение текста.
    cancelledSelectionElement = getScrollElement() ?? null;
    cancelledSelectionElement?.classList.add('production-queue-drag-cancelled');
    window.getSelection()?.removeAllRanges();

    for (const eventType of CANCELLED_MOVE_EVENTS) {
      window.addEventListener(eventType, preventCancelledSelection, {
        capture: true,
        passive: false
      });
    }

    for (const eventType of CANCELLED_RELEASE_EVENTS) {
      window.addEventListener(eventType, clearCancelledSelectionGuard, true);
    }
  };

  /** Разрешает отмену сразу после захвата, до появления копии и первого движения. */
  const prepareQueueDrag = (event: Event): void => {
    if (!isEnabled()) return;

    const element = getScrollElement();

    if (!element || !('item' in event) || !(event.item instanceof HTMLElement))
      return;

    clearCancelledSelectionGuard();
    // DOM-событие choose приходит от Sortable только для допустимого захвата.
    const oldIndex =
      'oldIndex' in event && typeof event.oldIndex === 'number'
        ? event.oldIndex
        : undefined;
    origin = captureOrigin(event.item, element, oldIndex);
    suspendPagination();
    isDragChosen = true;
    window.addEventListener('keydown', handleEscape, true);
  };

  /** Запускает оформление и прокрутку только после фактического захвата строки. */
  const startQueueDrag = (event: IProductionQueueDragEvent): void => {
    clearCancelledSelectionGuard();
    const chosenOrigin = origin;
    stopQueueDrag();

    if (!isEnabled()) return;

    scrollElement = getScrollElement() ?? null;

    if (!scrollElement) return;

    origin =
      chosenOrigin?.item === event.item
        ? chosenOrigin
        : captureOrigin(event.item, scrollElement, event.oldIndex);
    suspendPagination();
    const rowBounds = event.item.getBoundingClientRect();
    pointerX = rowBounds.left;
    pointerY = rowBounds.top + rowBounds.height / 2;

    if (event.originalEvent) updatePointer(event.originalEvent);

    // Копия вынесена из таблицы: фиксируем ширины ячеек, чтобы столбцы не сжались.
    const preview = document.querySelector<HTMLElement>(
      '.production-queue-drag-preview'
    );
    previewElement = preview;

    Array.from(event.item.children).forEach((cell, index): void => {
      const previewCell = preview?.children[index];

      if (previewCell instanceof HTMLElement) {
        previewCell.style.width = `${cell.getBoundingClientRect().width}px`;
      }
    });

    scrollElement.classList.add('production-queue-drag-active');
    document.addEventListener('pointermove', updatePointer, true);
    document.addEventListener('mousemove', updatePointer, true);
    document.addEventListener('touchmove', updatePointer, {
      capture: true,
      passive: true
    });
    document.addEventListener('wheel', handleWheel, {
      capture: true,
      passive: false
    });
    window.addEventListener('blur', stopQueueDrag);
    window.addEventListener('keydown', handleEscape, true);
    frameId = window.requestAnimationFrame(scrollFrame);
  };

  // Закрытие модального окна или отключение сортировки тоже завершает прокрутку.
  watch(isEnabled, enabled => {
    if (!enabled) stopQueueDrag();
  });

  // Отслеживаем также нажатую, но ещё не сдвинутую строку; подписку очищает Vue.
  watch(
    getScrollElement,
    (element, _previousElement, onCleanup): void => {
      if (!element) return;

      element.addEventListener('choose', prepareQueueDrag);
      onCleanup((): void => {
        element.removeEventListener('choose', prepareQueueDrag);
      });
    },
    { immediate: true }
  );

  onBeforeUnmount((): void => {
    stopQueueDrag();
    clearCancelledSelectionGuard();
    if (paginationResumeFrame !== null) {
      window.cancelAnimationFrame(paginationResumeFrame);
      paginationResumeFrame = null;
    }
    isPaginationSuspended.value = false;
  });

  return {
    productionQueueDragOptions,
    isPaginationSuspended,
    startQueueDrag,
    stopQueueDrag
  };
};
