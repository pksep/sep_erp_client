// import { sortState } from '@/js/index';
import { defineStore } from 'pinia';
import Req from '../js/req';

export const useBuyersStore = defineStore('buyers', {
  state: () => ({
    _allBuyers: [],
    onebuyer: {}
  }),
  getters: {
    allBuyers: state => state._allBuyers,
    getSetBuyer: state => state.onebuyer
  },
  actions: {
    async fetchAllBuyers(light = false) {
      const res = await Req(`api/buyer/light/${light}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllBuyers(result);
      return result;
    },

    async fetchAllBuyersArchive() {
      const res = await Req(`api/buyer/archive`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllBuyers(result);
      return result;
    },

    async addOneBuyer(buyer = {}) {
      console.log(buyer, 'BUYER');
      const res = await Req(`api/buyer`, {
        method: 'POST',
        body: buyer
      });
      if (!res) return false;

      this.fetchAllBuyers();
    },

    async fetchBuyerBan(id = '') {
      const res = await Req(`api/buyer/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      this.removeBuyer(id);
    },

    async updateOneBuyer(data = {}) {
      const res = await Req(`api/buyer/update`, {
        method: 'POST',
        body: data
      });
      if (!res.ok) return false;

      this.fetchAllBuyers();
    },

    setAllBuyers(result = '') {
      this._allBuyers = result;
    },

    removeBuyer(id = '') {
      this._allBuyers = this._allBuyers.filter(buyer => buyer.id != id);
    },

    setBuyerState(buyer) {
      this.onebuyer = buyer;
    }
  }
});
