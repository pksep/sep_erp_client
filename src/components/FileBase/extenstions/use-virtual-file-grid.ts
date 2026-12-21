import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import type { CSSProperties, Ref } from 'vue';
import { observeElementResize } from '@/utils/observers/shared-element-observers';
import type { IFileImageCardFile } from '../interfaces/file-image-card';
import type {
  IVirtualFileGrid,
  IVirtualFileGridItem
} from '../interfaces/virtual-file-grid';

/** Виртуализирует строки относительно окна страницы с запасом в один экран с каждой стороны. */
export const useVirtualFileGrid = (
  files: Readonly<Ref<IFileImageCardFile[]>>,
  gridElement: Readonly<Ref<HTMLElement | null>>,
  columnCount: Readonly<Ref<number>>,
  rowOffset: Readonly<Ref<number>>
): IVirtualFileGrid => {
  // До первого измерения используем высоту существующей заглушки карточки.
  const rowHeight = ref(190);
  const rowGap = ref(10);
  const range = shallowRef({
    start: 0,
    end: Math.ceil((window.innerHeight * 2) / 200)
  });
  const pinnedIds = shallowRef<number[]>([]);
  const viewportRows = shallowRef({ start: 0, end: 0 });
  const visibleRange = computed(() => ({
    start: viewportRows.value.start * columnCount.value,
    end: viewportRows.value.end * columnCount.value
  }));
  let frame: number | null = null;
  let stopGridResize: (() => void) | undefined;
  let stopCardResize: (() => void) | undefined;
  let stopBodyResize: (() => void) | undefined;
  let measuredCard: HTMLElement | null = null;
  let gridTop = 0;
  let needsMeasurement = true;
  let needsPins = true;
  let previousItems = new Map<number | string, IVirtualFileGridItem>();
  const freeSlots: number[] = [];
  let nextSlot = 0;

  const rowCount = computed((): number =>
    Math.ceil((rowOffset.value + files.value.length) / columnCount.value)
  );

  /** При удалении соседнего файла удерживаем тот же документ, а не старый индекс. */
  const pinnedIndices = computed((): number[] =>
    pinnedIds.value.map(id => files.value.findIndex(file => file.id === id))
  );

  /** Сохраняет место всех строк, чтобы удаление карточек из DOM не сдвигало скролл. */
  const gridStyle = computed(
    (): CSSProperties => ({
      height: `${Math.max(0, rowCount.value * (rowHeight.value + rowGap.value) - rowGap.value)}px`
    })
  );

  /** Оставляет только окно строк и отдельные карточки незавершённых действий. */
  const items = computed((): IVirtualFileGridItem[] => {
    const start = Math.min(
      files.value.length,
      Math.max(0, range.value.start * columnCount.value - rowOffset.value)
    );
    const end = Math.min(
      files.value.length,
      Math.max(0, range.value.end * columnCount.value - rowOffset.value)
    );
    const indices: number[] = [];

    for (let index = start; index < end; index++) indices.push(index);

    for (const index of pinnedIndices.value) {
      if (
        index >= 0 &&
        index < files.value.length &&
        (index < start || index >= end)
      )
        indices.push(index);
    }

    // Удерживаем слоты оставшихся файлов, включая карточки с незавершённым действием.
    indices.sort((left, right) => left - right);
    const keys = new Set(
      indices.map(index => files.value[index].id ?? files.value[index].path)
    );

    for (const [key, item] of previousItems) {
      if (!keys.has(key)) freeSlots.push(item.slot);
    }

    const nextItems = new Map<number | string, IVirtualFileGridItem>();
    const result = indices.map((localIndex): IVirtualFileGridItem => {
      const file = files.value[localIndex];
      // Индекс относительно всей выдачи сохраняет колонку и высоту после вытеснения.
      const index = localIndex + rowOffset.value;
      const key = file.id ?? file.path;
      const previous = previousItems.get(key);
      const gridColumn = `${(index % columnCount.value) + 1} / ${(index % columnCount.value) + 2}`;
      const top = `${Math.floor(index / columnCount.value) * (rowHeight.value + rowGap.value)}px`;
      // Неизменные стили и модель не запускают обновления оставшихся карточек.
      const item =
        previous &&
        previous.file === file &&
        previous.index === index &&
        previous.style.gridColumn === gridColumn &&
        previous.style.top === top
          ? previous
          : {
              slot: previous?.slot ?? freeSlots.pop() ?? nextSlot++,
              file,
              index,
              style: { gridColumn, top }
            };

      nextItems.set(key, item);
      return item;
    });

    previousItems = nextItems;
    return result;
  });

  /** Возвращает индекс только карточки этой сетки, включая события её дочерних элементов. */
  const getCardIndex = (element: Element | null): number | null => {
    const card = element?.closest<HTMLElement>('[data-file-virtual-index]');

    if (!card || !gridElement.value?.contains(card)) return null;

    const index = Number(card.dataset.fileVirtualIndex);

    return Number.isSafeInteger(index) && index >= 0 ? index : null;
  };

  /** Ищет владельцев незавершённых действий только после событий фокуса или переноса. */
  const updatePins = (): void => {
    const grid = gridElement.value;

    if (!grid) return;

    needsPins = false;
    // Меню телепортируется за пределы карточки; его открытый trigger сохраняет владельца.
    const pins = new Set<number>();

    for (const element of [
      document.activeElement,
      grid.querySelector('[aria-haspopup="menu"][aria-expanded="true"]'),
      grid.querySelector('.file-image-card_dragging')
    ]) {
      const index = getCardIndex(element);

      const id =
        index !== null ? files.value[index - rowOffset.value]?.id : undefined;

      if (id != null) pins.add(id);
    }

    const nextPins = [...pins];

    if (nextPins.join(',') !== pinnedIds.value.join(','))
      pinnedIds.value = nextPins;
  };

  /** Вычисляет окно из scrollY, не заставляя браузер читать layout при прокрутке. */
  const updateViewport = (): void => {
    if (!gridElement.value) return;

    const screenHeight = window.innerHeight;
    const top = window.scrollY - gridTop;
    const step = rowHeight.value + rowGap.value;
    const visibleStart = Math.max(0, Math.floor(top / step));
    const visibleEnd = Math.max(
      visibleStart,
      Math.ceil((top + screenHeight) / step)
    );

    if (
      viewportRows.value.start !== visibleStart ||
      viewportRows.value.end !== visibleEnd
    )
      viewportRows.value = { start: visibleStart, end: visibleEnd };

    // Постоянное число строк покрывает три экрана с округлением наружу до целой строки.
    const bufferedStart = Math.floor((top - screenHeight) / step);
    const bufferedRows = Math.ceil((screenHeight * 3) / step) + 1;
    const start = Math.max(0, Math.min(rowCount.value, bufferedStart));
    const end = Math.max(
      start,
      Math.min(rowCount.value, bufferedStart + bufferedRows)
    );

    // Обе границы публикуются вместе: промежуточное окно не удаляет слоты раньше времени.
    const rangeChanged = start !== range.value.start || end !== range.value.end;

    // Закрытый при уходе trigger освобождает владельца; без взаимодействий DOM не сканируется.
    if (needsPins || (rangeChanged && pinnedIds.value.length)) updatePins();

    if (rangeChanged) range.value = { start, end };
  };

  /** Объединяет частые scroll/resize/focus-события в одно обновление за кадр. */
  const scheduleViewport = (): void => {
    if (frame !== null) return;

    frame = window.requestAnimationFrame((): void => {
      frame = null;

      if (needsMeasurement) measureGrid();
      else updateViewport();
    });
  };

  /** Изменение разметки обновляет координату сетки в следующем общем кадре. */
  const scheduleMeasurement = (): void => {
    needsMeasurement = true;
    scheduleViewport();
  };

  /** События взаимодействия обновляют закрепление, не добавляя поиск DOM к scroll. */
  const schedulePins = (): void => {
    needsPins = true;
    scheduleViewport();
  };

  /** Читает реальную высоту карточки и gap из действующего дизайна сетки. */
  const measureGrid = (): void => {
    const grid = gridElement.value;

    if (!grid) return;

    const card = grid.querySelector<HTMLElement>('.file-image-card');
    const height = card?.getBoundingClientRect().height;
    const gap = Number.parseFloat(getComputedStyle(grid).rowGap);

    // Координата относительно документа не меняется от самого scroll.
    gridTop = grid.getBoundingClientRect().top + window.scrollY;
    needsMeasurement = false;
    if (height && height > 0) rowHeight.value = height;
    if (Number.isFinite(gap)) rowGap.value = gap;

    updateViewport();
  };

  /** Возвращает прежнюю координату только если браузер сместил окно при росте сетки. */
  const restoreScrollPosition = (scrollTop: number): void => {
    if (!gridElement.value) return;

    // После добавления строк сначала учитываем действующие размеры и положение сетки.
    measureGrid();

    if (window.scrollY !== scrollTop)
      window.scrollTo({ top: scrollTop, behavior: 'instant' });

    // Подготавливаем видимые карточки в том же обновлении, не ожидая scroll-события.
    updateViewport();
  };

  /** Смена skeleton и карточек переподключает измерение самой сетки. */
  watch(
    gridElement,
    (element): void => {
      stopGridResize?.();
      stopGridResize = undefined;

      if (!element) return;

      measureGrid();
      stopGridResize = observeElementResize(element, measureGrid);
    },
    { immediate: true, flush: 'post' }
  );

  /** Один сохранённый DOM-слот измеряет высоту без переподключения observer на каждой строке. */
  watch(
    [gridElement, () => items.value[0]?.index],
    ([element]): void => {
      if (measuredCard && element?.contains(measuredCard)) return;

      stopCardResize?.();
      stopCardResize = undefined;
      const card = element?.querySelector<HTMLElement>('.file-image-card');
      measuredCard = card ?? null;

      if (!card) return;

      // ResizeObserver измерит карточку после layout, без синхронного reflow при scroll.
      stopCardResize = observeElementResize(card, measureGrid);
    },
    { flush: 'post' }
  );

  watch([columnCount, rowOffset, () => files.value.length], measureGrid, {
    flush: 'post'
  });

  /** Учитывает прокрутку всей страницы и перемещение сетки после раскрытия папок. */
  onMounted((): void => {
    window.addEventListener('scroll', scheduleViewport, { passive: true });
    window.addEventListener('resize', scheduleMeasurement);
    document.addEventListener('focusin', schedulePins);
    document.addEventListener('focusout', schedulePins);
    document.addEventListener('dragstart', schedulePins);
    document.addEventListener('dragend', schedulePins);
    // Capture учитывает trigger с click.stop и меню, чей первый пункт недоступен.
    document.addEventListener('click', schedulePins, true);
    stopBodyResize = observeElementResize(document.body, scheduleMeasurement);
  });

  /** Освобождает только свои подписки общего observer и отложенный кадр. */
  onUnmounted((): void => {
    if (frame !== null) window.cancelAnimationFrame(frame);
    window.removeEventListener('scroll', scheduleViewport);
    window.removeEventListener('resize', scheduleMeasurement);
    document.removeEventListener('focusin', schedulePins);
    document.removeEventListener('focusout', schedulePins);
    document.removeEventListener('dragstart', schedulePins);
    document.removeEventListener('dragend', schedulePins);
    document.removeEventListener('click', schedulePins, true);
    stopGridResize?.();
    stopCardResize?.();
    stopBodyResize?.();
  });

  return { items, gridStyle, visibleRange, restoreScrollPosition };
};
