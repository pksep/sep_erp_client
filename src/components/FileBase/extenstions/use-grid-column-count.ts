import { onUnmounted, readonly, ref, watch } from 'vue';
import type { Ref } from 'vue';
import { observeElementResize } from '@/utils/observers/shared-element-observers';

/** Возвращает вместимость строки сетки, включая её пока незаполненные колонки. */
export const useGridColumnCount = (
  gridElement: Readonly<Ref<HTMLElement | null>>
): Readonly<Ref<number>> => {
  const columnCount = ref(1);
  let stopResize: (() => void) | undefined;

  /** Читает рассчитанные браузером колонки без дублирования размеров из CSS. */
  const updateColumnCount = (): void => {
    const element = gridElement.value;

    if (!element) return;

    // auto-fill учитывает всю доступную ширину даже при одной загруженной карточке.
    const columns = getComputedStyle(element).gridTemplateColumns.trim();

    if (columns && columns !== 'none')
      columnCount.value = columns.split(/\s+/).length;
  };

  /** Переподключает наблюдение при смене заглушек на карточки и обратно. */
  watch(
    gridElement,
    (element): void => {
      // Удалённая сетка больше не должна менять количество заглушек.
      stopResize?.();
      stopResize = undefined;

      if (!element) return;

      updateColumnCount();
      stopResize = observeElementResize(element, updateColumnCount);
    },
    { immediate: true, flush: 'post' }
  );

  /** Освобождает подписку общего наблюдателя при закрытии списка. */
  onUnmounted((): void => {
    // Соседние карточки продолжают использовать свой общий ResizeObserver.
    stopResize?.();
  });

  return readonly(columnCount);
};
