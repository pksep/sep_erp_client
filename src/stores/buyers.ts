import { sortState } from '../js/index';
import { defineStore } from 'pinia';
import Req from '../js/req';

export const useBuyersStore = defineStore('buyers', {
  state: () => ({
    _allBuyers: [],
    onebuyer: {},
    _searchBuyer: [],
    _tmp_attention: [],
    _date_is: '<'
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

    async attachFileToBuyer(data) {
      const res = await Req(`api/buyer/files/${data.buyer_id}/${data.file_id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },

    async getById(dto) {
      const res = await Req(`api/buyer/by_id/${dto.id}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setBuyerState(result);
      return result;
    },

    async fetchIncludesBuyer(data) {
      const res = await Req(`api/buyer/getinclude/${data.id}/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = res.json();
      return result;
    },

    setAllBuyers(result = '') {
      this._allBuyers = result;
    },

    removeBuyer(id = '') {
      this._allBuyers = this._allBuyers.filter(buyer => buyer.id != id);
    },

    setBuyerState(buyer) {
      this.onebuyer = buyer;
    },

    searchBuyerMutations(tm) {
      if (!this._searchBuyer.length) this._searchBuyer = this._allBuyers;
      this._allBuyers = this._searchBuyer;
      if (!tm) return;

      this._allBuyers = this._allBuyers.filter(
        t =>
          String(t.inn).slice(0, String(tm).length) == String(tm) ||
          t.name.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },

    filterToAttentionBuyer() {
      if (this._tmp_attention.length == 0)
        this._tmp_attention = this._allBuyers;
      else {
        this._allBuyers = this._tmp_attention;
        return (this._tmp_attention = []);
      }
      this._allBuyers = this._allBuyers.filter(detal => detal.attention);
    },

    filterBuyerToDate() {
      this._date_is = sortState(this._allBuyers, this._date_is);
    }
  }
});
