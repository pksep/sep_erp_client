import type { IRevisionHistoryRow } from '@/api/interface/sclad.interface';
import useSclad from '@/api/sclad';
import { useTableRows } from './use-table-rows';
import type { ModelRemain } from '@pksep/zod-shared';
import type {
  IRemainsTable,
  IRevisionHistoryTable
} from './interface/warehouse-table';

/** Хранит остатки одной таблицы склада. */
export function useRemainsTable(): IRemainsTable {
  const table = useTableRows<ModelRemain>();
  const api = useSclad();

  /** Заменяет первую страницу и добавляет последующие по прежним правилам. */
  const fetchRemainsPagination: IRemainsTable['fetchRemainsPagination'] =
    async data => {
      const result = await api.fetchRemainsPagination(data);
      if (!result) return null;

      // Сохраняем счётчик первой страницы и завершение пустой пагинации.
      table.rows.value =
        data.page === 0 ? result.rows : table.rows.value.concat(result.rows);
      table.count.value =
        data.page === 0 || result.rows.length ? result.count : 0;

      return result;
    };

  return { ...table, fetchRemainsPagination };
}

/** Хранит историю только текущего контекста ревизии. */
export function useRevisionHistoryTable(): IRevisionHistoryTable {
  const table = useTableRows<IRevisionHistoryRow>();
  const api = useSclad();

  /** Применяет страницу истории только после успешной загрузки. */
  const fetchHistoryRevision: IRevisionHistoryTable['fetchHistoryRevision'] =
    async data => {
      const result = await api.fetchHistoryRevision(data);
      if (!result) return null;

      // Смена объекта не затрагивает историю другого экземпляра компонента.
      table.rows.value =
        data.page === 0 ? result.rows : table.rows.value.concat(result.rows);
      table.count.value =
        data.page === 0 || result.rows.length ? result.count : 0;

      return result;
    };

  return { ...table, fetchHistoryRevision };
}
