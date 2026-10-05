import useTechProcessApi from '@/api/tech-process';
import { isAbortError, showMessage } from '@/utils';
import { isHttpError } from '@pksep/reqi';
import {
  ModelTechProcess,
  TechProcessWithOptions,
  UpCreateTechProcessDtoZodType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const techProcessApi = useTechProcessApi();

/** Сохраняет прежний null-результат старого Req при HTTP-ошибке. */
const requestTechProcessOrNull = async <T>(
  request: Promise<T>
): Promise<T | null> => {
  try {
    // Успешный ответ передаём вызывающему действию без преобразования.
    return await request;
  } catch (error: unknown) {
    // Старый Req возвращал null при неуспешном HTTP-ответе.
    if (isHttpError(error)) return null;

    // Сетевые ошибки показываем так же, как прежний клиент запросов.
    if (!isAbortError(error)) {
      showMessage('', 'Произошла ошибка при получении данных', 'e');
    }

    // Отмену и сетевые ошибки передаём вызывающему коду.
    throw error;
  }
};

export const useTechProcess = defineStore('techProcess', {
  actions: {
    /** Создаёт или обновляет технологический процесс по переданному DTO. */
    async createTechProcess(
      data: UpCreateTechProcessDtoZodType
    ): Promise<ModelTechProcess | null> {
      // Используем существующий API-метод и его сериализацию DTO.
      const res = await requestTechProcessOrNull(
        techProcessApi.fetchCreateOrUpdatedTechProcess(data)
      );

      // Возвращаем серверную модель без локальных мутаций store.
      return res;
    },
    /** Возвращает технологический процесс и параметры редактирования по id. */
    async fetchTechProcess(id: number): Promise<TechProcessWithOptions | null> {
      // Повторно используем готовый API-метод получения процесса.
      const res = await requestTechProcessOrNull(
        techProcessApi.fetchGetTechProcess(id)
      );

      // Передаём ответ вызывающему компоненту без преобразования.
      return res;
    }
  }
});
