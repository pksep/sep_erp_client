import Req from '@/utils/req';
import { defineStore } from 'pinia';

export const useMovingStore = defineStore('moving', {
  state: () => ({
    _moving: []
  }),
  getters: {
    getMoving: state => state._moving
  },
  actions: {
    /**
     * @todo удалить. нигде не используется
     * @date 18.05.2024
     */
    async fetchAllMovings() {
      const res = await Req(`api/moving`);
      if (!res.ok) return false;

      const result = await res.json();
      this.allMoving(result);
      return result;
    },
    async fetchCreateMoving(data) {
      const res = await Req(`api/moving`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...data })
      });

      if (!res.ok) return false;
      return true;
    },
    allMoving(result) {
      this._moving = result;
    }
  }
});
