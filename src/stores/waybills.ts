import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';

export const useWaybillsStore = defineStore('providers', {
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
    async fetchGetDeliveriesComing() {
      const res = await Req(`api/waybill/deliveriedcoming`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllDeliveries(result);
      return result;
    },

    async fetchPushWaybillCreate(data) {
      const result = await Reqi(`api/waybill/create`, {
        method: 'POST',
        body: data
      });
      if (!result) return false;

      const waybill = await this.fetchWaybillById(result.id);
      this._waybills.unshift(waybill);
      return waybill;
    },

    async fetchWaybill(data) {
      const res = await Req(`api/waybill/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'POST',
        body: JSON.stringify({
          page: data.currentPage,
          start: data.start,
          end: data.end,
          searchString: data.searchString
        })
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllWaybill(result);
      return result;
    },
    async fetchWaybillById(waybill_id: number) {
      const result = await Reqi(`api/waybill/${waybill_id}`);
      return result;
    },
    async getWaybillByStockOrder({ stock_order_id, stock_type }) {
      const res = await Reqi(
        `api/waybill/getByStockOrder/${stock_order_id}/${stock_type}`
      );
      return res;
    },
    setAllWaybill(result) {
      this._waybills = this._waybills.concat(result.rows);
      this._waybillsCount = result.rows.length
        ? result.count
        : this._waybills.length;
    },
    clearWaybill() {
      this._waybills = [];
    },

    removeWaybillById(id) {
      this._waybills = this._waybills.filter(el => el.id != id);
      this._middlewareDateWaybill = this._middlewareDateWaybill.filter(
        el => el.id != id
      );
    }
  }
});
