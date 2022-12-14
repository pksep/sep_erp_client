import Req, { Reqi } from '../../js/req';

export default {
  state: {
    db: [],
  },
  getters: { 
    getDB(state) {
      return state.db
    }
  }, 
  actions: {
    async fetchDB(ctx) { 
      const res = await Req(`api/settings/db/`);
      if (res.ok == true) {
        const result = await res.json();
        ctx.commit('setDB', result);
        return result;
      }
    },
    async fetchAddDB() {
      return await Reqi(`api/settings/db/new/`);
    },
    async fetchDropDB(ctx, name_dump) {
      const res = await Req(`api/settings/db/${name_dump}`, {
        method: "delete"
      })
      if (res.ok)
        ctx.commit('filterDB', name_dump);
    },
    async putRemainsMaterial(ctx, data) {
      const res = await Req(`api/settings/remains_material`, {
        method :  'put',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body   :  JSON.stringify(data)
      });
      if (!res.ok) return false;
      
      const result = await res.json();
      return result;
    },
    async fetchInactionHors() {
      const res = await Req(`api/settings/inaction/`);
      if (!res.ok) return false;
      
      const result = await res.json();
      return result;
    },
    async fetchChangeInaction(ctx, hors) {
      const res = await Req(`api/settings/inaction/${hors}`, {
        method: 'put'
      });
      if (!res.ok) return false;
      return true;
    }
  },
  mutations: {
    setDB(state, result) { 
      state.db = result;  
    },
    filterDB(state, name_dump) {
      state.db = state.db.filter(db => db.name != name_dump);
    }
  }
}