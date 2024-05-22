import Req, { Reqi } from '../../js/req';
import { sortState } from '@/js/index';

export default {
  state: {
    cbed: [],
    cbedCount: 0,
    middleware_state: [],
    filterCbed: [],
    select_cbed: {},

    tmp_attention: [],
    tmp_operation: [],
    tmp_responsible: [],

    date_is: '<'
  },
  getters: {
    allCbed(state) {
      return state.cbed;
    },
    totalCbedCount(state) {
      return state.cbedCount;
    },
    getOneSelectCbEd(state) {
      return state.select_cbed;
    }
  },
  actions: {
    async openDraftsCbed(ctx, _id) {
      const drafts = await Reqi(`api/cbed/drafts/${_id}`);
      return drafts;
    },
    async createNewCbEd(ctx, data) {
      if (!ctx.getters.getAuth) return 0;

      const res = await Req(`api/cbed`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async getAllCbedPagination(ctx, data) {
      if (!ctx.getters.getAuth) return 0;

      const res = await Req(`api/cbed/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addAllCbedPagination', result);
      return result;
    },
    async getAllCbed(ctx, data) {
      const light = data.light || false;
      const attributes = data.attributes || '[]';

      const res = await Req(`api/cbed/all/${light}/${attributes}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addAllCbed', result);
      return result;
    },
    async getAllCbedArchive(ctx) {
      const res = await Req(`api/cbed/archive/`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addAllCbed', result);
      return result;
    },

    async getAllCbedArticl() {
      const res = await Req(`api/cbed/articl`);
      if (!res.ok) return false;

      return await res.json();
    },

    async fetchCbedAva(ctx, id) {
      const res = await Req(`api/cbed/ava/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    /**
     * using
     * @param {*} ctx
     * @param {*} data
     * @example {fields: 'documents', id}
     * @returns { documents: [], id }
     */
    async getOneCbEdField(ctx, data) {
      const res = await Req(`api/cbed/field/${data.fields}/${data.id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },

    async getOneCbEdBelongs(ctx, id) {
      const res = await Req(`api/cbed/belongs/${id}/`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async attachFileToCbed(ctx, data) {
      const res = await Req(`api/cbed/files/${data.cbed_id}/${data.file_id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async updateCbed(ctx, data) {
      if (!ctx.getters.getAuth) return 0;

      const res = await Req(`api/cbed/update`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('updateCbedMutation', result);
      return result;
    },

    async deleteCbedById(ctx, id) {
      if (!ctx.getters.getAuth) return 0;

      const res = await Req(`api/cbed/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      ctx.commit('deleteCbedByIdMutation', id);
    },

    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} ctx
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneCbedTechProcess(ctx, id) {
      const res = await Req(`api/cbed/tech_by_id_cbed/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async getOneCbEdById(ctx, id) {
      const res = await Req(`api/cbed/one/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async getCbEdOperations() {
      const res = await Req(`api/cbed/operation`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },

    async getOneCbEdSpetification(ctx, data) {
      const res = await Req(
        `api/cbed/one/spetification/${data.id}/${data.is_full}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },

    async fetchAllCbedOperation() {
      const res = await Req(`api/cbed/operation`);
      if (!res.ok) return [];
      return await res.json();
    },
    /**
     * 
     * @param {*} ctx 
     * @param {*} data : {
        cbed_id: number;
        is_appended_materials?: boolean;

        attributes?: string[];
        attributes_detals?: string[];
        attributes_materials?: string[];

        includes?: any[];
        includes_detals?: any[];
        includes_materials?: any[];
      }
     * @returns 
     */
    async getAllChildrensListCbed(ctx, data) {
      const res = await Reqi(`api/cbed/recursive_childrens`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    }
  },
  mutations: {
    reverseMidlevareCbed(state) {
      if (!state.middleware_state.length) return false;
      state.cbed = state.middleware_state;
      state.middleware_state = [];
    },
    clearCbed(state) {
      state.cbed = [];
    },
    cbedToShipmentsSort(state, cbed) {
      if (state.middleware_state.length == 0) {
        state.middleware_state = state.cbed;
        state.cbed = [];
      }

      for (const id of cbed) {
        let check = true;
        for (const cb_two of state.cbed) {
          if (cb_two.id == id) check = false;
        }
        if (check) {
          for (const item of state.middleware_state) {
            if (item.id == id) state.cbed.push(item);
          }
        } else check = false;
      }
    },
    addOneCbed(state, cbed) {
      state.cbed.push(cbed);
    },
    addAllCbed(state, cbed) {
      state.cbed = cbed;
    },
    clearAllCbed(state) {
      state.cbed = [];
    },
    addAllCbedPagination(state, cbed) {
      state.cbed = state.cbed.concat(cbed.rows);
      state.cbedCount = cbed.rows.length ? cbed.count : 0;
    },
    updateCbedMutation(state, cbed) {
      state.cbed = state.cbed.map(el => {
        return cbed.id === el.id ? cbed : el;
      });
    },
    setOneCbed(state, cbed) {
      state.select_cbed = cbed;
    },
    deleteCbedByIdMutation(state, id) {
      state.cbed = state.cbed.filter(cb => cb.id != id);
    },
    searchCbed(state, str) {
      if (!state.filterCbed.length) state.filterCbed = state.cbed;

      state.cbed = state.filterCbed;

      state.cbed = state.cbed.filter(
        prod =>
          prod.articl.slice(0, str.length).toLowerCase() == str.toLowerCase() ||
          prod.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
      );
    },
    getAllCbEdByProduct(state, product) {
      if (!state.middleware_state.length) state.middleware_state = state.cbed;

      state.cbed = state.middleware_state;

      const newCB = [];
      for (const cb of state.cbed) {
        for (const prod of product.cbeds) {
          let pars = null;
          try {
            if (product.listCbed) pars = JSON.parse(product.listCbed);
          } catch (e) {
            console.error(e);
          }
          if (prod.id == cb.id) {
            const cbed_new = cb;
            if (pars) {
              for (const uu of pars) {
                if (uu.cb.id == cb.id) cbed_new['kolvo_for_product'] = uu.kol;
              }
            }
            newCB.push(cbed_new);
          }
        }
      }
      state.cbed = newCB;
    },
    clearFilterCbedByProduct(state) {
      state.cbed = state.middleware_state.map(e => {
        if (e.kolvo_for_product) e.kolvo_for_product = 0;
        return e;
      });
    },
    filterToAttentionCbed(state) {
      if (state.tmp_attention.length == 0) state.tmp_attention = state.cbed;
      else {
        state.cbed = state.tmp_attention;
        return (state.tmp_attention = []);
      }
      state.cbed = state.cbed.filter(detal => detal.attention);
    },
    filterCbedToDate(state) {
      state.dete_id = sortState(state.cbed, state.dete_id);
    },
    filterCbedToMyObject(state, user_id) {
      if (state.tmp_responsible.length == 0) state.tmp_responsible = state.cbed;
      else {
        state.cbed = state.tmp_responsible;
        return (state.tmp_responsible = []);
      }
      state.cbed = state.cbed.filter(cbed => cbed.responsibleId == user_id);
    },
    sortByNonOperationCbed(state, arr_operation) {
      if (state.tmp_operation.length == 0) state.tmp_operation = state.cbed;

      if (arr_operation.length == state.cbed.length)
        return (state.cbed = state.tmp_operation);

      state.cbed = [];
      for (const id of arr_operation) {
        for (const item of state.tmp_operation) {
          if (item.id == id) state.cbed.push(item);
        }
      }
    },
    changeStatusDeficitCbed(state, status) {
      if (state.middleware_state.length < 1)
        state.middleware_state = state.cbed;

      state.cbed = state.middleware_state;
      if (status == 'Все') return false;

      state.cbed = state.cbed.filter(el => {
        if (status == 'Заказано' && isShipments(el)) return el;
        else if (status == 'Не заказано' && !isShipments(el)) return el;
      });

      function isShipments(izd) {
        return (
          izd.cbed_quantity + izd.assemble_kolvo - izd.deficit_by_sclad >=
          izd.min_remaining
        );
      }
    },
    changeDeficitCbed(state, props) {
      if (state.middleware_state.length < 1)
        state.middleware_state = state.cbed;

      state.cbed = state.middleware_state;
      if (props.status == 'Все') return false;

      state.cbed = state.cbed.filter(el => {
        if (props.status == 'Общий' && el.deficit < 0) return el;
        if (props.status == 'По заказам покупателя' && el.shipments_kolvo > 0)
          return el;
      });

      state.cbed = state.cbed.sort((a, b) => a - b);
    },
    resetInKitsCbed(state) {
      state.cbed = state.cbed.map(el => {
        el.in_kit = 0;
        return el;
      });
    }
  }
};
