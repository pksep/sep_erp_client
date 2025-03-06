import Req from '@/utils/req';
import { defineStore } from 'pinia';
import { GetOneBuyerDto } from '@/stores/dto/buyer.dto';
import { IGetArchiveEntities, sortState } from '@sep-erp-server/zod-shared';

export const useBuyerStore = defineStore('buyer', {
  state: () => ({
    _buyer: [],
    _buyerCount: 0,
    _buyerFilter: [],
    _onebuyer: null,
    _searchBuyer: [],
    _tmpAttention: [],
    _dateIs: '<'
  }),
  getters: {
    allBuyer: state => state._buyer,
    allBuyerCount: state => state._buyerCount,
    getSetBuyer: state => state._onebuyer
  },
  actions: {
    async fetchAllBuyers(light = false) {
      const res = await Req(`api/buyer/light/${light}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllBuyer(result);
      return result;
    },

    async checkNameUniq(name: string) {
      const res = await Req(`api/buyer/name/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: name.trim() })
      });
      if (!res.ok) return 0;

      const result = await res.json();
      return result;
    },
    async fetchAllBuyersPaginatoin(data) {
      const res = await Req(`api/buyer/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllBuyerPagination(result);
      return result;
    },
    async fetchAllBuyersArchive(data: IGetArchiveEntities) {
      const res = await Req(`api/buyer/archive`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllBuyer(result);
      return result;
    },
    async addOneBuyer(buyer) {
      const res = await Req(`api/buyer`, {
        method: 'POST',
        body: buyer
      });
      if (!res) return false;

      this.fetchAllBuyers();
      const result = await res.json();
      return result;
    },
    async fetchBuyerBan(id) {
      const res = await Req(`api/buyer/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      this.removeBuyer(id);
    },
    async updateOneBuyer(data) {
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

    async getById(dto: GetOneBuyerDto) {
      const res = await Req(`api/buyer/by_id/${dto.id}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setBuyerState(result);
      return result;
    },
    /**
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns {documents: [], id}
     */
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
    setAllBuyer(result) {
      this._buyer = result;
    },
    setAllBuyerPagination(result) {
      this._buyer = this._buyer.concat(result.rows);
      this._buyerCount = result.rows.length ? result.count : 0;
    },
    clearAllBuyer() {
      this._buyer = [];
    },
    removeBuyer(id) {
      this._buyer = this._buyer.filter(buyer => buyer.id != id);
    },
    setBuyerState(buyer) {
      this._onebuyer = buyer;
    },
    searchBuyerMutations(tm) {
      if (!this._searchBuyer.length) this._searchBuyer = this._buyer;
      this._buyer = this._searchBuyer;
      if (!tm) return;

      this._buyer = this._buyer.filter(
        t =>
          String(t.inn).slice(0, String(tm).length) == String(tm) ||
          t.name.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    filterToAttentionBuyer() {
      if (this._tmpAttention.length == 0) this._tmpAttention = this._buyer;
      else {
        this._buyer = this._tmpAttention;
        return (this._tmpAttention = []);
      }
      this._buyer = this._buyer.filter(detal => detal.attention);
    },
    filterBuyerToDate() {
      this._dateIs = sortState(this._buyer, this._dateIs);
    }
  }
});
