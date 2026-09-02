import useProductionTask from '@/api/production-task';
import { defineStore } from 'pinia';
import { reactive } from 'vue';

const DISPLAY_NUMBER_BATCH_SIZE = 1000;

export const useProductionTaskDisplayNumberStore = defineStore(
  'production-task-display-number',
  () => {
    const { fetchProductionTaskDisplayNumbers } = useProductionTask();
    const displayNumberById = reactive<Record<number, string>>({});
    const queuedProductionTaskIds = new Set<number>();
    const loadingProductionTaskIds = new Set<number>();
    let isFlushScheduled = false;

    /** Загружает очередную пачку пользовательских номеров ПЗ. */
    const flush = async (): Promise<void> => {
      isFlushScheduled = false;
      const productionTaskIds = Array.from(queuedProductionTaskIds).slice(
        0,
        DISPLAY_NUMBER_BATCH_SIZE
      );

      for (const productionTaskId of productionTaskIds) {
        queuedProductionTaskIds.delete(productionTaskId);
        loadingProductionTaskIds.add(productionTaskId);
      }

      if (!productionTaskIds.length) return;

      try {
        const result = await fetchProductionTaskDisplayNumbers({
          productionTaskIds
        });
        const foundProductionTaskIds = new Set<number>();

        for (const item of result) {
          foundProductionTaskIds.add(item.productionTaskId);
          displayNumberById[item.productionTaskId] = item.displayNumber;
        }

        // Удалённые ПЗ не должны раскрывать пользователю технический id.
        for (const productionTaskId of productionTaskIds) {
          if (!foundProductionTaskIds.has(productionTaskId)) {
            displayNumberById[productionTaskId] = '—';
          }
        }
      } finally {
        for (const productionTaskId of productionTaskIds) {
          loadingProductionTaskIds.delete(productionTaskId);
        }

        if (queuedProductionTaskIds.size) scheduleFlush();
      }
    };

    /** Планирует один batch-запрос для всех id текущего цикла рендера. */
    const scheduleFlush = (): void => {
      if (isFlushScheduled) return;

      isFlushScheduled = true;
      queueMicrotask(() => void flush());
    };

    /**
     * Добавляет отсутствующий номер ПЗ в общую очередь загрузки.
     * @param productionTaskId - Внутренний идентификатор ПЗ.
     */
    const ensureDisplayNumber = (productionTaskId: number): void => {
      if (
        displayNumberById[productionTaskId] ||
        queuedProductionTaskIds.has(productionTaskId) ||
        loadingProductionTaskIds.has(productionTaskId)
      )
        return;

      queuedProductionTaskIds.add(productionTaskId);
      scheduleFlush();
    };

    /** Принудительно обновляет номера ПЗ после изменения состава семьи. */
    const refreshDisplayNumbers = (productionTaskIds: number[]): void => {
      for (const productionTaskId of new Set(productionTaskIds)) {
        delete displayNumberById[productionTaskId];
        queuedProductionTaskIds.add(productionTaskId);
      }

      scheduleFlush();
    };

    return {
      displayNumberById,
      ensureDisplayNumber,
      refreshDisplayNumbers
    };
  }
);
