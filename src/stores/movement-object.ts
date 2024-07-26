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
    async fetchOneObjectHistory({ type, object_id }) {
      const res = await Reqi(
        `api/movement-object/get_one/${type}/${object_id}`
      );
      if (res) this.addMovementObjectHistory(res);
      return res;
    },
    addMovementObjectHistory(history) {
      this._movementObjectHistory = history;
    }
  }
});
