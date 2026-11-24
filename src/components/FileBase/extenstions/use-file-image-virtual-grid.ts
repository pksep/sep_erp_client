import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import type { CSSProperties } from 'vue';
import type {
  IFileImageVirtualGrid,
  IFileImageVirtualGridOptions,
  IFileImageVirtualRow
} from '../interfaces/file-image-virtual-grid';

const CARD_MIN_WIDTH = 170;
const COLUMN_GAP = 10;
const ROW_GAP = 12;
const ESTIMATED_CARD_HEIGHT = 188;
const OVERSCAN_ROWS = 2;

/** Ограничивает DOM видимыми рядами, сохраняя геометрию штатной сетки. */
export const useFileImageVirtualGrid = (
  options: IFileImageVirtualGridOptions
): IFileImageVirtualGrid => {
  // До первого измерения также создаём ограниченное число карточек.
  const columns = ref(
    Math.max(1, Math.floor(window.innerWidth / (CARD_MIN_WIDTH + COLUMN_GAP)))
  );
  const viewportHeight = ref(window.innerHeight);
  const cardHeight = ref(ESTIMATED_CARD_HEIGHT);
  const scrollTop = ref(0);
  const dragRow = ref<number | null>(null);
  const focusRow = ref<number | null>(null);
  let frame: number | null = null;
  let needsMeasurement = false;

  const rowStride = computed((): number => cardHeight.value + ROW_GAP);
  const rowCount = computed((): number =>
    Math.ceil(options.files.value.length / columns.value)
  );
  const firstRow = computed((): number =>
    Math.min(
      Math.max(
        0,
        Math.floor(scrollTop.value / rowStride.value) - OVERSCAN_ROWS
      ),
      Math.max(
        0,
        rowCount.value -
          Math.ceil(viewportHeight.value / rowStride.value) -
          OVERSCAN_ROWS
      )
    )
  );
  const lastRow = computed((): number =>
    Math.min(
      rowCount.value,
      Math.ceil((scrollTop.value + viewportHeight.value) / rowStride.value) +
        OVERSCAN_ROWS
    )
  );

  const rows = computed((): IFileImageVirtualRow[] => {
    const indices = new Set<number>();

    for (let index = firstRow.value; index < lastRow.value; index++) {
      indices.add(index);
    }

    // Уход за экран не прерывает нативное перетаскивание или работу с меню.
    for (const index of [dragRow.value, focusRow.value]) {
      if (index !== null && index < rowCount.value) indices.add(index);
    }

    return [...indices]
      .sort((left, right) => left - right)
      .map(index => ({
        index,
        files: options.files.value.slice(
          index * columns.value,
          (index + 1) * columns.value
        ),
        style: { transform: `translateY(${index * rowStride.value}px)` }
      }));
  });
  const gridStyle = computed(
    (): CSSProperties => ({
      height: `${Math.max(0, rowCount.value * rowStride.value - ROW_GAP)}px`,
      '--file-image-grid-columns': columns.value
    })
  );

  /** Читает только позицию; размеры проверяются при изменении области сетки. */
  const readScroll = (): void => {
    // Папки и панель инструментов располагаются выше сетки в общем потоке страницы.
    const top = options.gridElement.value?.getBoundingClientRect().top ?? 0;
    scrollTop.value = Math.max(0, -top);
  };

  /** Согласует число колонок и шаг рядов с реальными размерами компонентов. */
  const measure = (): void => {
    const grid = options.gridElement.value;

    if (!grid) return;

    if (grid.clientWidth > 0) {
      columns.value = Math.max(
        1,
        Math.floor(
          (grid.clientWidth + COLUMN_GAP) / (CARD_MIN_WIDTH + COLUMN_GAP)
        )
      );
    }

    viewportHeight.value = window.innerHeight;

    // Название всегда занимает две строки; измерение учитывает текущую тему и масштаб.
    const card = grid.querySelector<HTMLElement>('.file-image-card');
    const height = card?.getBoundingClientRect().height ?? 0;

    if (height > 0) cardHeight.value = height;

    readScroll();
  };

  /** Объединяет события браузера в одно обновление на кадр. */
  const scheduleUpdate = (measureSize = false): void => {
    needsMeasurement ||= measureSize;
    if (frame !== null) return;

    frame = requestAnimationFrame(() => {
      frame = null;

      if (needsMeasurement) measure();
      else readScroll();

      needsMeasurement = false;
    });
  };

  /** Пересчитывает геометрию после изменения ширины, высоты или состава сетки. */
  const scheduleMeasurement = (): void => scheduleUpdate(true);

  /** Обновляет видимые ряды без обхода всех файлов при каждом scroll. */
  const handleScroll = (): void => scheduleUpdate();

  /** Сохраняет исходный DOM-узел до завершения нативного переноса. */
  const holdDragRow = (index: number): void => {
    dragRow.value = index;
  };

  /** Возвращает обычное окно отрисовки после завершения переноса. */
  const releaseDragRow = (): void => {
    dragRow.value = null;
  };

  /** Не удаляет ряд, пока пользователь взаимодействует с его элементами. */
  const holdFocusRow = (index: number): void => {
    focusRow.value = index;
  };

  /** Убирает удержание после ухода фокуса, учитывая меню в teleport. */
  const releaseFocusRow = async (): Promise<void> => {
    await nextTick();

    const active = document.activeElement;
    const isInGrid = active && options.gridElement.value?.contains(active);
    const isInMenu = active?.closest('.file-image-card__menu');

    if (!isInGrid && !isInMenu) focusRow.value = null;
  };

  const observer = new ResizeObserver(scheduleMeasurement);

  watch(
    options.gridElement,
    (grid): void => {
      observer.disconnect();
      dragRow.value = null;
      focusRow.value = null;

      if (grid) {
        observer.observe(grid);
        // Изменение блока папок сдвигает сетку, даже когда её собственный размер прежний.
        observer.observe(document.body);
      }

      measure();
    },
    { flush: 'post' }
  );

  watch(
    [options.files, () => options.files.value.length],
    (): void => {
      // После удаления или фильтрации браузер может изменить позицию страницы.
      scheduleMeasurement();
    },
    { flush: 'post' }
  );

  onMounted((): void => {
    // Прокрутка страницы меняет видимые карточки, но не запускает пагинацию напрямую.
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', scheduleMeasurement);
  });

  onUnmounted((): void => {
    observer.disconnect();
    window.removeEventListener('scroll', handleScroll);
    window.removeEventListener('resize', scheduleMeasurement);
    if (frame !== null) cancelAnimationFrame(frame);
  });

  return {
    rows,
    gridStyle,
    holdDragRow,
    releaseDragRow,
    holdFocusRow,
    releaseFocusRow
  };
};
