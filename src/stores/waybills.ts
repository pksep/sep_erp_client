import Req, { Reqi } from '@/utils/req';
import {
  CreateMetaloworkingDtoZodType,
  IPaginationReturnData,
  ModelWaybill
} from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

export const useWaybillsStore = defineStore('waybills', {
  state: () => ({
    _waybills: [],
    _waybillsCount: 0,
    _waybillsSort: [],
    _middlewareDateWaybill: []
  }),
  getters: {
    getAllWaybills: state => state._waybills,
    getAllWaybillsCount: state => state._waybillsCount
  },
  actions: {
    async fetchPushWaybillCreate(
      data: CreateMetaloworkingDtoZodType
    ): Promise<ModelWaybill> {
      try {
        const result = await Reqi(`api/waybill/create`, {
          method: 'POST',
          body: data
        });
        if (!result) return null;

        const waybill = await this.fetchWaybillById(result.id);
        this._waybills.unshift(waybill);
        return waybill;
      } catch (error) {
        return null;
      }
    },

    async fetchWaybill(data): Promise<IPaginationReturnData<ModelWaybill>> {
      const res = await Req(`api/waybill/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'POST',
        body: JSON.stringify({
          page: data.currentPage + 1,
          start: data.start,
          end: data.end,
          searchString: data.searchString
        })
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.setAllWaybill(result);
      return result;
    },
    async fetchWaybillById(waybillId: number): Promise<ModelWaybill> {
      const result = await Reqi(`api/waybill/${waybillId}`);
      return result;
    },
    async getWaybillByStockOrder({
      stockOrderId,
      stockType
    }): Promise<ModelWaybill[]> {
      const res = await Reqi(
        `api/waybill/getByStockOrder/${stockOrderId}/${stockType}`
      );
      return res;
    },
    setAllWaybill(result): void {
      this._waybills = this._waybills.concat(result.rows);
      this._waybillsCount = result.rows.length
        ? result.count
        : this._waybills.length;
    },
    clearWaybill(): void {
      this._waybills = [];
    },

    removeWaybillById(id: number): void {
      this._waybills = this._waybills.filter(el => el.id != id);
      this._middlewareDateWaybill = this._middlewareDateWaybill.filter(
        el => el.id != id
      );
    }
  }
});
