import Req, { Reqi } from '../../js/req';
import { differencesShipments } from '@/js/';
import { moreMinusNum } from '../../js/methods';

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
    async setchDeficitCbed(ctx) {
      const res = await Req(`api/sclad/deficit/cbed`);
      if (!res.ok) return false;

      const result = await res.json();
      const cbeds = []
      if (result.length) {
        for (let inx in result) {
          result[inx]['my_kolvo'] = moreMinusNum((result[inx]['min_remaining'] * 3) + result[inx]['shipments_kolvo'] - ( result[inx]['cbed_kolvo'] + result[inx]['assemble_kolvo'] ));
          if (result[inx]['min_remaining'] > 0 || result[inx]['shipments_kolvo'] > 0)
            cbeds.push(result[inx]);
        }
      }
      ctx.commit('addAllCbed', cbeds);
      return result;
    },
    async setchDeficitDeficit(ctx) {
      const res = await Req(`api/sclad/deficit/detal`);
      if (!res.ok) return false;

      const result = await res.json();
      const detals = [];
      if (result.length) {
        for (let inx in result) {
          result[inx]['my_kolvo'] = moreMinusNum((result[inx]['min_remaining'] * 3) + result[inx]['shipments_kolvo'] - (result[inx]['detal_kolvo'] + result[inx]['metalloworking_kolvo'] ));
          if (result[inx]['min_remaining'] > 0 || result[inx]['shipments_kolvo'] > 0)
            detals.push(result[inx]);
          if (!result[inx].shipments || !result[inx].shipments.length) result[inx].date_shipments = undefined;
          else {
            const ships = differencesShipments(result[inx].shipments);
            result[inx].date_shipments = ships[0]?.date_shipments;
          }
        }
      } else return false;

      const noSortDate = differencesShipments(result).filter(el => !el.date_shipments);
      const sortDate = differencesShipments(result).filter(el => el.date_shipments);
      const arr = sortDate.concat(noSortDate);
      ctx.commit('setDetalMutation', arr);
      return arr;
    },
    async setchDeficitProducts(ctx) {
      const res = await Req(`api/sclad/deficit/product`);
      if (!res.ok) return false;
      const result = await res.json();

      const products = [];
      if (result.length) {
        for (let inx in result) {
          result[inx]['my_kolvo'] = moreMinusNum((result[inx]['min_remaining'] * 3) + result[inx]['shipments_kolvo'] - ( result[inx]['product_kolvo'] + result[inx]['assemble_kolvo']));
          if (result[inx]['min_remaining'] > 0 || result[inx]['shipments_kolvo'] > 0) 
            products.push(result[inx]);
        }
      }
      
      ctx.commit('addAllProduct', products);
      return result;
    },
    async fetchGetAllDeficitPPM(ctx) {
      const res = await Req(`api/sclad/materialdeficit`);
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
    }
  }
}