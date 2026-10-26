import useSpecification from '@/api/specification';
import { defineStore } from 'pinia';
import {
  GetAttributesFromIdsDto,
  ModelSpecificationAttributes
} from '@pksep/zod-shared';

const specificationApi = useSpecification();

export const useSpecificationStore = defineStore('specification', {
  actions: {
    /** Возвращает выбранные атрибуты сущностей спецификации по ID. */
    async getAttributesFromIds(
      data: GetAttributesFromIdsDto
    ): Promise<ModelSpecificationAttributes | null> {
      // Повторно используем API-метод для существующего серверного маршрута.
      const res = await specificationApi.fetchGetAttributesFromIds(data);

      // Возвращаем ответ компоненту без локальной мутации.
      return res;
    }
  }
});
