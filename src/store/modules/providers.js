import Req, { Reqi } from '../../js/req';
import { sortState, comparison } from '@/js/';

export default {
  state: {
    providers: [],
    onTimeProvider: [],
    oneProvider: {},

    tmp_attention: [],

    searchProvider: [],

    deliveries: [],
    waybills: [],
    waybillsCount: 0,
    waybills_sort: [],

    material: [],
    materialT: [],
    subtypeMaterial: [],

    sMaterial: [],
    sMaterialT: [],
    sMaterialPT: [],

    middleware_date_waylbill: [],

    date_is: '<'
  },
  getters: {
    allProvider(state) {
      return state.providers;
    },
    getSetProvider(state) {
      return state.oneProvider;
    },
    getAllDeliveries(state) {
      return state.deliveries;
    },

    getAllWaybills(state) {
      return state.waybills;
    },
    getAllWaybillsCount(state) {
      return state.waybillsCount;
    },

    getMaterialProvider(state) {
      return state.material;
    },
    getMaterialTProvider(state) {
      return state.materialT;
    },
    getMaterialPTProvider(state) {
      return state.subtypeMaterial;
    }
  },
  actions: {
    async fetchGetProviders(ctx) {
      const res = await Req(`api/provider`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('setAllProvider', result);
      return result;
    },
    async fetchGetProvidersArchive(ctx) {
      const res = await Req(`api/provider/archive/`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('setAllProvider', result);
      return result;
    },
    async addOneProvider(ctx, provider) {
      const res = await Req(`api/provider`, {
        method: 'POST',
        body: provider
      });
      if (!res.ok) return false;

      ctx.dispatch('fetchGetProviders');
    },
    async fetchProviderBan(ctx, id) {
      const res = await Req(`api/provider/ban/${id}`);
      if (!res.ok) return false;

      ctx.commit('removeProvider', id);
    },
    // ------------ Deliveries ------------
    async fetchNewDeliveries(ctx, data) {
      const res = await Req(`api/deliveries`, {
        method: 'POST',
        body: data
      });
      if (!res.ok) return false;
      return true;
    },
    async fetchGetDeliveries(ctx) {
      const res = await Req(`api/deliveries`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('setAllDeliveries', result);
      return result;
    },
    async updateDeliveries(ctx, data) {
      const res = await Req(`api/deliveries/update`, {
        method: 'POST',
        body: data
      });
      if (!res.ok) return false;
      return true;
    },
    // ---------- Waybill ----------
    async fetchGetDeliveriesComing(ctx) {
      const res = await Req(`api/waybill/deliveriedcoming`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('setAllDeliveries', result);
      return result;
    },
    async fetchPushWaybillCreate(ctx, data) {
      const res = await Req(`api/waybill/create`, {
        method: 'POST',
        body: data
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchPushWaybillUpdate(ctx, data) {
      const res = await Req(`api/waybill/update`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'PUT',
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async deleteComingById(ctx, coming_id) {
      const res = await Req(`api/waybill/${coming_id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      return coming_id;
    },
    async fetchWaybill(ctx, data) {
      const res = await Req(`api/waybill`, {
        query: {
          page: data.currentPage,
          start: data.start,
          end: data.end,
          searchString: data.searchString
        }
      });
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('setAllWaybill', result);
      return result;
    },
    async fetchWaybillById(ctx, waybill_id) {
      const res = await Reqi(`api/waybill/${waybill_id}`);
      return res;
    },
    /**
     * Получить список отгрузок по id сборки или МО
     * @param {*} ctx
     * @param {*} param1
     * @returns
     */
    async getWaybillByStockOrder(ctx, { stock_order_id, stock_type }) {
      const res = await Reqi(
        `api/waybill/getByStockOrder/${stock_order_id}/${stock_type}`
      );
      return res;
    },
    // ---------- END WAYBILL ----------
    async fetchAllProviderMaterialById(ctx, id) {
      const res = await Req(`api/material/materialprovider/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      ctx.commit('materialForProvider', result);
      return result;
    },

    async attachFileToProvider(ctx, data) {
      const res = await Req(
        `api/provider/files/${data.provider_id}/${data.file_id}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    }
  },
  mutations: {
    setAllWaybill(state, result) {
      state.waybills = state.waybills.concat(...result.rows);
      state.waybillsCount = result.rows.length
        ? result.count
        : state.waybills.length;
    },
    clearWaybill(state) {
      state.waybills = [];
    },
    setAllDeliveries(state, result) {
      state.deliveries = result;
    },
    setAllProvider(state, result) {
      state.providers = result;
    },
    removeProvider(state, id) {
      state.providers = state.providers.filter(provider => provider.id != id);
    },
    setProviderState(state, provider) {
      state.oneProvider = provider;
    },
    filterByMaterial(state, providers) {
      if (state.onTimeProvider.length == 0)
        state.onTimeProvider = state.providers;

      state.providers = [];
      for (const provider of state.onTimeProvider) {
        for (const mat_provider of providers) {
          if (mat_provider.id == provider.id) state.providers.push(provider);
        }
      }
    },
    clearFilterProviders(state) {
      if (state.onTimeProvider.length) state.providers = state.onTimeProvider;
    },
    materialForProvider(state, material) {
      state.material = material;
      for (const mat of material) {
        let check = false;
        if (mat.typeMaterial) {
          for (const inx in state.materialT) {
            if (state.materialT[inx].materials[0].id == mat.typeMaterial.id) {
              check = true;
              state.materialT[inx].materials.push(mat);
            }
          }
          if (!check)
            state.materialT.push({ ...mat.material, materials: [mat] });
          else check = false;
          if (!state.materialT.length)
            state.materialT.push({ ...mat.material, materials: [mat] });
        }

        check = false;
        if (mat.subtypeMaterial) {
          for (const inx in state.subtypeMaterial) {
            if (state.subtypeMaterial[inx].id == mat.subtypeMaterial.id) {
              check = true;
              if (
                state.subtypeMaterial[inx].materials &&
                state.subtypeMaterial[inx].materials.length
              )
                state.subtypeMaterial[inx].materials.push(mat);
              else state.subtypeMaterial[inx].materials = [mat];
            }
          }
          if (!check)
            state.subtypeMaterial.push({
              ...mat.subtypeMaterial,
              materials: [mat]
            });
          else check = false;
          if (!state.subtypeMaterial.length)
            state.subtypeMaterial.push({
              ...mat.subtypeMaterial,
              materials: [mat]
            });
        }
      }
    },
    searchProviderMaterial(state, tm) {
      if (!state.sMaterial.length) state.sMaterial = state.material;
      state.material = state.sMaterial;

      if (!tm) return;
      state.material = state.material.filter(
        t => t.name.slice(0, tm.length).toLowerCase() == tm.toLowerCase()
      );
    },
    searchProviderTMaterial(state, tm) {
      if (!state.sMaterialT.length) state.sMaterialT = state.materialT;
      state.materialT = state.sMaterialT;

      if (!tm) return;
      state.materialT = state.materialT.filter(
        t => t.name.slice(0, tm.length).toLowerCase() == tm.toLowerCase()
      );
    },
    searchProviderPTMaterial(state, tm) {
      if (!state.sMaterialPT.length) state.sMaterialPT = state.subtypeMaterial;

      state.subtypeMaterial = state.sMaterialPT;
      if (!tm) return;
      state.subtypeMaterial = state.subtypeMaterial.filter(
        t => t.name.slice(0, tm.length).toLowerCase() == tm.toLowerCase()
      );
    },
    clearMaterialCurrentProducts(state) {
      state.material = [];
      state.materialT = [];
      state.subtypeMaterial = [];

      state.sMaterial = [];
      state.sMaterialT = [];
      state.sMaterialPT = [];
    },
    searchProviderMutations(state, tm) {
      if (!state.searchProvider.length) state.searchProvider = state.providers;

      state.providers = state.searchProvider;
      if (!tm) return;

      state.providers = state.providers.filter(
        t =>
          String(t.inn).slice(0, String(tm).length) == String(tm) ||
          t.name.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    filterToAttentionProvider(state) {
      if (state.tmp_attention.length == 0)
        state.tmp_attention = state.providers;
      else {
        state.providers = state.tmp_attention;
        return (state.tmp_attention = []);
      }
      state.providers = state.providers.filter(detal => detal.attention);
    },
    filterProviderToDate(state) {
      state.date_is = sortState(state.providers, state.date_is);
    },
    filterComingData(state, range) {
      if (!state.middleware_date_waylbill.length)
        state.middleware_date_waylbill = state.waybills;

      const start = new Date(range.start).toLocaleDateString('ru-RU');
      const end = new Date(range.end).toLocaleDateString('ru-RU');
      state.waybills = state.middleware_date_waylbill.filter(el => {
        const dates = new Date(el.createdAt)
          .toLocaleString('ru-RU')
          .split(',')[0];
        if (
          dates &&
          comparison(start, dates, '<=') &&
          comparison(end, dates, '>=')
        )
          return el;
      });
    },
    removeWaybillById(state, id) {
      state.waybills = state.waybills.filter(el => el.id != id);
      state.middleware_date_waylbill = state.middleware_date_waylbill.filter(
        el => el.id != id
      );
    },
    findArticlNamesWaybils(state, str) {
      if (!state.waybills_sort.length) state.waybills_sort = state.waybills;

      state.waybills = state.waybills_sort;

      state.waybills = state.waybills.filter(way => {
        const el = JSON.parse(way.product);
        let find = false;
        for (const inx in el) {
          find =
            el[inx]?.art.slice(0, str.length).toLowerCase() ==
              str.toLowerCase() ||
            el[inx].name?.toLowerCase()?.indexOf(str.toLowerCase(), 0) != -1;
          if (inx == el.length - 1 || find) return find;
        }
      });
    }
  }
};
