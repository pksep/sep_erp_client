import Req from '../js/req';
import { defineStore } from 'pinia';

export const useInstrumentStore = defineStore('instrument', {
  state: () => ({
    _TInstrument: [],
    _PTInstrument: [],
    _PPTInstrument: [],
    _nameInstrument: {},
    _tmpAttention: [],
    _instansTInstrument: [],
    _instansPTInstrument: [],
    _linkId: 0,
    _searchTypeInst: [],
    _searchPTypeInst: [],
    _searchNameInst: []
  }),
  getters: {
    allTInstrument: state => state._TInstrument,
    allPTInstrument: state => state._PTInstrument,
    allPPTInstrument: state => state._PPTInstrument,
    getOneNameInstrument: state => state._nameInstrument,
    getLinkIdInstrument: state => state._linkId
  },
  actions: {
    async fetchAllInstruments() {
      const res = await Req(`api/instrument`);
      const result = await res.json();
      this.addAllTInstrument(result);
    },
    async addNewTInstrument(data) {
      const res = await Req(`api/instrument`, {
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
      this.fetchAllInstruments();
      this.addOneTInstrument(result);
    },
    /**
     * @todo удалить. нигде не используется
     * @date 18.05.2024
     */
    async fetchRemoveTInstrument(id) {
      const res = await Req(`api/instrument/${id}`, {
        method: 'delete'
      });

      if (!res.ok) return false;
      this.removeTInstrument(id);
    },
    async updateTInstrument(data) {
      const res = await Req(`api/instrument/update`, {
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
      this.fetchAllInstruments();
    },
    async addNewPTInstrument(data) {
      const res = await Req(`api/instrument/pt`, {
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
      this.addOnePTInstrument(result);
    },
    /**
     * @todo удалить. нигде не используется
     * @date 18.05.2024
     */
    async fetchRemovePTInstrument(id) {
      const res = await Req(`api/instrument/pt/${id}`, {
        method: 'delete'
      });

      if (!res.ok) return false;
      this.removePTInstrument(id);
      this.fetchAllInstruments();
    },
    async updatePTInstryment(data) {
      const res = await Req(`api/instrument/pt/update`, {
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
      this.updatePTInstrument(result);
      this.fetchAllInstruments();
    },
    async getAllPTInstances(id) {
      const res = await Req(`api/instrument/pt/${id}`);
      const result = await res.json();
      this.getAllName(result);
    },

    async getPTInstrumentList() {
      const res = await Req(`api/instrument/pt/`);
      const result = await res.json();

      this.pushPTInstrumentList(result);
    },
    async addNameInstrument(data) {
      const res = await Req(`api/instrument/nameinstrument`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      const result = await res.json();
      this.fetchAllInstruments();
      this.getAllNameInstrument();
      return result;
    },
    async fetchOneNameInstrument(id) {
      const res = await Req(`api/instrument/name/${id}`);
      const result = await res.json();
      this.addOneNameInstrument(result);
    },
    async removeFileInstrument(id) {
      await Req(`api/instrument/file/${id}`, {
        method: 'delete'
      });
    },
    async updateNameInstrument(data) {
      const res = await Req(`api/instrument/nameinstrument/update`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async banNameInstrument(id) {
      await Req(`api/instrument/ban/${id}`, {
        method: 'delete'
      });
      this.hideNameInstrument(id);
    },
    async getAllNameInstrument() {
      const res = await Req(`api/instrument/nameinstrument`);

      if (!res.ok) return false;
      const result = await res.json();
      this.pushAllNameInstrument(result);
    },
    async getAllNameInstrumentArchive() {
      const res = await Req(`api/instrument/nameinstrument/archive/`);

      if (!res.ok) return false;
      const result = await res.json();
      this.pushAllNameInstrument(result);
    },
    async attachFileToInstrument(data) {
      const res = await Req(
        `api/instrument/files/${data.instr_id}/${data.file_id}`
      );
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    /**
     * @todo удалить. нигде не используется
     * @date 18.05.2024
     */
    async fetchGetAllDeficitInsrument() {
      const res = await Req(`api/instrument/instrumentdeficit`);

      if (!res.ok) return false;
      const result = await res.json();
      this.sortInstrumentToParent(result);
      return result;
    },
    sortInstrumentToParent(result) {
      console.log(result);
    },
    pushAllNameInstrument(data) {
      this._PPTInstrument = data;
    },
    pushPTInstrumentList(data) {
      this._PTInstrument = data;
    },
    hideNameInstrument(id) {
      this._PPTInstrument = this._PPTInstrument.filter(inst => inst.id != id);
      // Найти родителя и удалиться из него
      this._TInstrument.forEach(el => {
        el.nameInstruments = el.nameInstruments.filter(e => e.id != id);
      });
      this._instansTInstrument.forEach(el => {
        el.nameInstruments = el.nameInstruments.filter(e => e.id != id);
      });
      this._PTInstrument.forEach(el => {
        el.nameInstrument = el.nameInstrument.filter(e => e.id != id);
      });
    },
    addOneNameInstrument(nameInstrument) {
      this._nameInstrument = nameInstrument;
    },
    getAllName(data) {
      this._PPTInstrument = data.nameInstrument.filter(
        nameInstrument => !nameInstrument.ban
      );
    },
    addAllTInstrument(instruments) {
      this._TInstrument = instruments;
    },
    addOneTInstrument(instrument) {
      this._TInstrument.push(instrument);
    },
    removeTInstrument(id) {
      this._TInstrument = this._TInstrument.filter(instr => instr.id != id);
    },
    addOnePTInstrument(PTInstrument) {
      if (!this._PTInstrument) this._PTInstrument = [];
      this._PTInstrument.push(PTInstrument);
    },
    filterAllpInstrument(instrument) {
      if (!instrument.pInstruments) this._PTInstrument = [];

      this._PTInstrument = instrument.pInstruments;
      if (!instrument.nameInstruments) this._PPTInstrument = [];
      this._PPTInstrument = instrument.nameInstruments.filter(el => !el.ban);
    },
    removePTInstrument(id) {
      this._PTInstrument = this._PTInstrument.filter(pI => pI.id != id);
    },
    updatePTInstrument(result) {
      this._PTInstrument = this._PTInstrument.map(pt =>
        pt.id == result.id ? result : pt
      );
    },
    filterAllInstrumentNyId(id) {
      this._TInstrument = this._TInstrument.filter(pI => pI.id == id.type);
      this._PTInstrument = this._PTInstrument.filter(p => p.id == id.pType);
    },
    throwInstansInstruments() {
      this._instansTInstrument = [];
      this._instansPTInstrument = [];
      this._PPTInstrument = [];
      this._linkId = 0;
    },
    getInstansTools(instans) {
      this._searchTypeInst = [];
      this._searchPTypeInst = [];
      this._searchNameInst = [];

      if (instans == 0) {
        this._TInstrument = this._instansTInstrument;
        this._PTInstrument = this._instansPTInstrument;
        this._PPTInstrument = [];
        this._PTInstrument.forEach(el => {
          el.nameInstrument.forEach(name => {
            if (!name.ban) this._PPTInstrument.push(name);
          });
        });
        this._linkId = 0;
        return 0;
      }
      if (this._instansTInstrument.length == 0)
        this._instansTInstrument = this._TInstrument;
      if (this._instansPTInstrument.length == 0)
        this._instansPTInstrument = this._PTInstrument;

      this._linkId = instans;

      this._TInstrument = this._instansTInstrument.filter(
        inst => inst.instans == instans
      );
      if (
        this._instansPTInstrument.length &&
        this._instansPTInstrument[0].instruments.length
      ) {
        this._PTInstrument = this._instansPTInstrument.filter(
          inst => inst.instruments[0].instans == instans
        );
      }

      this._PPTInstrument = [];
      this._PTInstrument.forEach(el => {
        el.nameInstrument.forEach(name => {
          if (!name.ban) this._PPTInstrument.push(name);
        });
      });
    },
    searchTypeInst(inst) {
      if (!this._searchTypeInst.length)
        this._searchTypeInst = this._TInstrument;

      this._TInstrument = this._searchTypeInst;
      if (!inst) return;

      this._TInstrument = this._TInstrument.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchPTInst(inst) {
      if (!this._searchPTypeInst.length)
        this._searchPTypeInst = this._PTInstrument;

      this._PTInstrument = this._searchPTypeInst;
      if (!inst) return;

      this._PTInstrument = this._PTInstrument.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchNameInst(inst) {
      if (!this._searchNameInst.length)
        this._searchNameInst = this._PPTInstrument;

      this._PPTInstrument = this._searchNameInst;
      if (!inst) return;

      this._PPTInstrument = this._PPTInstrument.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    clearCascheInstrument() {
      this._PPTInstrument = [];
      this._TInstrument = [];
      this._PTInstrument = [];
    },
    filterToAttentionTools() {
      if (this.tmpAttention.length == 0)
        this.tmpAttention = this._PPTInstrument;
      else {
        this._PPTInstrument = this.tmpAttention;
        return (this.tmpAttention = []);
      }
      this._PPTInstrument = this._PPTInstrument.filter(
        detal => detal.attention
      );
    }
  }
});
