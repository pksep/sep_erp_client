import { Reqi } from '@/utils/req';
import { GetOneObjectHistorySchemaType } from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useMovementObjectStore = defineStore('movement_object', {
  state: () => ({
    _movementObjectHistory: [],
    _movementObjectHistoryCount: 0
  }),
  getters: {
    movementObjectsHistory: state => state._movementObjectHistory,
    movementObjectsHistoryCount: state => state._movementObjectHistoryCount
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
      if (res) {
        if (data.page === 0) {
          this.setMovementObjectHistory(res);
        } else {
          this.addMovementObjectHistory(res);
        }
      }
      return res;
    },
    setMovementObjectHistory(history) {
      this._movementObjectHistory = history.rows;
      this._movementObjectHistoryCount = history.count;
    },
    addMovementObjectHistory(history) {
      this._movementObjectHistory = this._movementObjectHistory.concat(
        history.rows
      );
      this._movementObjectHistoryCount = history.rows.length
        ? history.count
        : 0;
    },

    clearMovementObjectHistory() {
      this._movementObjectHistory = [];
    }
  }
});
