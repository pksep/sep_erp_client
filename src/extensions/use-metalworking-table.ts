import { ref } from 'vue';
import useMetalloworking from '@/api/metalloworking';
import {
  sortProductionItems,
  type ModelMetaloworkingComing
} from '@pksep/zod-shared';
import { useTableRows } from './use-table-rows';
import type { TMetalworkingPlanRow } from '@/api/interface/metalworking-table.interface';
import type {
  IComingMetalworkingTable,
  IMetalworkingTable
} from './interface/metalworking-table';

/** Изолирует строки плана или поступлений металлообработки. */
export function useMetalworkingTable(): IMetalworkingTable {
  const api = useMetalloworking();
  const getMetaloworkings = ref<TMetalworkingPlanRow[]>([]);
  const getMetaloworkingsCount = ref(0);

  /** Добавляет страницу производственного плана после успешной загрузки. */
  const fetchMetaloworkingPagination: IMetalworkingTable['fetchMetaloworkingPagination'] =
    async (data, signal) => {
      const result = await api.fetchPagination(data, signal);
      if (result) {
        // Сброс перед новой выборкой выполняет существующий обработчик таблицы.
        getMetaloworkings.value = getMetaloworkings.value.concat(result.rows);
        getMetaloworkingsCount.value = result.rows.length ? result.count : 0;
      }

      return result;
    };

  /** Удаляет строку текущего плана только после успешного ответа сервера. */
  const fetchMetalloworkingDelete: IMetalworkingTable['fetchMetalloworkingDelete'] =
    async id => {
      const result = await api.deleteMetalloworking(id);
      if (result) {
        // Сохраняем прежнее правило: счётчик не пересчитывается при удалении.
        getMetaloworkings.value = getMetaloworkings.value.filter(
          item => item.id !== id
        );
      }

      return result;
    };

  /** Сбрасывает данные только текущей таблицы. */
  function clearMetallworking(): void {
    getMetaloworkings.value = [];
    getMetaloworkingsCount.value = 0;
  }

  return {
    getMetaloworkings,
    getMetaloworkingsCount,
    fetchMetaloworkingPagination,
    fetchMetalloworkingDelete,
    clearMetallworking
  };
}

/** Хранит поступления отдельно от производственного плана. */
export function useComingMetalworkingTable(): IComingMetalworkingTable {
  const api = useMetalloworking();
  const {
    rows: getMetaloworkings,
    count: getMetaloworkingsCount,
    clear: clearRows
  } = useTableRows<ModelMetaloworkingComing>();

  let comingRequestRevision = 0;

  /** Сбрасывает текущую выборку и запрещает применение её запоздавших ответов. */
  function clearMetallworking(): void {
    comingRequestRevision++;
    clearRows();
  }

  /** Сохраняет порядок сервера при сортировке по сроку и отклоняет старые страницы. */
  const fetchMetaloworkingComing: IComingMetalworkingTable['fetchMetaloworkingComing'] =
    async data => {
      // Каждая первая страница начинает новую независимую выборку.
      if (data.page === 0) comingRequestRevision++;

      const revision = comingRequestRevision;
      const result = await api.fetchComingPagination(data);
      if (!result || revision !== comingRequestRevision) return null;

      const rows =
        data.page === 0
          ? result.rows
          : getMetaloworkings.value.concat(result.rows);

      // При ручном отключении сортировки возвращаем прежний порядок отгрузок.
      getMetaloworkings.value = data.sort?.length
        ? rows
        : sortProductionItems<ModelMetaloworkingComing>({
            itemToSort: rows,
            shipmentPath: [['shipment']],
            entityPath: [['detal']]
          });
      getMetaloworkingsCount.value = result.rows.length ? result.count : 0;

      return result;
    };

  return {
    getMetaloworkings,
    getMetaloworkingsCount,
    fetchMetaloworkingComing,
    clearMetallworking
  };
}
