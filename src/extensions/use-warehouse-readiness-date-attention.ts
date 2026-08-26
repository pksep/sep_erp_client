import { onMounted, onUnmounted, ref } from 'vue';

const MINUTE_IN_MILLISECONDS = 60_000;

/** Предоставляет единое правило и реактивное время для подсветки складской даты. */
export const useWarehouseReadinessDateAttention = () => {
  const currentTimestamp = ref(Date.now());
  let currentTimeRefreshTimer: number | null = null;

  /**
   * Проверяет, нужно ли подсветить ячейку плановой готовности склада.
   * @param date Плановая дата готовности склада из строки таблицы.
   */
  const isWarehouseReadinessDateNeedsAttention = (
    date: string | Date | null | undefined,
    isRussianDate: boolean = false
  ): boolean => {
    // Отсутствующая дата требует внимания и всегда подсвечивается.
    if (!date || date === '-') return false;

    let timestamp;
    // Некорректное значение обрабатываем как непроставленную дату.

    if (date && typeof date === 'string' && isRussianDate) {
      const arr = date.split('.');

      timestamp = new Date(+arr[2], +arr[1] - 1, +arr[0]).getTime();
    } else {
      timestamp = new Date(date).getTime();
    }

    if (!Number.isFinite(timestamp)) return true;

    // Равенство тоже считается наступившим сроком: 12:00 подсвечивается уже в 12:00.
    return timestamp <= currentTimestamp.value;
  };

  /** Обновляет текущее время в начале каждой минуты. */
  const scheduleCurrentTimeRefresh = (): void => {
    // Фиксируем актуальное время и запускаем ближайшее обновление на границе минуты.
    currentTimestamp.value = Date.now();
    const millisecondsUntilNextMinute =
      MINUTE_IN_MILLISECONDS -
      (currentTimestamp.value % MINUTE_IN_MILLISECONDS) +
      50;

    currentTimeRefreshTimer = window.setTimeout(
      scheduleCurrentTimeRefresh,
      millisecondsUntilNextMinute
    );
  };

  onMounted(() => {
    scheduleCurrentTimeRefresh();
  });

  onUnmounted(() => {
    // Освобождаем таймер вместе с таблицей, чтобы не оставлять фоновые обновления.
    if (currentTimeRefreshTimer !== null) {
      window.clearTimeout(currentTimeRefreshTimer);
    }
  });

  return {
    isWarehouseReadinessDateNeedsAttention
  };
};
