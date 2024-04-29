import Req, { Reqi } from '../../js/req';
import { differencesShipments, comparison, shipmentsNull } from '@/js/';

export default {
  state: {
    shipments: [],
    shipmentsCount: 0,
    shipments_parents: [],

    sh_complits: [],
    date_sort_shcomplit: [],
    str_sort_complit: [],

    variable_shipments: [],
    buyer_sort_shipments: [],
    date_sort_shipments: [],
    str_sort_shipments: [],

    one_shipments: {}
  },
  getters: {
    getShipmentsCount(state) {
      return state.shipmentsCount;
    },
    getShipments(state) {
      return state.shipments;
    },
    getOneShipments(state) {
      return state.one_shipments;
    },
    getParentsShipments(state) {
      return state.shipments_parents;
    },
    getShComplits(state) {
      return state.sh_complits;
    }
  },
  actions: {
    async fetchCreateShipments(ctx, data) {
      const res = await Reqi(`api/shipments`, {
        method: 'post',
        body: data
      });

      return res;
    },
    async fetchCreateShComplit(ctx, data) {
      const res = await Req(`api/shipments/shcheck`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      return true;
    },
    async fetchCreateShUpdate(ctx, data) {
      const res = await Req(`api/shipments/shcheckupdate`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      return true;
    },
    async fetchShComplitById(ctx, id) {
      const res = await Req(`api/shipments/shcomplite/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchShComplit(ctx) {
      const res = await Req(`api/shipments/shcheck`);
      if (!res.ok) return false;
      const result = await res.json();
      ctx.commit('allShComplit', result);
      return result;
    },
    async fetchCombackComplit(ctx, id) {
      const res = await Req(`api/shipments/combackcomplit/${id}`);
      if (!res.ok) return false;
      ctx.commit('deleteComplit', id);
      return true;
    },
    async fetchUpdateShipments(ctx, data) {
      const res = await Req(`api/shipments`, {
        method: 'put',
        body: data
      });
      if (!res.ok) return false;
      return true;
    },
    async fetchAllShipments(ctx, { light = false }) {
      const res = await Req(`api/shipments/all/${light}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('allShipments', result);
      return result;
    },
    async fetchAllShipmentsNoStatus(ctx, status = 2) {
      const res = await Req(`api/shipments/status/${status}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('allShipments', result);
      return result;
    },
    /**
     *
     * @param {*} ctx
     * @returns
     * @deprecated используйте {@link #fetchAllShipmentsPagination()} вместо этого метода.
     */
    async fetchAllShipmentsTo(ctx) {
      const res = await Req(`api/shipments/all/to/shipments/`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('allShipments', result);
      return result;
    },
    /**
     *
     * @param {*} ctx
     * @param {*} data {
     * 	paginate: number,
     * 	status: string,
     * 	date_range: {
     * 		start: new Date(),
     * 		end: new Date(),
     * 	},
     * buyer_id: number
     * }
     * @returns
     */
    async fetchAllShipmentsPagination(
      ctx,
      data = {
        offset: 0,
        status: 'all',
        date_range: {
          start: new Date(),
          end: new Date()
        },
        buyer_id: 0,
        search_str: null
      }
    ) {
      const res = await Req(`api/shipments/all/to/shipments_pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('allShipments', result);
      return result;
    },
    /**
     *
     * @param {*} ctx
     * @param {*} data = {
     * 	status: string,
     * 	date_range = {
     * 		start: new Date,
     * 		end: new Date()
     * 	},
     * 	buyer_id: number
     * }
     * @returns
     */
    async fetchShipmentsStatusCount(
      ctx,
      data = {
        status: 'Заказано,Просрочено',
        date_range: {
          start: new Date(),
          end: new Date()
        },
        buyer_id: 0,
        search_str: null
      }
    ) {
      const res = await Reqi(`api/shipments/count`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },
    async fetchDeleteShipments(ctx, id) {
      const res = await Req(`api/shipments/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      ctx.commit('deleteShipmentMutation', id);
    },
    /**
     *
     * @param {*} ctx
     * @param {*} data: {
     * 		id: number,
     *    includes: string[]
     * }
     * @returns
     */
    async fetchIncludesFolderSh(ctx, data) {
      const res = await Req(`api/shipments/getinclude/${data.id}/`, {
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
    async fetchIncludesAttributesSh(ctx, data) {
      const res = await Req(`api/shipments/getattribute/${data.id}/`, {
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
    async fetchAllShipmentsById(ctx, obj) {
      const res = await Req(`api/shipments/light/${obj.id}/${obj.light}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchAllIzdToShipments(ctx, id) {
      const res = await Req(`api/shipments/one/izd/${id}/`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },

    async fetchAllShipmentsAssemble(ctx, { light = false }) {
      const res = await Req(`api/shipments/assemble/${light}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('allShipments', result);
      return result;
    },

    async fetchAllShipmentsAssemblePagination(
      ctx,
      { light = false, currentPage, searchString, modelsInclude }
    ) {
      const res = await Req(`api/shipments/assemble/pagination/${light}`, {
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
      ctx.commit('allShipments', result);
      return result;
    },
    async fetchAllShipmentsMetaloworking(ctx, { light = false }) {
      const res = await Req(`api/shipments/metaloworking/${light}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('allShipments', result);
      return result;
    },
    async fetchDocumentsShipments(ctx, id) {
      const res = await Req(`api/shipments/documents/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    }
  },
  mutations: {
    clearShipments(state) {
      state.shipments = [];
    },
    allShipments(state, result) {
      if (result?.rows) {
        state.shipments = state.shipments.concat(
          differencesShipments(result.rows)
        );
        state.shipmentsCount = result.count;
      } else {
        state.shipments = differencesShipments(result);
      }
      shipmentsNull(state.shipments);
    },
    pushAddShipments(state, result) {
      state.shipments = result;
    },
    setOneShipment(state, shipments) {
      state.one_shipments = shipments;
    },
    deleteShipmentMutation(state, id) {
      state.shipments = state.shipments.filter(ship => ship.id != id);
    },
    filterToParentShipments(state, id) {
      state.shipments_parents = state.shipments.filter(ship => ship.id == id);
    },
    filterShipmentsToStatus(state, value) {
      if (state.variable_shipments.length == 0)
        state.variable_shipments = state.shipments;
      state.shipments = state.variable_shipments;
      if (value == 'Все') return false;

      state.shipments = state.shipments.filter(el => {
        if (value == 'Заказано')
          if (el.status == value || el.status == 'Просрочено') return el;
        if (el.status == value) return el;
      });
    },
    filterShipmentsToBuyer(state, buyerId) {
      if (!state.buyer_sort_shipments.length)
        state.buyer_sort_shipments = state.shipments;

      if (!buyerId) {
        state.shipments = state.buyer_sort_shipments;
        return (state.buyer_sort_shipments = []);
      }

      state.shipments = state.buyer_sort_shipments.filter(
        el => el.buyerId == buyerId
      );
    },

    setStatusShipments(state, sh_id) {
      for (const item of state.shipments) {
        if (item.id === sh_id) item.status = 'Отгружено';
      }
    },
    /**
     * Очищает все временные сорт state
     */
    clearFilters(state) {
      state.buyer_sort_shipments = [];
      state.variable_shipments = [];
      state.shipments_parents = [];
      state.date_sort_shipments = [];
    },
    /**
     * Получаем все отметки о выполнении
     */
    allShComplit(state, results) {
      state.sh_complits = differencesShipments(
        results,
        'date_shipments_fakt'
      ).reverse();
    },
    deleteComplit(state, id) {
      state.sh_complits = state.sh_complits.filter(el => el.id !== id);
    },
    filterShComplitData(state, range) {
      if (!state.date_sort_shcomplit.length)
        state.date_sort_shcomplit = state.sh_complits;

      const start = new Date(range.start).toLocaleDateString('ru-RU');
      const end = new Date(range.end).toLocaleDateString('ru-RU');
      state.sh_complits = state.date_sort_shcomplit.filter(el => {
        if (
          el.date_order &&
          comparison(start, el.date_shipments_fakt, '<=') &&
          comparison(end, el.date_shipments_fakt, '>=')
        )
          return el;
      });
    },
    filterShipmentsData(state, range) {
      if (!state.date_sort_shipments.length)
        state.date_sort_shipments = state.shipments;

      const start = new Date(range.start).toLocaleDateString('ru-RU');
      const end = new Date(range.end).toLocaleDateString('ru-RU');
      state.shipments = state.date_sort_shipments.filter(el => {
        if (
          comparison(start, el.date_order, '<=') &&
          comparison(end, el.date_order, '>=')
        )
          return el;
      });
    },
    searchShipments(state, str) {
      if (!state.str_sort_shipments.length)
        state.str_sort_shipments = state.shipments;

      state.shipments = state.str_sort_shipments;
      state.shipments = state.shipments.filter(
        el =>
          el.number_order.toLowerCase().indexOf(str.toLowerCase(), 0) != -1 ||
          ((el?.product?.name?.toLowerCase()?.indexOf(str.toLowerCase(), 0) !=
            -1 ||
            el?.product?.articl?.toLowerCase()?.indexOf(str.toLowerCase(), 0) !=
              -1) &&
            el?.product)
      );
    },
    searchComplitSh(state, str) {
      if (!state.str_sort_complit.length)
        state.str_sort_complit = state.sh_complits;

      state.sh_complits = state.str_sort_complit;
      state.sh_complits = state.sh_complits.filter(el => {
        const prod = el?.shipments?.product?.articl;
        if (prod && el.number_complit) {
          return (
            prod.slice(0, str.length).toLowerCase() == str.toLowerCase() ||
            prod.toLowerCase().indexOf(str.toLowerCase(), 0) != -1 ||
            el.number_complit.slice(0, str.length).toLowerCase() ==
              str.toLowerCase() ||
            el.number_complit.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
          );
        } else if (el.number_complit)
          return (
            el.number_complit.slice(0, str.length).toLowerCase() ==
              str.toLowerCase() ||
            el.number_complit.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
          );
        else
          return (
            el.number_order.slice(0, str.length).toLowerCase() ==
              str.toLowerCase() ||
            el.number_order.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
          );
      });
    },
    shComplitSearch(state, str) {
      if (!state.str_sort_complit.length)
        state.str_sort_complit = state.sh_complits;

      state.sh_complits = state.str_sort_complit;

      state.sh_complits = state.sh_complits.filter(complit => {
        for (const way of complit.shipments) {
          const arr_one = JSON.parse(way.list_cbed_detal);
          const arr_two = JSON.parse(way.list_hidden_cbed_detal);
          const arr = arr_one.concat(arr_two);

          let find = false;
          for (const inx in arr) {
            const item = arr[inx].obj;
            find =
              item?.articl.slice(0, str.length).toLowerCase() ==
                str.toLowerCase() ||
              item.name?.toLowerCase()?.indexOf(str.toLowerCase(), 0) != -1;

            if (inx == arr[inx].length - 1 || find) return find;
          }
        }
      });
    }
  }
};
