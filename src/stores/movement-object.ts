import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { getDateForRequest } from '@/utils/date/get-date-for-request';

export const useMovementObjectStore = defineStore('movement_object', {
  state: () => ({
    _movementObjectHistory: []
  }),
  getters: {
    movementObjectsHistory: state => state._movementObjectHistory
  },
  actions: {
    async fetchOneObjectHistory({ type, id, range }) {
      const startDate = getDateForRequest(range?.start || '1970-01-01');
      const endDate = getDateForRequest(range?.end || '2100-12-31');
      const res = await Reqi(`api/movement-object/get-one`, {
        query: {
          id,
          type,
          startDate,
          endDate
        }
      });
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
