import useTechProcessApi from '@/api/tech-process';
import {
  ModelTechProcess,
  TechProcessWithOptions,
  UpCreateTechProcessDtoZodType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const techProcessApi = useTechProcessApi();

export const useTechProcess = defineStore('techProcess', {
  actions: {
    /** Создаёт или обновляет технологический процесс по переданному DTO. */
    async createTechProcess(
      data: UpCreateTechProcessDtoZodType
    ): Promise<ModelTechProcess | null> {
      // Используем существующий API-метод и его сериализацию DTO.
      const res = await techProcessApi.fetchCreateOrUpdatedTechProcess(data);

      // Возвращаем серверную модель без локальных мутаций store.
      return res;
    },
    /** Возвращает технологический процесс и параметры редактирования по id. */
    async fetchTechProcess(id: number): Promise<TechProcessWithOptions | null> {
      // Повторно используем готовый API-метод получения процесса.
      const res = await techProcessApi.fetchGetTechProcess(id);

      // Передаём ответ вызывающему компоненту без преобразования.
      return res;
    }
  }
});
