import useSpecification from '@/api/specification';
import { isAbortError, showMessage } from '@/utils';
import { isHttpError } from '@pksep/reqi';
import { defineStore } from 'pinia';
import {
  GetAttributesFromIdsDto,
  ModelSpecificationAttributes
} from '@pksep/zod-shared';

const specificationApi = useSpecification();

/** Сохраняет прежний null-результат старого Reqi при HTTP-ошибке. */
const requestSpecificationOrNull = async <T>(
  request: Promise<T>
): Promise<T | null> => {
  try {
    // Успешный ответ передаём действию store без преобразования.
    return await request;
  } catch (error: unknown) {
    // Старый Reqi возвращал null при неуспешном HTTP-ответе.
    if (isHttpError(error)) return null;

    // Сетевые ошибки показываем так же, как прежний клиент запросов.
    if (!isAbortError(error)) {
      showMessage('', 'Произошла ошибка при получении данных', 'e');
    }

    // Отмену запроса и сетевые ошибки передаём вызывающему коду.
    throw error;
  }
};

export const useSpecificationStore = defineStore('specification', {
  actions: {
    /** Возвращает выбранные атрибуты сущностей спецификации по ID. */
    async getAttributesFromIds(
      data: GetAttributesFromIdsDto
    ): Promise<ModelSpecificationAttributes | null> {
      // Повторно используем API-метод для существующего серверного маршрута.
      const res = await requestSpecificationOrNull(
        specificationApi.fetchGetAttributesFromIds(data)
      );

      // Возвращаем ответ компоненту без локальной мутации.
      return res;
    }
  }
});
