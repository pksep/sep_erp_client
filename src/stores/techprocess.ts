import Req from '@/utils/req';
import {
  ModelTechProcess,
  UpCreateTechProcessDtoZodType
} from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

export const useTechProcess = defineStore('techProcess', {
  actions: {
    async createTechProcess(
      data: UpCreateTechProcessDtoZodType
    ): Promise<ModelTechProcess> {
      const res = await Req(`api/tech-process/`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async fetchTechProcess(id: number): Promise<ModelTechProcess> {
      const res = await Req(`api/tech-process/${id}`);
      if (!res.ok) return null;
      const result = await res.json();

      return result;
    }
  }
});
