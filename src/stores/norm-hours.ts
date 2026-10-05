import useNormHoursApi from '@/api/norm-hours';
import { isAbortError, showMessage } from '@/utils';
import { isHttpError } from '@pksep/reqi';
import { ModelNormHours } from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const normHoursApi = useNormHoursApi();

/** Сохраняет null для HTTP-ошибки и ложного ответа старого Reqi. */
const requestNormHoursOrNull = async <T>(
  request: Promise<T>
): Promise<T | null> => {
  try {
    // Старый Reqi приводил любой ложный разобранный ответ к null.
    const response = await request;

    // Передаём успешный ответ без изменения значения.
    return response ? response : null;
  } catch (error: unknown) {
    // При неуспешном HTTP-ответе старый клиент возвращал null.
    if (isHttpError(error)) return null;

    // Сетевые ошибки показываем так же, как старый клиент запросов.
    if (!isAbortError(error)) {
      showMessage('', 'Произошла ошибка при получении данных', 'e');
    }

    // Отмену запроса и сетевые ошибки передаём вызывающему коду.
    throw error;
  }
};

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
      const res = await requestNormHoursOrNull(
        normHoursApi.fetchUpdateNormHours(_normHours)
      );

      // При отсутствии успешного ответа сохраняем прежний сброс значения.
      if (!res) this.updateNormHours(null);

      // Успешный ответ не меняет сохранённую в store модель.
      return res;
    },
    /** Получает сохранённую модель нормо-часа. */
    async fetchGetNormHourse(): Promise<ModelNormHours | null> {
      // Загружаем текущую модель через существующий серверный маршрут.
      const res = await requestNormHoursOrNull(
        normHoursApi.fetchGetNormHours()
      );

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
