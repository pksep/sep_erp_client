import Req, { Reqi } from '../../js/req';
import { differencesShipments } from '@/js/';
/**
 * Working
 * Модель в БД
 * Содержит в себе Сборки или Металлообработки,
 * а также другую информацию по конкретному заказу.
 */

export default {
  state: {
    workings: [],
    workingsCount: 0,

    middleware_workings: []
  },
  getters: {
    getWorkings(state) {
      return state.workings;
    },
    getWorkingsCount(state) {
      return state.workingsCount;
    }
  },
  actions: {
    async fetchAllWorkings(ctx, archive = false) {
      const res = await Req(`api/working/all/${archive}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addAllWorkings', result);
    },
    async fetchAllWorkingsPagination(
      ctx,
      { archive = false, currentPage, searchString, modelsInclude }
    ) {
      const res = await Req(`api/working/pagination/${archive}`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          modelsInclude,
          page: currentPage,
          searchString
        })
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addAllWorkings', result);
    },
    async fetchWorkingsCount() {
      const res = await Req(`api/working/count/`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchBannedWorkers(ctx, _id) {
      const res = await Req(`api/working/banned/${_id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    /**
     * 
     * @param {*} ctx 
     * @param {*} data : {
     *  workers_complect: Array<{
     *    cbed_id: number,
     *    detal_id: number,
     *    my_kolvo: number,
     *    shipments_kolvo: number,
     *  }> 
     *  workers_data: {
     *    date_order: string,
          number_order: string,
          description: string,
          date_shipments: string,
          type: string
     *  }
     * }
     * @returns 
     */
    async fetchCreateWorking(ctx, data) {
      const res = await Req(`api/working/`, {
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
    async fetchOneWorking(ctx, _id) {
      const res = await Req(`api/working/one/${_id}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('addOneWorking', result);
      return result;
    },
    /**
     *
     * @param {*} ctx
     * @param {
     *  id_object: number,
     *  type_object: 'cbed' | 'prod' | 'detal'
     * }
     * @returns
     */
    async fetchWorkingByObject(ctx, { id_object, type_object }) {
      const res = await Req(
        `api/working/by_obj_id/${id_object}/${type_object}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchWorkingItemDelete(ctx, id_item) {
      const res = await Req(`api/working/items/${id_item}`, {
        method: 'delete'
      });
      if (!res) return false;
      return true;
    },
    async fetchUpdateWorkerItem(ctx, data) {
      return await Reqi(`api/working/items`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'PUT',
        body: JSON.stringify(data)
      });
    }
  },
  mutations: {
    clearWorkings(state) {
      state.workings = [];
    },
    addAllWorkings(state, workings) {
      if (workings?.rows) {
        state.workings = state.workings.concat(
          differencesShipments(workings.rows, 'date_order', false)
        );
        state.workingsCount = workings.count;
      } else {
        state.workings = differencesShipments(workings, 'date_order', false);
      }
    },
    addOneWorking(state, working) {
      state.workings.push(working);
    },
    deleteOneWorkign(state, _id) {
      state.workings = state.workings.filter(el => el.id != _id);
    },
    filterToSearchWorkings(state, str) {
      if (!state.middleware_workings.length)
        state.middleware_workings = state.workings;

      if (!str) return (state.workings = state.middleware_workings);

      state.workings = state.middleware_workings.filter(its => {
        let is_find = false;
        if (its?.items) {
          for (const item of its.items) {
            const obj = item?.detal || item?.cbed || item?.product;
            if (!obj) continue;

            const find =
              obj.articl?.slice(0, str.length).toLowerCase() ==
                str.toLowerCase() ||
              obj.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1;

            if (find) is_find = true;
          }
        }

        return is_find;
      });
    }
  }
};
