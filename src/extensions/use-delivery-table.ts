import { ref } from 'vue';
import useDelivery from '@/api/delivery';
import type { IModelDeliveriesExtended } from '@/api/interface/delivery.interface';
import type { IDeliveryTable } from './interface/delivery-table';

/** Хранит накопленные поставки только одной таблицы. */
export function useDeliveryTable(): IDeliveryTable {
  const api = useDelivery();
  const getAllDeliveries = ref<IModelDeliveriesExtended[]>([]);
  const getAllDeliveriesCount = ref(0);

  /** Сохраняет серверную нумерацию страниц и прежний порядок накопления. */
  const fetchGetDeliveriesPagination: IDeliveryTable['fetchGetDeliveriesPagination'] =
    async data => {
      // Таблицы начинают с нуля, сервер поставок принимает первую страницу как 1.
      data.page++;
      const result = await api.fetchGetDeliveriesPagination(data);
      if (!result) return null;

      // Неуспешный запрос не меняет последнюю загруженную выборку.
      getAllDeliveries.value = getAllDeliveries.value.concat(result.rows);
      getAllDeliveriesCount.value = result.rows.length ? result.count : 0;

      return result;
    };

  /** Очищает строки текущего экземпляра, сохраняя прежнее правило счётчика. */
  function clearDelivery(): void {
    // Другие таблицы поставок не затрагиваются.
    getAllDeliveries.value = [];
  }

  return {
    getAllDeliveries,
    getAllDeliveriesCount,
    fetchGetDeliveriesPagination,
    clearDelivery
  };
}
