import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { GetOneObjectHistorySchemaType } from '@sep-erp-server/zod-shared';

export const useMovementObjectStore = defineStore('movement_object', {
  state: () => ({
    _movementObjectHistory: []
  }),
  getters: {
    movementObjectsHistory: state => state._movementObjectHistory
  },
  actions: {
    async fetchOneObjectHistory(data: GetOneObjectHistorySchemaType) {
      const res = await Reqi(`api/movement-object`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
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
      this._movementObjectHistory = history.rows;
      this._movementObjectHistoryCount = history.count;
    },
    clearMovementObjectHistory() {
      this._movementObjectHistory = [];
    }
  }
});
