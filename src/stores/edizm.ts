import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';

export const useEdizmStore = defineStore('edizm', {
  state: () => ({
    _typeEdizm: [],
    _edizm: []
  }),
  getters: {
    allEdizm: state => state._edizm.reverse(),
    allTypeEdizm: state => state._typeEdizm.reverse()
  },
  actions: {
    async getAllEdizm() {
      const edizm = await Reqi(`api/settings/edizm`);

      this.updateEdizm(edizm);
    },

    async getAllTypeEdizm() {
      const eType = await Reqi(`api/settings/typeedizm`);

      this.updateTypeEdizm(eType);
    },

    async createEdizm(edizm) {
      const res = await Req(`api/settings/edizm`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: edizm.name,
          short_name: edizm.short_name,
          _typeEdizmId: edizm._typeEdizmId
        })
      });
      const result = await res.json();

      this.addEdizm(result);
    },

    async removeEdizm(id) {
      const res = await Req(`api/settings/edizm/${id}`, {
        method: 'delete'
      });
      const result = await res.json();
      this.getAllEdizm();
      return result;
    },
    async fetchUpdateEdizm(ez) {
      const res = await Req(`api/settings/edizm/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: ez.id,
          name: ez.name,
          short_name: ez.short_name
        })
      });
      const result = await res.json();
      this.updateEdizmOne(result);
    },
    updateTypeEdizm(edizm) {
      this._typeEdizm = edizm;
    },
    updateEdizm(edizm) {
      this._edizm = edizm;
    },
    addEdizm(edizm) {
      this._edizm.push(edizm);
    },
    updateEdizmOne(ez) {
      this._edizm.map(ediz => {
        if (ediz.id == ez.id) {
          ediz.name = ez.name;
          ediz.short_name = ez.short_name;
        }
      });
    }
  }
});
