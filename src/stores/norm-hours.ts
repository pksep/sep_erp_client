import useNormHoursApi from '@/api/norm-hours';
import { ModelNormHours } from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const normHoursApi = useNormHoursApi();

export const useNormHoursStore = defineStore('norm-hours', {
  state: () => ({
    _normHours: null as null | ModelNormHours
  }),
  getters: {
    getNormHours: state => state._normHours
  },
  actions: {
    /** Сохраняет значение нормо-часа и возвращает признак успеха. */
    async fetchUpdateNormHours(
      _normHours: ModelNormHours
    ): Promise<boolean | null> {
      // Отправляем модель через метод API с серверным boolean-контрактом.
      const res = await normHoursApi.fetchUpdateNormHours(_normHours);

      // При отсутствии успешного ответа сохраняем прежний сброс значения.
      if (!res) this.updateNormHours(null);

      // Успешный ответ не меняет сохранённую в store модель.
      return res;
    },
    /** Получает сохранённую модель нормо-часа. */
    async fetchGetNormHourse(): Promise<ModelNormHours | null> {
      // Загружаем текущую модель через существующий серверный маршрут.
      const res = await normHoursApi.fetchGetNormHours();

      // Сохраняем в store как полученную модель, так и отсутствие ответа.
      this.updateNormHours(res);

      // Передаём результат вызывающему компоненту.
      return res;
    },
    /** Записывает полученную модель нормо-часа в store. */
    updateNormHours(newNormHourse: ModelNormHours | null): void {
      // Синхронизируем локальное значение с результатом запроса.
      this._normHours = newNormHourse;
    }
  }
});
