import Req from '@/utils/req';
import { defineStore } from 'pinia';

export const useTechProcess = defineStore('techProcess', {
  actions: {
    async createTechProcess(data) {
      const res = await Req(`api/tech-process/`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchTechProcess(id: number) {
      const res = await Req(`api/tech-process/${id}`);
      if (!res.ok) return false;
      const result = await res.json();

      return result;
    }
  }
});
