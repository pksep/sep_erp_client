import { Reqi } from '@/utils/req';
import {
  IResponseRowsPagination,
  ModelExpenditure,
  ModelExpenditureConsumption
} from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

export const useExpenditureStore = defineStore('expenditure', {
  state: () => ({
    _expenditures: [],
    _expendituresCount: 0
  }),
  getters: {
    getExpenditures: state => state._expenditures,
    getExpendituresCount: state => state._expendituresCount
  },
  actions: {
    async fetchGetExpenditures(data: {
      page: number;
    }): Promise<IResponseRowsPagination<ModelExpenditureConsumption | null>> {
      const res: IResponseRowsPagination<ModelExpenditureConsumption | null> =
        await Reqi(`api/expenditure`, {
          method: 'post',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });

      if (!res) return null;
      this.pushExpenditures(res);

      return res;
    },
    pushExpenditures(result: IResponseRowsPagination<ModelExpenditure>) {
      if (this._expenditures.length) {
        this._expenditures = result;
      } else {
        this._expenditures.push(...result.rows);
      }

      this._expendituresCount = result.count;
    },
    clearExpenditures() {
      this._expenditures = [];
    }
  }
});
