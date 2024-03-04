import Req, { Reqi } from '../../js/req';

export default {
  state: {
    typeEdizm: [],
    edizm: []
  },
  getters: {
    allEdizm(state) {
      return state.edizm.reverse();
    },
    allTypeEdizm(state) {
      return state.typeEdizm.reverse();
    }
  },
  actions: { 
    async getAllEdizm(ctx) {
      const edizm = await Reqi(`api/settings/edizm`);

      ctx.commit("updateEdizm", edizm);
    },

    async getAllTypeEdizm(ctx) {
      const eType =  await Reqi(`api/settings/typeedizm`);
      
      ctx.commit("updateTypeEdizm", eType);
    },

    async createEdizm(ctx, edizm) {
      const res = await Req(`api/settings/edizm`, {
        method: 'post',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name : edizm.name,
          short_name: edizm.short_name,
          typeEdizmId : edizm.typeEdizmId
        })
      })
      const result = await res.json();

      ctx.commit('addEdizm', result);
    },

    async removeEdizm(ctx, id) {
      const res =  await Req(`api/settings/edizm/${id}`, {
        method: 'delete'
      });
      const result = await res.json();
      ctx.dispatch('getAllEdizm');
      return result;
    },
    async updateEdizm(ctx, ez) {
      const res = await Req(`api/settings/edizm/update`, {
        method: 'post',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: ez.id,
          name: ez.name,
          short_name: ez.short_name
        })
      });
      const result = await res.json();
      ctx.commit('updateEdizmOne', result);
    }
  },
  mutations: {
    updateTypeEdizm(state, edizm) {
      state.typeEdizm = edizm;
    },
    updateEdizm(state, edizm) {
      state.edizm = edizm;
    },
    addEdizm(state, edizm) {
      state.edizm.push(edizm);
    },
    updateEdizmOne(state, ez) {
      state.edizm.map((ediz) => {
        if (ediz.id == ez.id) {
          ediz.name = ez.name;
          ediz.short_name = ez.short_name;
        }
      })
    }
  }
}