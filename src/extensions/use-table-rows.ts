import { ref } from 'vue';
import type { Ref } from 'vue';
import type { ITableRows } from './interface/table-rows';

/** Создаёт отдельную реактивную выборку для каждого экземпляра таблицы. */
export function useTableRows<T>(): ITableRows<T> {
  const rows: Ref<T[]> = ref([]);
  const count = ref(0);

  /** Сбрасывает строки и счётчик без воздействия на соседние таблицы. */
  function clear(): void {
    // Данные создаются внутри composable и не разделяются между вызовами.
    rows.value = [];
    count.value = 0;
  }

  return { rows, count, clear };
}
