import Req, { Reqi } from '@/js/req';
import { moreMinusNum, sortDateShipments } from '@/js/methods';

export default {
  state: {
    deficit: [],
    revision: [],
  },
  getters: { 
    getDeficit(state) {
      return state.deficit;
    },
    getRevisions(state) {
      return state.revision;
    }
  }, 
  actions: {
    async fetchDeficit(ctx) { 
      const res = await Req(`api/sclad/deficit`);
      if (!res.ok) return false; 
      
      const result = await res.json();
      ctx.commit('setDeficit', result);
      return result;
    },
    async fetchUpdateDeficit(ctx, data) {
      return await Req(`api/sclad/deficit`, {
        method: "post",
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({...data})
      });
    },
    async setchDeficitProducts(ctx) {
      const result = await Reqi(`api/sclad/deficit/product`);
      if (!result) return false;

      ctx.commit("sortDeficit", { result, type: 'product', ctx });
      return true;
    },
    async setchDeficitCbed(ctx) {
      const result = await Reqi(`api/sclad/deficit/cbed`);
      if (!result) return false;

      ctx.commit("sortDeficit", { result, type: 'cbed', ctx });
      return true;
    },
    async setchDeficitDetal(ctx) {
      const result = await Reqi(`api/sclad/deficit/detal`);
      if (!result) return false;

      ctx.commit("sortDeficit", { result, type: 'detal', ctx });
      return true;
    },
    /**
     * Получаем все дефицитные материалы с учетом фильтров
     * working = all (Все дефициты) | metall (Дефициты для материалов в МО) | ass (Дефициты для материалов в Сборке)
     * @param {*} ctx 
     * @returns 
     */
    async fetchGetAllDeficitPPM(ctx, data = {
      working: 'all'
    }) {
      const res = await Req(`api/sclad/materialdeficit`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...data
        })
      });
      if(!res.ok) return false;
      const result = await res.json();
      ctx.commit('sortAllForeficitMaterial', result);
      return result;
    },
    /**
     * 
     * @param {*} ctx 
     * @param {*} data { id: shipments.id, type: 'cbed' | 'detal' } 
     * @returns 
     */
    async fetchMaterialToShipments(ctx, data) {
      const res = await Req(`api/sclad/materialdeficit/shipments/${data.id}/${data.type}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('unsetSortMaterial');
      ctx.commit('setDeficitToPlan', result);
      return result;
    },
    async getShipmentsForOneMaterial(ctx, id) {
      const res = await Req(`api/sclad/materialonecshipments/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchMatRemParent(ctx, id) {
      const res = await Req(`api/sclad/materialparents/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    // Marks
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
    setDeficit(state, result) {
      state.deficit = result;
    },
    setRevision(state, result) {
      state.revision = result;
    },
    addRevision(state, new_revision) {
      state.revision.push(new_revision);
    },
    sortDeficit(state, { result, type, ctx }) {
      let prefix_kolvo = '';
      let prefix_working = 'assemble_kolvo';

      if (type == 'detal') {
        prefix_kolvo = 'detal_kolvo';
        prefix_working = 'metalloworking_kolvo';
      } else if (type === 'cbed'){
        prefix_kolvo = 'cbed_kolvo';
      } else prefix_kolvo = 'product_kolvo';
      
      for (let item of result) {
        const shipments_kolvo = type == 'product' ? Number(item.shipments_kolvo) : 0;
        const deficit_by_sclad = type == 'product' ? 0 : Number(item.deficit_by_sclad);

        item.my_kolvo = 
          moreMinusNum(
            ((item.min_remaining * 3) + shipments_kolvo + deficit_by_sclad) - 
              (item[prefix_kolvo] + item[prefix_working] ));
      }

      const sort = sortDateShipments(result);

      if (type == 'detal')
        ctx.commit("setDetalMutation", sort);
      else if (type === 'cbed')
        ctx.commit("addAllCbed", sort);
      else ctx.commit("addAllProduct", sort);
    }
  }
}