import { reactive, ref } from 'vue';
import useMovementObjectApi from '@/api/movement-object';
import type { IMovementObjectHistory } from '@/api/interface/movement-object.interface';
import type {
  GetOneObjectHistorySchemaType,
  IResponseRowsPagination
} from '@pksep/zod-shared';
import type { IMovementObjectHistoryState } from '../interfaces/history';

/** Хранит страницы истории только в пределах текущего экрана. */
export function useMovementObjectHistory(): IMovementObjectHistoryState {
  const api = useMovementObjectApi();
  const movementObjectsHistory = ref<IMovementObjectHistory[]>([]);
  const movementObjectsHistoryCount = ref(0);

  /** Заменяет первую страницу или добавляет следующую после ответа API. */
  async function fetchOneObjectHistory(
    data: GetOneObjectHistorySchemaType
  ): Promise<IResponseRowsPagination<IMovementObjectHistory>> {
    // Не меняем отображаемые данные, пока запрос не завершится успешно.
    const result = await api.fetchOneObjectHistory(data);

    if (data.page === 0) {
      movementObjectsHistory.value = result.rows;
      movementObjectsHistoryCount.value = result.count;
    } else {
      movementObjectsHistory.value = movementObjectsHistory.value.concat(
        result.rows
      );
      movementObjectsHistoryCount.value = result.rows.length ? result.count : 0;
    }

    return result;
  }

  /** Очищает строки перед загрузкой нового диапазона. */
  function clearMovementObjectHistory(): void {
    // Счётчик, как и раньше, обновляется следующим ответом сервера.
    movementObjectsHistory.value = [];
  }

  return reactive({
    movementObjectsHistory,
    movementObjectsHistoryCount,
    fetchOneObjectHistory,
    clearMovementObjectHistory
  });
}
