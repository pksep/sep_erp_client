import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';

export const useMovementObjectStore = defineStore('movement_object', {
  state: () => ({
    _movementObjectHistory: []
  }),
  getters: {
    movementObjectsHistory: state => state._movementObjectHistory
  },
  actions: {
    /**
     * @todo удалить. нигде не используется
     * @date 18.05.2024
     */
    async fetchOneObjectHistory({ type, object_id, range }) {
      const startDate = new Date(range?.start || '1970-01-01');
      const endDate = new Date(range?.end || '2100-12-31');

      const localStart = new Date(
        startDate.getTime() - startDate.getTimezoneOffset() * 60000
      );
      const localEnd = new Date(
        endDate.getTime() - endDate.getTimezoneOffset() * 60000
      );
      const res = await Reqi(
        `api/movement-object/get-one/${type}/${object_id}`,
        {
          query: {
            start_date: localStart.toISOString().slice(0, -1),
            end_date: localEnd.toISOString().slice(0, -1)
          }
        }
      );
      if (res) this.addMovementObjectHistory(res);
      return res;
    },

    async getOneMovementObject(object_id: number) {
      const res = await Reqi(`api/movement-object/one/${object_id}`);
      if (!res?.ok) false;
      return res;
    },
    addMovementObjectHistory(history) {
      this._movementObjectHistory = history;
    }
  }
});
