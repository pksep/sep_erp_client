import useMovementObjectApi from '@/api/movement-object';
import type {
  IMovementObject,
  IMovementObjectHistory
} from '@/api/interface/movement-object.interface';
import { defineStore } from 'pinia';
import type {
  GetOneObjectHistorySchemaType,
  IResponseRowsPagination
} from '@pksep/zod-shared';

const movementObjectApi = useMovementObjectApi();

export const useMovementObjectStore = defineStore('movement_object', {
  state: () => ({
    _movementObjectHistory: [] as IMovementObjectHistory[],
    _movementObjectHistoryCount: 0
  }),
  getters: {
    movementObjectsHistory: state => state._movementObjectHistory,
    movementObjectsHistoryCount: state => state._movementObjectHistoryCount
  },
  actions: {
    /** Загружает историю и сохраняет страницу в прежнем порядке. */
    async fetchOneObjectHistory(
      data: GetOneObjectHistorySchemaType
    ): Promise<IResponseRowsPagination<IMovementObjectHistory>> {
      // Ответ сервера уже содержит итоговое количество и начальные остатки.
      const res = await movementObjectApi.fetchOneObjectHistory(data);

      if (data.page === 0) {
        this.setMovementObjectHistory(res);
      } else {
        this.addMovementObjectHistory(res);
      }

      return res;
    },

    /** Возвращает отдельное перемещение без изменения состояния истории. */
    async getOneMovementObject(object_id: number): Promise<IMovementObject> {
      // Маршрут чтения по идентификатору не сохраняет запись в store.
      return movementObjectApi.getOneMovementObject(object_id);
    },

    /** Заменяет историю первой страницей ответа сервера. */
    setMovementObjectHistory(
      history: IResponseRowsPagination<IMovementObjectHistory>
    ): void {
      // Сохраняем строки и общий счётчик одним обновлением состояния.
      this._movementObjectHistory = history.rows;
      this._movementObjectHistoryCount = history.count;
    },

    /** Добавляет страницу и обнуляет счётчик при пустом ответе. */
    addMovementObjectHistory(
      history: IResponseRowsPagination<IMovementObjectHistory>
    ): void {
      // Порядок строк и прежнее правило для пустой страницы остаются прежними.
      this._movementObjectHistory = this._movementObjectHistory.concat(
        history.rows
      );
      this._movementObjectHistoryCount = history.rows.length
        ? history.count
        : 0;
    },

    /** Очищает строки истории без изменения счётчика. */
    clearMovementObjectHistory(): void {
      // Значение счётчика по-прежнему обновится при следующей загрузке.
      this._movementObjectHistory = [];
    }
  }
});
