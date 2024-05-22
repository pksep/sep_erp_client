import Req from '@/js/req';
import { sortState } from '@/js/index';
import { checlMinusTd } from '../../workers';
import { Reqi } from '../../js/req';

export default {
  state: {
    detal: [],
    filterDetal: [],
    middleware_detals: [],
    select_detal: {},
    tmp_attention: [],
    tmp_operation: [],
    tmp_responsible: [],
    detalCount: 0,
    date_is: '<'
  },
  getters: {
    allDetal: state => () => {
      return state.detal;
    },
    allDetals(state) {
      return state.detal;
    },
    allDetalCount(state) {
      return state.detalCount;
    },
    getOneSelectDetal: state => () => {
      return state.select_detal;
    }
  },
  actions: {
    /**
     *
     * @param {*} ctx
     * @param {*} data
     * @example {attributes: ['documents'], id}
     * @returns
     */
    async fetchIncludesAttributesDetal(ctx, data) {
      const res = await Req(`api/detal/getattribute/${data.id}/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = res.json();
      return result;
    },

    async getAllDetalPagination(ctx, data) {
      const res = await Req(`api/detal/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addDetalPagination', result);
      return result;
    },
    /**
     *
     * @param {*} ctx
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns
     */
    async fetchIncludesDetal(ctx, data) {
      const res = await Req(`api/detal/getinclude/${data.id}/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = res.json();
      return result;
    },
    async createNewDetal(ctx, data) {
      if (!ctx.getters.getAuth) return 0;

      const res = await Req(`api/detal`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async deleteDetelyId(ctx, id) {
      if (!ctx.getters.getAuth) return 0;

      const res = await Req(`api/detal/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      ctx.commit('deleteDetalById', id);
    },
    async fetchUpdateDetal(ctx, data) {
      if (!ctx.getters.getAuth) return 0;

      const res = await Req(`api/detal/update`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('fetchUpdateDetalMutation', result);
      return result;
    },
    async fetchDetalAva(ctx, id) {
      const res = await Req(`api/detal/ava/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async getAllDetalsArchive(ctx) {
      const res = await Req(`api/detal/archive/`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('setDetalMutation', result);

      return result;
    },
    async getAllDetals(ctx, data) {
      const light = data.light || false;
      const attributes = data.attributes || '[]';

      const res = await Reqi(`api/detal/all/${light}/${attributes}`);
      if (!res) return res;
      ctx.commit('setDetalMutation', res);
    },
    async fetchDetalsRemains(ctx) {
      const res = await Reqi(`api/detal/remains`);
      if (!res) return res;
      ctx.commit('setDetalMutation', res);
    },
    async getAllDetalsArticl() {
      const res = await Req(`api/detal/articl`);
      const result = await res.json();
      return result;
    },
    async getOneDetal(ctx, id) {
      const res = await Req(`api/detal/one/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      ctx.commit('addOneSelectDetal', result);
      return result;
    },
    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} ctx
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneDetalTechProcess(ctx, id) {
      const res = await Req(`api/detal/tech_by_id_detal/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async getOneDetalSpetification(ctx, data) {
      const res = await Req(
        `api/detal/one/spetification/${data.id}/${data.is_full}`
      );
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchAddFilesForDetal(ctx, data) {
      const res = await Req(`api/detal/file`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (!res.ok) return false;
      return true;
    },
    async fetchAllDetalOperation() {
      const res = await Req(`api/detal/operation/include`);

      if (!res.ok) return false;
      const result = await res.json();
      return result;
    }
  },
  mutations: {
    clearDetal(state) {
      state.detal = [];
    },
    addDetalPagination(state, res) {
      state.detal = state.detal.concat(res.rows);
      state.detalCount = res.rows.length ? res.count : 0;
    },
    reverseMidlevareDetal(state) {
      if (!state.middleware_detals.length) return false;
      state.detal = state.middleware_detals;
      state.middleware_detals = [];
    },
    detalToShipmentsSort(state, detal) {
      if (!state.middleware_detals.length) {
        state.middleware_detals = state.detal;
        state.detal = [];
      }

      for (const id of detal) {
        let check = true;
        for (const det_two of state.detal) {
          if (det_two.id == id) check = false;
        }
        if (check) {
          for (const item of state.middleware_detals) {
            if (item.id == id) state.detal.push(item);
          }
        } else check = false;
      }
      state.middleware_detals = state.detal;
    },
    addNewDetalToArr(state, detal) {
      state.detal.push(detal);
    },
    fetchUpdateDetalMutation(state, new_detal) {
      for (const inx in state.detal) {
        if (state.detal[inx].id == new_detal.id) state.detal[inx] = new_detal;
      }
    },
    addOneSelectDetal(state, detal) {
      state.select_detal = detal;
    },
    setDetalMutation(state, data) {
      state.detal = data;
    },
    filterDetalToArticle(state, str) {
      if (!str) state.detal = state.filterDetal;
      if (state.filterDetal.length == 0) state.filterDetal = state.detal;

      state.detal = state.filterDetal.filter(
        detal =>
          String(detal.articl).slice(0, String(str).length) == String(str) ||
          detal.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
      );
    },
    deleteDetalById(state, id) {
      state.detal = state.detal.filter(detal => detal.id != id);
      if (state.filterDetal.length)
        state.filterDetal = state.filterDetal.filter(detal => detal.id);
    },

    getAllDetalByProduct(state, product) {
      if (!state.middleware_detals.length)
        state.middleware_detals = state.detal;

      state.detal = state.middleware_detals;

      const newDetals = [];
      try {
        for (const det of state.detal) {
          for (const prod of product.detals) {
            let pars = null;
            try {
              if (product.listDetal) pars = JSON.parse(product.listDetal);
            } catch (e) {
              console.error(e);
            }
            if (prod.id == det.id) {
              const detal_new = det;
              if (pars && !product.fabricNumber) {
                for (const uu of pars) {
                  if (uu.det.id == det.id)
                    detal_new['kolvo_for_detal'] = uu.kol;
                }
              }
              newDetals.push(detal_new);
            }
          }
        }
      } catch (err) {
        console.error(err);
      }
      state.detal = newDetals;
    },
    clearFilterDetalByProduct(state) {
      if (!state.middleware_detals) return false;
      state.detal = state.middleware_detals.map(e => {
        if (e.kolvo_for_detal) e.kolvo_for_detal = 0;
        return e;
      });
    },
    filterToAttention(state) {
      if (state.tmp_attention.length == 0) state.tmp_attention = state.detal;
      else {
        state.detal = state.tmp_attention;
        return (state.tmp_attention = []);
      }
      state.detal = state.detal.filter(detal => detal.attention);
    },
    filterDetalToDate(state) {
      state.dete_id = sortState(state.detal, state.dete_id);
    },
    filterDetalToMyObject(state, user_id) {
      if (state.tmp_responsible.length == 0)
        state.tmp_responsible = state.detal;
      else {
        state.detal = state.tmp_responsible;
        return (state.tmp_responsible = []);
      }
      state.detal = state.detal.filter(detal => detal.responsibleId == user_id);
    },
    sortByNonOperationDetal(state, arr_operation) {
      if (state.tmp_operation.length == 0) state.tmp_operation = state.detal;

      if (arr_operation.length == state.detal.length)
        return (state.detal = state.tmp_operation);

      state.detal = [];
      for (const id of arr_operation) {
        for (const item of state.tmp_operation) {
          if (item.id == id) state.detal.push(item);
        }
      }
    },
    changeStatusDeficitDetal(state, status) {
      if (!state.middleware_detals.length)
        state.middleware_detals = state.detal;

      state.detal = state.middleware_detals;
      if (status == 'Все') return false;

      state.detal = state.detal.filter(el => {
        if (status == 'Заказано' && isShipments(el)) return el;
        else if (status == 'Не заказано' && !isShipments(el)) return el;
      });

      function isShipments(izd) {
        return (
          izd.detal_quantity +
            izd.metalloworking_kolvo -
            izd.deficit_by_sclad >=
          izd.min_remaining
        );
      }

      checlMinusTd();
    },
    changeDeficitDetal(state, props) {
      if (!state.middleware_detals.length)
        state.middleware_detals = state.detal;

      state.detal = state.middleware_detals;
      if (props.status == 'Все') return false;

      state.detal = state.detal.filter(el => {
        if (props.status == 'Общий' && el.deficit < 0) return el;
        if (props.status == 'По заказам покупателя' && el.shipments_kolvo > 0)
          return el;
      });

      state.detal = state.detal.sort((a, b) => a - b);
    },
    resetInKitsDetal(state) {
      state.detal = state.detal.map(el => {
        el.in_kit = 0;
        return el;
      });
    }
  }
};
