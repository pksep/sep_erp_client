import Req from '@/utils/req';
import { defineStore } from 'pinia';

export const useDeliveriesStore = defineStore('deliveries', {
  state: () => ({
    _deliveries: [],
    _deliveriesCount: 0
  }),
  getters: {
    getAllDeliveries: state => state._deliveries,
    getAllDeliveriesCount: state => state._deliveriesCount
  },
  actions: {
    async fetchNewDeliveries(data) {
      const res = await Req(`api/deliveries`, {
        method: 'POST',
        body: data
      });
      if (!res.ok) return false;
      return true;
    },
    async fetchGetDeliveries() {
      const res = await Req(`api/deliveries`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllDeliveries(result);
      return result;
    },

    async fetchGetDeliveriesPagination(data) {
      data.page++;
      const res = await Req(`api/deliveries/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllDeliveriesPagination(result);
      return result;
    },
    async getOneDelivery(id: number) {
      const res = await Req(`api/deliveries/${id}`);
      if (!res.ok) return false;
      const result = res.json();
      return result;
    },
    async updateDeliveries(data) {
      const res = await Req(`api/deliveries/update`, {
        method: 'POST',
        body: data
      });
      if (!res.ok) return false;
      return true;
    },
    async fetchGetDeliveriesComing() {
      const res = await Req(`api/waybill/deliveriedcoming`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllDeliveries(result);
      return result;
    },
    setAllDeliveries(result) {
      this._deliveries = result;
    },
    clearDelivery() {
      this._deliveries = [];
    },
    setAllDeliveriesPagination(result) {
      this._deliveries = this._deliveries.concat(result.rows);
      this._deliveriesCount = result.rows.length ? result.count : 0;
    }
  }
});
