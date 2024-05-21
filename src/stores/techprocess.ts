import Req from '@/js/req';
import { defineStore, createPinia, setActivePinia } from 'pinia';
import { useAuthStore } from './auth';
const pinia = createPinia();
setActivePinia(pinia);
const authStore = useAuthStore();

export const useTechProcess = defineStore('techProcess', {
  actions: {
    async createTechProcess(data) {
      if (!authStore.getAuth) return 0;
      const res = await Req(`api/tech-process/`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchTechProcess(id) {
      const res = await Req(`api/tech-process/${id}`);
      if (!res.ok) return false;
      const result = await res.json();

      return result;
    }
  }
});
