import Req from '../js/req';
import { defineStore } from 'pinia';

export const useInstrumentStore = defineStore('instrument', {
  state: () => ({
    TInstrument: [],
    PTInstrument: [],
    PPTInstrument: [],
    nameInstrument: {},

    tmp_attention: [],

    instansTInstrument: [],
    instansPTInstrument: [],
    linkId: 0,

    searchTypeInst: [],
    searchPTypeInst: [],
    searchNameInst: []
  }),
  getters: {
    allTInstrument: state => state.TInstrument,
    allPTInstrument: state => state.PTInstrument,
    allPPTInstrument: state => state.PPTInstrument,
    getOneNameInstrument: state => state.nameInstrument,
    getLinkIdInstrument: state => state.linkId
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
    async removeTInstrument(id) {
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
    async removePTInstrument(id) {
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
      this.PPTInstrument = data;
    },
    pushPTInstrumentList(data) {
      this.PTInstrument = data;
    },
    hideNameInstrument(id) {
      this.PPTInstrument = this.PPTInstrument.filter(inst => inst.id != id);
      // Найти родителя и удалиться из него
      this.TInstrument.forEach(el => {
        el.nameInstruments = el.nameInstruments.filter(e => e.id != id);
      });
      this.instansTInstrument.forEach(el => {
        el.nameInstruments = el.nameInstruments.filter(e => e.id != id);
      });
      this.PTInstrument.forEach(el => {
        el.nameInstrument = el.nameInstrument.filter(e => e.id != id);
      });
    },
    addOneNameInstrument(nameInstrument) {
      this.nameInstrument = nameInstrument;
    },
    getAllName(data) {
      this.PPTInstrument = data.nameInstrument.filter(
        nameInstrument => !nameInstrument.ban
      );
    },
    addAllTInstrument(instruments) {
      this.TInstrument = instruments;
    },
    addOneTInstrument(instrument) {
      this.TInstrument.push(instrument);
    },
    removeTInstrument(id) {
      this.TInstrument = this.TInstrument.filter(instr => instr.id != id);
    },
    addOnePTInstrument(PTInstrument) {
      if (!this.PTInstrument) this.PTInstrument = [];
      this.PTInstrument.push(PTInstrument);
    },
    filterAllpInstrument(instrument) {
      if (!instrument.pInstruments) this.PTInstrument = [];

      this.PTInstrument = instrument.pInstruments;
      if (!instrument.nameInstruments) this.PPTInstrument = [];
      this.PPTInstrument = instrument.nameInstruments.filter(el => !el.ban);
    },
    removePTInstrument(id) {
      this.PTInstrument = this.PTInstrument.filter(pI => pI.id != id);
    },
    updatePTInstrument(result) {
      this.PTInstrument = this.PTInstrument.map(pt =>
        pt.id == result.id ? result : pt
      );
    },
    filterAllInstrumentNyId(id) {
      this.TInstrument = this.TInstrument.filter(pI => pI.id == id.type);
      this.PTInstrument = this.PTInstrument.filter(p => p.id == id.pType);
    },
    throwInstansInstruments() {
      this.instansTInstrument = [];
      this.instansPTInstrument = [];
      this.PPTInstrument = [];
      this.linkId = 0;
    },
    getInstansTools(instans) {
      this.searchTypeInst = [];
      this.searchPTypeInst = [];
      this.searchNameInst = [];

      if (instans == 0) {
        this.TInstrument = this.instansTInstrument;
        this.PTInstrument = this.instansPTInstrument;
        this.PPTInstrument = [];
        this.PTInstrument.forEach(el => {
          el.nameInstrument.forEach(name => {
            if (!name.ban) this.PPTInstrument.push(name);
          });
        });
        this.linkId = 0;
        return 0;
      }
      if (this.instansTInstrument.length == 0)
        this.instansTInstrument = this.TInstrument;
      if (this.instansPTInstrument.length == 0)
        this.instansPTInstrument = this.PTInstrument;

      this.linkId = instans;

      this.TInstrument = this.instansTInstrument.filter(
        inst => inst.instans == instans
      );
      if (
        this.instansPTInstrument.length &&
        this.instansPTInstrument[0].instruments.length
      ) {
        this.PTInstrument = this.instansPTInstrument.filter(
          inst => inst.instruments[0].instans == instans
        );
      }

      this.PPTInstrument = [];
      this.PTInstrument.forEach(el => {
        el.nameInstrument.forEach(name => {
          if (!name.ban) this.PPTInstrument.push(name);
        });
      });
    },
    searchTypeInst(inst) {
      if (!this.searchTypeInst.length) this.searchTypeInst = this.TInstrument;

      this.TInstrument = this.searchTypeInst;
      if (!inst) return;

      this.TInstrument = this.TInstrument.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchPTInst(inst) {
      if (!this.searchPTypeInst.length)
        this.searchPTypeInst = this.PTInstrument;

      this.PTInstrument = this.searchPTypeInst;
      if (!inst) return;

      this.PTInstrument = this.PTInstrument.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchNameInst(inst) {
      if (!this.searchNameInst.length) this.searchNameInst = this.PPTInstrument;

      this.PPTInstrument = this.searchNameInst;
      if (!inst) return;

      this.PPTInstrument = this.PPTInstrument.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    clearCascheInstrument() {
      this.PPTInstrument = [];
      this.TInstrument = [];
      this.PTInstrument = [];
    },
    filterToAttentionTools() {
      if (this.tmp_attention.length == 0)
        this.tmp_attention = this.PPTInstrument;
      else {
        this.PPTInstrument = this.tmp_attention;
        return (this.tmp_attention = []);
      }
      this.PPTInstrument = this.PPTInstrument.filter(detal => detal.attention);
    }
  }
});
