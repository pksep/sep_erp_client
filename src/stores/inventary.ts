import Req from '../js/req';
import { defineStore } from 'pinia';

export const useInventaryStore = defineStore('inventary', {
  state: () => ({
    _inventaryT: [],
    _inventaryPT: [],
    _inventary: [],
    _nameInventary: {},

    _tmpAttention: [],

    _instansInventaryPT: [],
    _instansInventary: [],

    _searchTypeInv: [],
    _searchPTypeInv: [],
    _searchInventary: []
  }),
  getters: {
    getTInventary: state => state._inventaryT,
    getPTInventary: state => state._inventaryPT,
    getInventary: state => state._inventary,
    getOneInventary: state => state._nameInventary
  },
  actions: {
    async fetchAllInventary() {
      const res = await Req(`api/inventary`);
      if (!res.ok) return false;

      const result = await res.json();
      this.pushAllTInventary(result);
      return result;
    },
    async addNewTInventary(data) {
      const res = await Req(`api/inventary`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      if (!res.ok) return false;

      const result = await res.json();
      this.addNewTInventaryMutation(result);
      return result;
    },
    async removeTInventary(id) {
      const res = await Req(`api/inventary/${id}`, {
        method: 'delete'
      });

      if (!res.ok) return false;

      this.removeTInventaryMutation(id);
    },
    async updateNewTInventary(data) {
      const res = await Req(`api/inventary`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.updateTInventary(result);
      return result;
    },
    async fetchAllPInventary() {
      const res = await Req(`api/inventary/pt/`);
      if (!res.ok) return false;

      const result = await res.json();
      this.pushAllPTInventary(result);
      return result;
    },
    async addNewPTInventary(data) {
      const res = await Req(`api/inventary/pt/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      if (!res.ok) return false;

      const result = await res.json();
      this.addNewPTInventaryMutation(result);
      return result;
    },
    async removePTInventary(id) {
      const res = await Req(`api/inventary/pt/${id}`, {
        method: 'delete'
      });

      if (!res.ok) return false;

      this.removePTInventaryMutation(id);
    },
    /**
     * @todo удалить. нигде не используется
     * @date 18.05.2024
     */
    async fetchUpdatePTInventary(data) {
      const res = await Req(`api/inventary/pt/`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });

      if (!res.ok) return false;

      const result = await res.json();
      this.updatePTInventary(result);
      return result;
    },
    async fetchOneInventary(id) {
      const res = await Req(`api/inventary/name/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.addOneInventaryMytation(result);
      return result;
    },
    async fetchAllNameInventary() {
      const res = await Req(`api/inventary/name/`);
      if (!res.ok) return false;
      const result = await res.json();
      this.addAllInventary(result);
      return result;
    },
    async fetchAllNameInventaryArchive() {
      const res = await Req(`api/inventary/name/archive/`);
      if (!res.ok) return false;
      const result = await res.json();
      this.addAllInventary(result);
      return result;
    },
    async createNewInventary(data) {
      const res = await Req(`api/inventary/name/`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchUpdateInventary(data) {
      const res = await Req(`api/inventary/name/`, {
        method: 'put',
        body: data
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async banInventary(id) {
      const res = await Req(`api/inventary/name/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      this.banInventaryMutation(id);
    },
    async attachFileToInventary(data) {
      const res = await Req(
        `api/inventary/files/${data.inventary_id}/${data.file_id}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    pushAllTInventary(inventary) {
      this._inventaryT = inventary;
    },
    addNewTInventaryMutation(inventary) {
      this._inventaryT.push(inventary);
    },
    updateTInventary(inventary) {
      for (const inx in this._inventaryT) {
        if (this._inventaryT[inx].id == inventary.id)
          this._inventaryT[inx] = inventary;
      }
    },
    removeTInventaryMutation(id) {
      this._inventaryT = this._inventaryT.filter(e => e.id != id);
    },
    pushAllPTInventary(inventary) {
      this._inventaryPT = inventary;
    },
    addNewPTInventaryMutation(inventary) {
      this._inventaryPT.push(inventary);
    },
    updatePTInventary(inventary) {
      for (const inx in this._inventaryPT) {
        if (this._inventaryPT[inx].id == inventary.id)
          this._inventaryPT[inx] = inventary;
      }
    },
    removePTInventaryMutation(id) {
      this._inventaryPT = this._inventaryPT.filter(e => e.id != id);
    },
    filterPTByTInvetary(inventary) {
      if (this._instansInventaryPT.length == 0)
        this._instansInventaryPT = this._inventaryPT;
      this._inventaryPT = inventary.pt_inventary;
    },
    resetFilterTInventary() {
      this._inventaryPT = this._instansInventaryPT;
    },
    resetFilterInventary() {
      this._inventary = this._instansInventary;
    },
    searchTInventary(inst) {
      if (!this._searchTypeInv.length) this._searchTypeInv = this._inventaryT;

      this._inventaryT = this._searchTypeInv;
      if (!inst) return;

      this._inventaryT = this._inventaryT.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchPTInventary(inst) {
      if (!this._searchPTypeInv.length)
        this._searchPTypeInv = this._inventaryPT;

      this._inventaryPT = this._searchPTypeInv;
      if (!inst) return;

      this._inventaryPT = this._inventaryPT.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchInventary(inst) {
      if (!this._searchInventary.length)
        this._searchInventary = this._inventary;

      this._inventary = this._searchInventary;
      if (!inst) return;

      this._inventary = this._inventary.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    addOneInventaryMytation(result) {
      this._nameInventary = result;
    },
    addAllInventary(inventary) {
      this._inventary = inventary;
    },
    filterByTypeInventary(id) {
      this._searchTypeInv = this._inventaryT;
      this._inventaryT = this._inventaryT.filter(inv => inv.id == id);
    },
    filterByPTypeInventary(id) {
      this._searchPTypeInv = this._inventaryPT;
      this._inventaryPT = this._inventaryPT.filter(inv => inv.id == id);
    },
    clearFilterTypeInventary() {
      this._inventaryT = this._searchTypeInv;
    },
    clearFilterPTypeInventary() {
      this._inventaryPT = this._searchPTypeInv;
    },
    banInventaryMutation(id) {
      this._inventary = this._inventary.filter(inv => inv.id != id);
    },
    filterNameInventaryByPT(inventary) {
      if (this._instansInventary.length == 0)
        this._instansInventary = this._inventary;
      this._inventary = inventary.filter(inv => !inv.ban);
    },
    filterToAttentionInventary() {
      if (this._tmpAttention.length == 0) this._tmpAttention = this._inventary;
      else {
        this._inventary = this._tmpAttention;
        return (this._tmpAttention = []);
      }
      this._inventary = this._inventary.filter(detal => detal.attention);
    },
    clearCascheInventary() {
      this._inventary = [];
      this._inventaryT = [];
      this._inventaryPT = [];
    }
  }
});
