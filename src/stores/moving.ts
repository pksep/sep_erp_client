import useMovingApi from '@/api/moving';
import type { CreateMovingDtoZodType } from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const movingApi = useMovingApi();

export const useMovingStore = defineStore('moving', {
  state: () => ({
    _moving: []
  }),
  getters: {
    getMoving: state => state._moving
  },
  actions: {
    /** Отправляет перемещение и сохраняет прежний булев результат. */
    async fetchCreateMoving(data: CreateMovingDtoZodType): Promise<boolean> {
      // Пустой успешный ответ сервера, как и раньше, преобразуется в false.
      const res = await movingApi.fetchCreateMoving(data);

      return Boolean(res);
    }
  }
});
