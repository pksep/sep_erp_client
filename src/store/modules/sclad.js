import Req, { Reqi } from '@/js/req';
import { moreMinusNum, sortDateShipments } from '@/js/methods';

export default {
  state: {
    revision: [],
  },
  getters: {
    getRevisions(state) {
      return state.revision;
    }
  }, 
  actions: {
    /**
     * 
     * @param {*} ctx 
     * @param {*} _id 
     * @returns 
     */
    async fetchMarksByOperation(ctx, _id) {
      const res = await Req(`api/marks/marks/byoperation/${_id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchCreateMarks(ctx, data) {
      const res = await Req(`api/marks/mark`, {
        method: "post",
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({...data})
      });
      if (res.ok) return await res.json();
      return false;
    },
    async fetchOneMark(_, id) {
      const res = await Req(`api/marks/mark/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchUpdateMarks(ctx, data) {
      const res = await Req(`api/marks/mark`, {
        method: "put",
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({...data})
      });
      if (res.ok) return await res.json();
      return false;
    },
    async fetchComplitAssembly(ctx, data) {
      const res = await Req(`api/sclad/complitass/${data.id}/${data.type_izd}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchRemains(ctx, type_object) {
      const res = await Req(`api/sclad/remains/${type_object}`);
      if (!res.ok) return false;

      const result = await res.json();
      if (type_object === 'detal')
        ctx.commit('setDetalMutation', result);
      else if (type_object === 'product')
        ctx.commit('addAllProduct', result);
      else if (type_object === 'cbed')
        ctx.commit('addAllCbed', result);
      else if (type_object === 'material')
        ctx.commit('pushAllPPT', result);

      return result;
    },
    async putRemains(ctx, data) {
      const res = await Req(`api/sclad/remains`, {
        method :  'put',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body   :  JSON.stringify(data)
      });
      if (!res.ok) return false;
      
      const result = await res.json();
      ctx.commit('addRevision', result);
      return result;
    },
    async fetchHistoryRevision({ commit }) {
      const res = await Req(`api/sclad/revision/`);

      if (!res.ok) return false;

      const result = await res.json();
      commit('setRevision', result);
      return result;
    },
    async fetchParentNeedToScladShipments(ctx, { type, id }) {
      const res = await Reqi(`api/sclad/parent_need_to_sclad_shipments/${type}/${id}`);
      return res;
    },
    /**
     * Обнулить все наборы - in_kit = 0
     * @returns true || false
     */
    async fetchResetInSets() {
      const res = await Reqi(`api/sclad/reset_in_sets`);
      return res;
    } 
  },
  mutations: {
    setRevision(state, result) {
      state.revision = result;
    },
    addRevision(state, new_revision) {
      state.revision.push(new_revision);
    },
  }
}