import Req, { Reqi } from '../../js/req';
import { comparison, toFormatString } from '../../js/';
import { sortDateShipmentsWorkings } from '../../js/methods';
import { returnKolvoCreate } from '../../js/operation';

export default {
  state: {
    metaloworkings: [],
    filter_metal: [],

    middleware: [],
    middleware_status: [],
    middleware_zag: [],
    middleware_date: []
  },
  getters: {
    getMetaloworkings(state) {
      return state.metaloworkings;
    }
  },
  actions: {
    async fetchMetaloworking({ commit }, isBan = false) {
      const res = await Req(`api/metaloworking/all/${isBan}`);
      if (!res.ok) return false;
      const result = await res.json();
      commit('allMetaloworking', result);
      return result;
    },
    async fetchMetalNoConduct({ commit }, isBan = false) {
      const res = await Req(`api/metaloworking/allnocomducted/${isBan}`);
      if (!res.ok) return false;
      const result = await res.json();
      commit('allMetaloworking', result);
      return result;
    },
    async fetchCreateMetaloworking(_, data) {
      const res = await Req(`api/metaloworking`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ ...data })
      });

      if (!res.ok) return false;
      return true;
    },
    async fetchUpdateMetaloworking(_, data) {
      const res = await Req(`api/metaloworking`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'put',
        body: JSON.stringify({ ...data })
      });

      if (!res.ok) return false;
      return true;
    },
    async fetchMetalloworkShapeBid(_, data) {
      const res = await Req(`api/metaloworking/shapebid`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (!res.ok) return false;
      const result = await res.json();

      return result;
    },
    /**
     * Получаем полную Задачу склада МО по ID
     * @param {*} _
     * @param {*} id
     * @returns
     */
    async fetchMetaloworkingById(_, id) {
      const res = await Reqi(`api/metaloworking/${id}`);
      return res;
    },
    async fetchMetalloworkingDelete({ commit }, id) {
      const res = await Req(`api/metaloworking/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      const result = await res.json();
      commit('deleteMetalloworking', id);
      return result;
    },
    async fetchCombackMetallowork({ commit }, id) {
      const res = await Req(`api/metaloworking/comback/${id}`, {
        method: 'put'
      });
      if (!res.ok) return false;
      const result = await res.json();
      commit('deleteMetalloworking', id);
      return result;
    },
    async fetchAllMetalloworkingTypeOperation({ commit }, op_id) {
      const res = await Req(`api/metaloworking/typeoperation/${op_id}`);
      if (!res.ok) return false;
      const result = await res.json();
      commit('allMetaloworkingOperation', result);
      return result;
    },
    async fetchResultWorkMetall({ commit }) {
      const res = await Req(`api/metaloworking/resultworks/`);
      if (!res.ok) return false;
      const result = await res.json();
      commit('allMetaloworkingOperation', result);
      commit('filterResultDateBuild');
      return result;
    },
    /**
     * Получаем excel таблицу Металлообработку в blob
     * @returns
     */
    async fetchExportExcelMetalloworking() {
      const res = await Req(`api/metaloworking/upload_to_excel`);
      if (!res.ok) return false;
      const blob = await res.blob();

      return blob;
    }
  },
  mutations: {
    clearMetallworking(state) {
      state.metaloworkings = [];
    },
    clearAllMetallworkingData(state) {
      state.metaloworkings = [];
      state.filter_metal = [];
      state.middleware = [];
      state.middleware_status = [];
      state.middleware_zag = [];
      state.middleware_date = [];
    },
    allMetaloworking(state, result) {
      state.metaloworkings = [];
      state.filter_metal = [];
      state.middleware = [];
      state.middleware_status = [];
      state.middleware_zag = [];
      state.middleware_date = [];

      const arr = [];

      for (const met of result) {
        if (met.number_order.split('_').length > 1)
          met.number_order = met.number_order.split('_')[0];
        met.tech_process = [];
        if (met.detal && met.detal.techProcesses)
          met.tech_process = met.detal.techProcesses;

        arr.push(met);
      }

      state.metaloworkings = arr;
    },
    sortMetalloworkignByPrecent(state) {
      state.metaloworkings = state.metaloworkings.sort(
        (a, b) => b.precentCreated - a.precentCreated
      );
    },
    deleteMetalloworking(state, id) {
      state.metaloworkings = state.metaloworkings.filter(
        metal => metal.id != id
      );
    },
    allMetaloworkingOperation(state, result) {
      state.metaloworkings = [];
      const arr = [];

      try {
        for (const r of result) {
          if (r.work.number_order.split('_').length > 1)
            r.work.number_order = r.work.number_order.split('_')[0];

          r.work.tech_process = [];
          if (r.work.detal && r.work.detal.techProcesses)
            r.work.tech_process = r.work.detal.techProcesses;

          const { description, id, ...operation } = r.operation;
          arr.push({
            ...operation,
            ...r.work,
            description,
            operation_id: id,
            mark: r.mark
          });
        }
      } catch (err) {
        console.log(err);
      }

      state.metaloworkings = arr;
    },
    /**
     * Фильтрация по массиву id деталей
     * @param {*} state
     * @param {*} detal_ids
     */
    filterMetaloworkingByShipments(state, detal_ids) {
      const new_arr = [];
      for (const met of state.metaloworkings) {
        for (const id of detal_ids) {
          if (!met.detal) continue;
          if (id === met.detal.id) new_arr.push(met);
        }
      }
      if (state.filter_metal.length == 0)
        state.filter_metal = state.metaloworkings;

      state.metaloworkings = sortDateShipmentsWorkings(new_arr);
    },
    breackFIlterMetal(state) {
      if (state.filter_metal.length) {
        state.metaloworkings = state.filter_metal;
        state.filter_metal = [];
      }
    },
    sortMaterialStatus(state, val) {
      if (state.middleware_status.length == 0)
        state.middleware_status = state.metaloworkings;

      state.metaloworkings = state.middleware_status;
      if (val == 'Все') return null;

      if (val == 'В работе')
        state.metaloworkings = state.middleware_status.filter(
          m =>
            m.kolvo_shipments - returnKolvoCreate(m) != 0 &&
            !returnKolvoCreate(m)
        );

      if (val == 'Готово')
        state.metaloworkings = state.middleware_status.filter(
          m => m.kolvo_shipments - returnKolvoCreate(m) < 1
        );
    },
    sortMetallZag(state, str) {
      if (!state.middleware_zag.length)
        state.middleware_zag = state.metaloworkings;
      if (!str) state.metaloworkings = state.middleware_zag;

      state.metaloworkings = state.middleware_zag.filter(
        metal =>
          (metal?.detal?.mat_za_obj &&
            metal?.detal?.mat_za_obj?.name
              .toLowerCase()
              ?.indexOf(str.toLowerCase(), 0) != -1) ||
          metal?.detal?.name.toLowerCase()?.indexOf(str.toLowerCase(), 0) !=
            -1 ||
          metal?.detal?.articl.toLowerCase()?.indexOf(str.toLowerCase(), 0) !=
            -1
      );
    },
    // Сортировка результат работ по дате
    filterRangeResultM(state, range) {
      if (!state.middleware_date.length)
        state.middleware_date = state.metaloworkings;

      const start = new Date(range.start).toLocaleDateString('ru-RU');
      const end = new Date(range.end).toLocaleDateString('ru-RU');
      state.metaloworkings = state.middleware_date.filter(el => {
        if (
          comparison(start, el.mark.date_build, '<=') &&
          comparison(end, el.mark.date_build, '>=')
        )
          return el;
      });
    },
    filterResultDateBuild(state) {
      state.metaloworkings = state.metaloworkings.sort((a, b) => {
        return (
          new Date(toFormatString(b?.mark.date_build)).getTime() -
          new Date(toFormatString(a?.mark.date_build)).getTime()
        );
      });
    }
  }
};
