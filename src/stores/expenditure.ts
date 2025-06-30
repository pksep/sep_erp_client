import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';

export const useExpenditureStore = defineStore('expenditure', {
  state: () => ({
    _expenditures: []
  }),
  getters: {
    getExpenditures: state => state._expenditures
  },
  actions: {
    async fetchGetExpenditures(data: { page: number }): Promise<void> {
      const result = await Reqi(`api/expenditure`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!result) return null;
      this.pushExpenditures(result);
    },
    pushExpenditures(result) {
      this._expenditures = result;
    }
  }
});
