import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type {
  IProductionQueueDragControls,
  IProductionQueueDragEvent,
  IProductionQueueDragOrigin,
  IProductionQueueDragOptions,
  IProductionQueueDragViewport,
  IProductionQueueDropPlacement,
  IProductionQueueDropCandidate
} from '../interface/production-queue-drag';
import '../production-queue-drag.css';
import { getVisibleTablePart } from '../utils/get-visible-table-part';

const CANCELLED_MOVE_EVENTS = [
  'pointermove',
  'mousemove',
  'touchmove'
] as const;
const COMPACTION_MOVE_TOLERANCE = 4;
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
  isEnabled: () => boolean,
  preserveDropPosition = false,
  preserveInitialPosition = false,
  allowPageScroll = false,
  canDropAt?: (sourceKey: string, targetKey: string) => boolean
): IProductionQueueDragControls => {
  const isPaginationSuspended = ref(false);
  let origin: IProductionQueueDragOrigin | null = null;
  let isDragChosen = false;
  let scrollElement: HTMLElement | null = null;
  let previewElement: HTMLElement | null = null;
  let boundaryOverlay: HTMLDivElement | null = null;
  let cancelledSelectionElement: HTMLElement | null = null;
  let frameId: number | null = null;
  let paginationResumeFrame: number | null = null;
  let dropScrollFrame: number | null = null;
  let viewport: IProductionQueueDragViewport | null = null;
  let viewportDirty = false;
  let headElement: HTMLElement | null = null;
  let totalElement: HTMLElement | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let lastFrameTime = 0;
  let pointerX = 0;
  let pointerY = 0;
  let compactionPointerY: number | null = null;
  const nearestDrop = ref<IProductionQueueDropPlacement | null>(null);

  /** Для ближайшей вставки DOM переставляется здесь, модель обновляет штатный drop Sortable. */
  const canUseSortableMove = (): boolean =>
    !canDropAt || !isEnabled() || !scrollElement;

  /** Прижимает место вставки к ближайшей разрешённой границе, включая уход за таблицу. */
  const placeAtNearestDrop = (): void => {
    const item = origin?.item;
    const parent = origin?.parent;
    const sourceKey = item?.dataset.queueRowKey;
    if (
      !canDropAt ||
      !isEnabled() ||
      !item ||
      !parent ||
      item.parentElement !== parent ||
      !sourceKey ||
      !viewport ||
      viewport.bottom <= viewport.top ||
      !canMoveQueueDrag()
    )
      return;

    const sourceBounds = item.getBoundingClientRect();
    const y =
      Math.max(viewport.top, Math.min(viewport.bottom, pointerY)) -
      sourceBounds.height * (origin?.grabRatioY ?? 0.5);
    const children = Array.from(parent.children);
    const sourceIndex = children.indexOf(item);
    const siblings = children.filter(
      child =>
        child !== item &&
        child instanceof HTMLElement &&
        child.dataset.queueRowKey &&
        child.dataset.queueRowKey !== sourceKey &&
        !child.classList.contains('production-queue-drag-preview')
    );
    const home = siblings[origin.index] ?? null;
    const last = siblings.at(-1);
    const homeBounds = (home ?? last)?.getBoundingClientRect();
    const homeElementIndex = children.indexOf(home ?? last);
    const homeY = homeBounds
      ? (home ? homeBounds.top : homeBounds.bottom) -
        (homeElementIndex > sourceIndex ? sourceBounds.height : 0)
      : sourceBounds.top;
    // Исходное место всегда допустимо: рядом с собственной строкой не перепрыгиваем запрещённые работы.
    let bestDistance = Math.abs(y - homeY);
    let best: IProductionQueueDropCandidate | null = null;

    for (const [index, child] of children.entries()) {
      if (
        !(child instanceof HTMLElement) ||
        child === item ||
        child.classList.contains('production-queue-drag-preview')
      )
        continue;
      const key = child.dataset.queueRowKey;
      if (!key || key === sourceKey || !canDropAt(sourceKey, key)) continue;
      const bounds = child.getBoundingClientRect();
      if (bounds.height <= 0) continue;
      // Вычисляем границы без места, занимаемого переносимой строкой: это убирает колебания.
      const top = bounds.top - (index > sourceIndex ? sourceBounds.height : 0);
      for (const placement of ['before', 'after'] as const) {
        const distance = Math.abs(
          y - (placement === 'before' ? top : top + bounds.height)
        );
        if (distance < bestDistance) {
          best = { element: child, key, placement };
          bestDistance = distance;
        }
      }
    }

    const next = best
      ? best.placement === 'before'
        ? best.element
        : best.element.nextSibling
      : home;
    if (next !== item && item.nextSibling !== next)
      parent.insertBefore(item, next);
    nearestDrop.value = best
      ? {
          sourceKey,
          targetKey: best.key,
          placement: best.placement
        }
      : null;
  };

  /** Фиксирует последнюю допустимую границу до вычисления индекса штатным drop Sortable. */
  const completeNearestDrop = (event: Event): void => {
    if (event instanceof MouseEvent && event.button !== 0) return;

    // Быстрое отпускание не должно использовать позицию предыдущего кадра.
    if (event instanceof MouseEvent) updatePointer(event);
    if (viewportDirty) measureViewport();
    placeAtNearestDrop();
  };

  /** Сужение само по себе не разрешает перенос на строку, оказавшуюся под курсором. */
  const canMoveQueueDrag = (): boolean => compactionPointerY === null;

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
    oldIndex?: number,
    originalEvent?: MouseEvent | TouchEvent
  ): IProductionQueueDragOrigin | null => {
    const parent = item.parentElement;

    if (!parent) return null;

    const siblings = Array.from(parent.children).filter(
      child => child.tagName !== 'TEMPLATE'
    );
    const point =
      originalEvent &&
      ('touches' in originalEvent ? originalEvent.touches[0] : originalEvent);
    const bounds = point ? item.getBoundingClientRect() : null;
    // Доля высоты удерживает край под курсором даже после изменения размера строки.
    const grabRatioY =
      point && bounds && bounds.height > 0
        ? Math.max(0, Math.min(1, (point.clientY - bounds.top) / bounds.height))
        : null;

    return {
      item,
      parent,
      index: oldIndex ?? siblings.indexOf(item),
      scrollElement: element,
      scrollTop: element.scrollTop,
      scrollLeft: element.scrollLeft,
      grabRatioY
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

  /** Совмещает сохранённую точку копии с курсором после перемещения Sortable. */
  const alignPreviewWithPointer = (): void => {
    if (
      !previewElement ||
      origin?.grabRatioY == null ||
      !scrollElement?.closest('.production-queue-drag-compact')
    )
      return;

    const bounds = previewElement.getBoundingClientRect();
    const currentOffset = Number.parseFloat(
      previewElement.style.getPropertyValue(
        '--production-queue-drag-anchor-offset'
      ) || '0'
    );
    let top = pointerY - bounds.height * origin.grabRatioY;
    if (canDropAt && viewport && viewport.bottom > viewport.top) {
      const hit = document
        .elementFromPoint?.(pointerX, pointerY)
        ?.closest<HTMLElement>('[data-queue-row-key]');
      const outside =
        pointerX < viewport.left ||
        pointerX > viewport.right ||
        pointerY < viewport.top ||
        pointerY > viewport.bottom;
      const blocked =
        hit?.dataset.queueRowKey &&
        hit !== origin.item &&
        !canDropAt(
          origin.item.dataset.queueRowKey ?? '',
          hit.dataset.queueRowKey
        );
      // За шапкой, итогом и запрещёнными строками копия показывает выбранное допустимое место.
      if (outside || blocked) top = origin.item.getBoundingClientRect().top;
      top = Math.max(
        viewport.top,
        Math.min(viewport.bottom - bounds.height, top)
      );
      const currentX = Number.parseFloat(
        previewElement.style.getPropertyValue(
          '--production-queue-drag-anchor-offset-x'
        ) || '0'
      );
      const left = Math.max(
        viewport.left,
        Math.min(
          Math.max(viewport.left, viewport.right - bounds.width),
          bounds.left
        )
      );
      previewElement.style.setProperty(
        '--production-queue-drag-anchor-offset-x',
        `${currentX + left - bounds.left}px`
      );
    }
    const correction = top - bounds.top;

    // translate не меняет матрицу transform, которую Sortable обновляет на движении.
    previewElement.style.setProperty(
      '--production-queue-drag-anchor-offset',
      `${currentOffset + correction}px`
    );
  };

  /** Запоминает положение мыши или пальца, в том числе за границами таблицы. */
  const updatePointer = (event: MouseEvent | TouchEvent): void => {
    const point = 'touches' in event ? event.touches[0] : event;

    if (!point) return;

    pointerX = point.clientX;
    pointerY = point.clientY;
    // Учитываем только движение после сужения, исключая исходный порог захвата Sortable.
    if (
      compactionPointerY !== null &&
      Math.abs(pointerY - compactionPointerY) >= COMPACTION_MOVE_TOLERANCE
    )
      compactionPointerY = null;

    updateScrollLoop();
    // Кадр выполняется после обработчика Sortable, включая его первый сдвиг копии.
    if (previewElement && origin?.grabRatioY != null) requestScrollFrame();
  };

  /** Сохраняет нативную прокрутку страницы либо направляет колесо в текущую таблицу. */
  const handleWheel = (event: WheelEvent): void => {
    if (!scrollElement || event.ctrlKey) return;

    // Прокрутка во время захвата — явный выбор нового места вставки.
    if (event.deltaY !== 0) compactionPointerY = null;

    if (allowPageScroll) {
      // Fallback-перенос не блокирует колесо: браузер выбирает область под курсором
      // и передаёт прокрутку родителю при достижении границы вложенной таблицы.
      return;
    }

    // WheelEvent может передавать расстояние в пикселях, строках или страницах.
    const unit =
      event.deltaMode === 1
        ? 20
        : event.deltaMode === 2
          ? viewport?.height ?? scrollElement.clientHeight
          : 1;

    scrollElement.scrollTop += event.deltaY * unit;
    scrollElement.scrollLeft += event.deltaX * unit;
    if (previewElement?.style.position === 'absolute') requestScrollFrame();
    paintBoundaryOverlay();
    event.preventDefault();
  };

  /** Читает размеры одним блоком, не заставляя браузер пересчитывать их каждый кадр. */
  const measureViewport = (): void => {
    if (!scrollElement) return;

    const bounds = scrollElement.getBoundingClientRect();
    const head = getVisibleTablePart(
      scrollElement,
      'head'
    )?.getBoundingClientRect();
    const total = getVisibleTablePart(
      scrollElement,
      'result'
    )?.getBoundingClientRect();
    // Шапка и итог перекрывают строки и не должны уменьшать зону срабатывания.
    viewport = {
      left: bounds.left,
      right: bounds.right,
      top: Math.max(bounds.top, head?.bottom ?? bounds.top, 0),
      bottom: Math.min(
        bounds.bottom,
        total?.top ?? bounds.bottom,
        window.innerHeight
      ),
      height: scrollElement.clientHeight,
      maxScrollTop: Math.max(
        0,
        scrollElement.scrollHeight - scrollElement.clientHeight
      )
    };
    viewportDirty = false;
  };

  /** Вычисляет скорость из сохранённых границ, без чтения layout при движении мыши. */
  const getScrollDirection = (): number => {
    // Старое положение курсора у края тоже не должно запускать перенос после сужения.
    if (!viewport || compactionPointerY !== null) return 0;

    const { left, right, top, bottom } = viewport;
    const edgeSize = Math.min(64, (bottom - top) / 3);

    // Выход вверх/вниз продолжает перенос; уход в сторону останавливает прокрутку.
    if (edgeSize <= 0 || pointerX < left - 64 || pointerX > right + 64)
      return 0;

    return pointerY < top + edgeSize
      ? -Math.min(1, (top + edgeSize - pointerY) / edgeSize)
      : pointerY > bottom - edgeSize
        ? Math.min(1, (pointerY - bottom + edgeSize) / edgeSize)
        : 0;
  };

  /** Запрашивает не больше одного кадра, пока таблица действительно требует работы. */
  const requestScrollFrame = (): void => {
    if (scrollElement && frameId === null) {
      frameId = window.requestAnimationFrame(scrollFrame);
    }
  };

  /** В центре таблицы останавливает цикл; у края запускает его снова. */
  const updateScrollLoop = (): void => {
    if (!scrollElement) return;

    if (boundaryOverlay || viewportDirty || getScrollDirection() !== 0) {
      requestScrollFrame();
      return;
    }

    if (frameId !== null) window.cancelAnimationFrame(frameId);
    frameId = null;
    lastFrameTime = 0;
  };

  /** Объединяет изменения размеров в один замер ближайшего кадра. */
  const invalidateViewport = (): void => {
    if (!scrollElement) return;

    viewportDirty = true;
    requestScrollFrame();
  };

  /** Внутренняя прокрутка не сдвигает закреплённую шапку и границы контейнера. */
  const handleViewportScroll = (event: Event): void => {
    if (canDropAt) requestScrollFrame();
    // Нативный скролл может сместить absolute-копию даже без движения указателя.
    if (allowPageScroll && previewElement?.style.position === 'absolute')
      requestScrollFrame();

    if (event.target !== scrollElement) invalidateViewport();
    else paintBoundaryOverlay();
  };

  /** Повторяет видимую часть разделителя над плавающей копией перетаскиваемой строки. */
  const paintBoundaryOverlay = (): void => {
    if (!boundaryOverlay || !viewport || !scrollElement) return;
    const row = scrollElement.querySelector<HTMLTableRowElement>(
      '.executive-table__body > tr[data-queue-start-edge]'
    );
    if (!row) {
      boundaryOverlay.hidden = true;
      return;
    }

    const bounds = row.getBoundingClientRect();
    const y =
      row.dataset.queueStartEdge === 'after' ? bounds.bottom : bounds.top;
    const left = Math.max(bounds.left, viewport.left, 0);
    const right = Math.min(bounds.right, viewport.right, window.innerWidth);
    if (y < viewport.top || y > viewport.bottom || right <= left) {
      boundaryOverlay.hidden = true;
      return;
    }

    // Шапка, итог и горизонтальная прокрутка ограничивают видимую часть таблицы.
    const style = boundaryOverlay.style;
    style.left = `${left}px`;
    style.top = `${y}px`;
    style.width = `${right - left}px`;
    boundaryOverlay.hidden = false;
  };

  /** Продолжает прокрутку у края, не измеряя таблицу на каждом кадре. */
  const scrollFrame = (time: number): void => {
    frameId = null;
    if (!scrollElement) return;

    if (viewportDirty) measureViewport();
    placeAtNearestDrop();
    alignPreviewWithPointer();
    const direction = getScrollDirection();
    if (!viewport || direction === 0) {
      paintBoundaryOverlay();
      lastFrameTime = 0;
      return;
    }

    const elapsed = lastFrameTime ? Math.min(time - lastFrameTime, 32) : 16;
    lastFrameTime = time;
    const current = scrollElement.scrollTop;
    const next = Math.max(
      0,
      Math.min(viewport.maxScrollTop, current + direction * elapsed * 0.75)
    );
    // У предела прокрутки не оставляем бессмысленный бесконечный цикл.
    if (next === current) {
      paintBoundaryOverlay();
      lastFrameTime = 0;
      return;
    }

    scrollElement.scrollTop = next;
    placeAtNearestDrop();
    if (previewElement?.style.position === 'absolute')
      alignPreviewWithPointer();
    paintBoundaryOverlay();
    requestScrollFrame();
  };

  /** Возвращает обычное выделение текста после отпускания отменённого захвата. */
  const clearCancelledSelectionGuard = (event?: Event): void => {
    // Отпускание правой кнопки не завершает удержание левой после отмены.
    if (event instanceof MouseEvent && (event.buttons & 1) !== 0) return;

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

    window.removeEventListener(
      'contextmenu',
      preventCancelledContextMenu,
      true
    );
    resumePagination();
  };

  /** Подавляет меню правой кнопки, пока после отмены ещё удерживается захват. */
  const preventCancelledContextMenu = (event: MouseEvent): void => {
    // contextmenu может прийти после mouseup правой кнопки при зажатой левой.
    event.preventDefault();
    event.stopImmediatePropagation();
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
    document.removeEventListener('mouseup', completeNearestDrop, true);
    document.removeEventListener('pointerup', completeNearestDrop, true);
    document.removeEventListener('touchend', completeNearestDrop, true);
    window.removeEventListener('scroll', handleViewportScroll, true);
    window.removeEventListener('resize', invalidateViewport);
    resizeObserver?.disconnect();
    resizeObserver = null;
    scrollElement?.removeEventListener('change', requestScrollFrame);
    boundaryOverlay?.remove();
    boundaryOverlay = null;
    window.removeEventListener('keydown', handleCancelDrag, true);
    window.removeEventListener('mousedown', handleCancelDrag, true);
    window.removeEventListener('contextmenu', handleCancelDrag, true);
    window.removeEventListener('blur', stopQueueDrag);
    previewElement?.style.removeProperty(
      '--production-queue-drag-anchor-offset'
    );
    previewElement?.style.removeProperty(
      '--production-queue-drag-anchor-offset-x'
    );
    scrollElement?.classList.remove('production-queue-drag-active');
    scrollElement = null;
    previewElement = null;
    isDragChosen = false;
    origin = null;
    compactionPointerY = null;
    frameId = null;
    lastFrameTime = 0;
    viewport = null;
    viewportDirty = false;
    headElement = null;
    totalElement = null;
    resumePagination();
  };

  /** Удерживает строку у места отпускания после возврата обычной высоты таблицы. */
  const finishQueueDrag = (): void => {
    const element = scrollElement;
    const item = origin?.item;
    // unchoose приходит перед end: положение фиксируем только один раз.
    const offset =
      element && item && element.contains(item)
        ? item.getBoundingClientRect().top - element.getBoundingClientRect().top
        : null;
    const scrollLeft = element?.scrollLeft ?? 0;

    stopQueueDrag();

    if (!element || !item || offset === null) return;

    // К этому кадру Sortable и Vue завершат перестановку и снимут сжатие строк.
    dropScrollFrame = window.requestAnimationFrame((): void => {
      dropScrollFrame = null;
      if (getScrollElement() !== element || !element.contains(item)) return;

      // Привязываемся к строке, поскольку прежний scrollTop относится к сжатым строкам.
      element.scrollTop +=
        item.getBoundingClientRect().top -
        element.getBoundingClientRect().top -
        offset;
      element.scrollLeft = scrollLeft;
    });
  };

  /** Новый захват или уход со страницы отменяет отложенное смещение прошлого переноса. */
  const cancelDropScrollRestore = (): void => {
    if (dropScrollFrame === null) return;

    window.cancelAnimationFrame(dropScrollFrame);
    dropScrollFrame = null;
  };

  /** Отменяет активный перенос до change и сохраняет открытое модальное окно. */
  const handleCancelDrag = (event: KeyboardEvent | MouseEvent): void => {
    const isEscape = event instanceof KeyboardEvent && event.key === 'Escape';
    const isRightClick =
      event instanceof MouseEvent &&
      (event.type === 'contextmenu' || event.button === 2);

    if ((!isEscape && !isRightClick) || (!scrollElement && !isDragChosen))
      return;

    // Отменяем до обработчиков модалки, контекстного меню и mouseup Sortable.
    event.preventDefault();
    event.stopImmediatePropagation();
    const initial = origin;
    nearestDrop.value = null;
    previewElement?.remove();

    // До возврата scrollTop восстанавливаем высоту сжатых соседних строк.
    scrollElement?.classList.remove('production-queue-drag-active');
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

    window.addEventListener('contextmenu', preventCancelledContextMenu, true);
  };

  /** Разрешает отмену сразу после захвата, до появления копии и первого движения. */
  const prepareQueueDrag = (event: Event): void => {
    if (!isEnabled()) return;

    const element = getScrollElement();

    if (!element || !('item' in event) || !(event.item instanceof HTMLElement))
      return;

    cancelDropScrollRestore();
    nearestDrop.value = null;
    clearCancelledSelectionGuard();
    // DOM-событие choose приходит от Sortable только для допустимого захвата.
    const oldIndex =
      'oldIndex' in event && typeof event.oldIndex === 'number'
        ? event.oldIndex
        : undefined;
    const originalEvent =
      'originalEvent' in event &&
      (event.originalEvent instanceof MouseEvent ||
        (typeof TouchEvent !== 'undefined' &&
          event.originalEvent instanceof TouchEvent))
        ? event.originalEvent
        : undefined;
    origin = captureOrigin(event.item, element, oldIndex, originalEvent);
    suspendPagination();
    isDragChosen = true;
    window.addEventListener('keydown', handleCancelDrag, true);
    window.addEventListener('mousedown', handleCancelDrag, true);
    window.addEventListener('contextmenu', handleCancelDrag, true);
  };

  /** Запускает оформление и прокрутку только после фактического захвата строки. */
  const startQueueDrag = (event: IProductionQueueDragEvent): void => {
    cancelDropScrollRestore();
    nearestDrop.value = null;
    clearCancelledSelectionGuard();
    const chosenOrigin = origin;
    stopQueueDrag();

    if (!isEnabled()) return;

    scrollElement = getScrollElement() ?? null;

    if (!scrollElement) return;

    origin =
      chosenOrigin?.item === event.item
        ? chosenOrigin
        : captureOrigin(
            event.item,
            scrollElement,
            event.oldIndex,
            event.originalEvent
          );
    suspendPagination();
    const rowBounds = event.item.getBoundingClientRect();
    pointerX = rowBounds.left;
    pointerY = rowBounds.top + rowBounds.height * (origin?.grabRatioY ?? 0.5);

    if (event.originalEvent) updatePointer(event.originalEvent);

    headElement = scrollElement.querySelector('thead');
    totalElement = scrollElement.querySelector('.executive-table__row_result');
    measureViewport();

    // Сначала читаем все ширины: чередование чтения и записи вызывает лишний layout.
    const cellWidths = Array.from(
      event.item.children,
      cell => cell.getBoundingClientRect().width
    );
    const preview = document.querySelector<HTMLElement>(
      '.production-queue-drag-preview'
    );
    previewElement = preview;

    cellWidths.forEach((width, index): void => {
      const previewCell = preview?.children[index];

      if (previewCell instanceof HTMLElement) {
        previewCell.style.width = `${width}px`;
      }
    });

    // Fixed-копия остаётся в top layer dialog, но выходит из наблюдаемого ScrollWrapper.
    // На iOS Sortable использует absolute и свою систему координат — её сохраняем.
    const dialog = scrollElement.closest('dialog');
    if (dialog && preview?.style.position === 'fixed') dialog.append(preview);

    if (scrollElement.querySelector('[data-queue-start-edge]')) {
      boundaryOverlay = document.createElement('div');
      boundaryOverlay.className = 'production-queue-start-overlay';
      boundaryOverlay.hidden = true;
      boundaryOverlay.setAttribute('aria-hidden', 'true');
      (dialog ?? document.body).append(boundaryOverlay);
      scrollElement.addEventListener('change', requestScrollFrame);
    }

    scrollElement.classList.add('production-queue-drag-active');
    if (scrollElement.closest('.production-queue-drag-hide-controls')) {
      // Копия вне таблицы получает тот же режим скрытия действий и иконок.
      preview?.classList.add('production-queue-drag-preview-hide-controls');
    }

    if (scrollElement.closest('.production-queue-drag-compact')) {
      const compactBounds = event.item.getBoundingClientRect();
      const grabRatioY = origin?.grabRatioY ?? 0;
      const anchorOffset =
        (rowBounds.height - compactBounds.height) * grabRatioY;

      // Компенсируем и соседние строки, и уменьшение самой строки до точки захвата.
      scrollElement.scrollTop +=
        compactBounds.top - rowBounds.top - anchorOffset;

      alignPreviewWithPointer();
      // Первый hit-test Sortable ещё видит прежний курсор над уже сжатыми соседями.
      compactionPointerY =
        preserveInitialPosition && origin?.grabRatioY != null ? pointerY : null;
      invalidateViewport();
    }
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
    if (canDropAt) {
      document.addEventListener('mouseup', completeNearestDrop, true);
      document.addEventListener('pointerup', completeNearestDrop, true);
      document.addEventListener('touchend', completeNearestDrop, true);
    }
    window.addEventListener('blur', stopQueueDrag);
    window.addEventListener('keydown', handleCancelDrag, true);
    window.addEventListener('mousedown', handleCancelDrag, true);
    window.addEventListener('contextmenu', handleCancelDrag, true);
    window.addEventListener('scroll', handleViewportScroll, true);
    window.addEventListener('resize', invalidateViewport, { passive: true });
    resizeObserver = new ResizeObserver(invalidateViewport);
    const observed = new Set([
      scrollElement,
      scrollElement.parentElement,
      scrollElement.querySelector('table'),
      headElement,
      totalElement
    ]);
    for (const element of observed) {
      if (element) resizeObserver.observe(element);
    }
    requestScrollFrame();
  };

  // Закрытие модального окна или отключение сортировки тоже завершает прокрутку.
  watch(isEnabled, enabled => {
    if (!enabled) {
      cancelDropScrollRestore();
      stopQueueDrag();
    }
  });

  // Отслеживаем также нажатую, но ещё не сдвинутую строку; подписку очищает Vue.
  watch(
    getScrollElement,
    (element, _previousElement, onCleanup): void => {
      if (!element) return;

      element.addEventListener('choose', prepareQueueDrag);
      // Нативный unchoose приходит до возврата DOM-строки библиотекой vuedraggable.
      if (preserveDropPosition)
        element.addEventListener('unchoose', finishQueueDrag);

      onCleanup((): void => {
        element.removeEventListener('choose', prepareQueueDrag);
        element.removeEventListener('unchoose', finishQueueDrag);
      });
    },
    { immediate: true }
  );

  onBeforeUnmount((): void => {
    cancelDropScrollRestore();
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
    canMoveQueueDrag,
    canUseSortableMove,
    nearestDrop,
    startQueueDrag,
    stopQueueDrag
  };
};
