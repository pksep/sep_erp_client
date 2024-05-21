import { Reqi } from '@/js/req';
import { defineStore } from 'pinia';

interface Idata {
  workingType: string;
  typeOperationId: number;
  employeId: number;
  searchStr: string;
  byParents: {
    productIds: number[];
    cbedIds: number[];
    detalIds: number[];
  };
}

export const useProductionTaskStore = defineStore('production_task', {
  state: () => ({
    _onlineBoardItems: []
  }),
  getters: {
    getOnlineBoardItems: state => state._onlineBoardItems
  },
  actions: {
    async fetchOnlineBoardItems(data: Idata) {
      const result = await Reqi(`api/online-board/get-list`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return false;

      this.refreshOnlineBoardItems(result);
      return result;
    },
    refreshOnlineBoardItems(result) {
      this._onlineBoardItems = result || [];
    }
  }
});
