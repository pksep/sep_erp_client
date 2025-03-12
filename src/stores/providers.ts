import { showMessage } from '@/utils';
import Req, { Reqi } from '@/utils/req';
import { IGetArchiveEntities, sortState } from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

export const useProvidersStore = defineStore('providers', {
  state: () => ({
    _providers: [],
    _providersCount: 0,
    _onTimeProvider: [],
    _oneProvider: null,

    _tmpAttention: [],

    _searchProvider: [],

    _deliveries: [],
    _deliveriesCount: 0,
    _waybills: [],
    _waybillsCount: 0,
    _waybillsSort: [],

    _material: [],
    _materialT: [],
    _subtypeMaterial: [],

    _sMaterial: [],
    _sMaterialT: [],
    _sMaterialPT: [],

    _middlewareDateWaylbill: [],

    _dateIs: '<'
  }),
  getters: {
    allProvider: state => state._providers,
    allProviderCount: state => state._providersCount,
    getSetProvider: state => state._oneProvider,
    getAllDeliveries: state => state._deliveries,
    getAllDeliveriesCount: state => state._deliveriesCount,
    getAllWaybills: state => state._waybills,
    getAllWaybillsCount: state => state._waybillsCount,
    getMaterialProvider: state => state._material,
    getMaterialTProvider: state => state._materialT,
    getMaterialPTProvider: state => state._subtypeMaterial
  },
  actions: {
    async checkNameUniq(name: string) {
      const res = await Req(`api/provider/name/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: name.trim() })
      });
      if (!res.ok) return 0;

      const result = await res.json();
      return result;
    },
    async fetchGetProviders() {
      const res = await Req(`api/provider`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllProvider(result);
      return result;
    },
    async fetchGetOneProvider(id: number) {
      const res = await Req(`api/provider/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setProviderState(result);
      return result;
    },
    async fetchAllProvidersPaginatoin(data) {
      const res = await Req(`api/provider/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllProviderPagination(result);
      return result;
    },
    async fetchGetProvidersArchive(data: IGetArchiveEntities) {
      const res = await Req(`api/provider/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllProvider(result);
      return result;
    },
    async addOneProvider(provider) {
      const res = await Req(`api/provider`, {
        method: 'POST',
        body: provider
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setProviderState(result);
      await this.fetchGetProviders();
      return result;
    },
    async fetchProviderBan(id) {
      const res = await Req(`api/provider/ban/${id}`);
      if (!res.ok) return false;

      this.removeProvider(id);
    },
    // ------------ Deliveries ------------
    async fetchNewDeliveries(data) {
      const res = await Req(`api/deliveries`, {
        method: 'POST',
        body: data
      });
      if (!res.ok) return false;
      return true;
    },
    async fetchGetDeliveries() {
      const res = await Req(`api/deliveries`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllDeliveries(result);
      return result;
    },

    async fetchGetDeliveriesPagination(data) {
      const res = await Req(`api/deliveries/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllDeliveriesPagination(result);
      return result;
    },
    async getOneDelivery(id: number) {
      const res = await Req(`api/deliveries/${id}`);
      if (!res.ok) return false;
      const result = res.json();
      return result;
    },

    async updateDeliveries(data) {
      const res = await Req(`api/deliveries/update`, {
        method: 'POST',
        body: data
      });
      if (!res.ok) return false;
      return true;
    },
    // ---------- Waybill ----------
    async fetchGetDeliveriesComing() {
      const res = await Req(`api/waybill/deliveriedcoming`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllDeliveries(result);
      return result;
    },

    async fetchPushWaybillCreate(data) {
      const res = await Req(`api/waybill/create`, {
        method: 'POST',
        body: data
      });
      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      const waybill = await this.fetchWaybillById(result.id);
      this._waybills.unshift(waybill);
      return waybill;
    },
    /**
     * @todo удалить. нигде не используется
     * @date 20.05.2024
     */
    async fetchPushWaybillUpdate(data) {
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
    /**
     * @todo удалить. нигде не используется
     * @date 20.05.2024
     */
    async deleteComingById(coming_id) {
      const res = await Req(`api/waybill/${coming_id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      return coming_id;
    },
    async fetchWaybill(data) {
      const res = await Req(`api/waybill/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'POST',
        body: JSON.stringify({
          page: data.currentPage,
          start: data.start,
          end: data.end,
          searchString: data.searchString
        })
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllWaybill(result);
      return result;
    },
    async fetchWaybillById(waybill_id: number) {
      const result = await Reqi(`api/waybill/${waybill_id}`);
      return result;
    },
    async getWaybillByStockOrder({ stock_order_id, stock_type }) {
      const res = await Reqi(
        `api/waybill/getByStockOrder/${stock_order_id}/${stock_type}`
      );
      return res;
    },
    // ---------- END WAYBILL ----------
    async fetchAllProviderMaterialById(id) {
      const res = await Req(`api/material/materialprovider/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.materialForProvider(result);
      return result;
    },

    async attachFileToProvider(data) {
      const res = await Req(
        `api/provider/files/${data.provider_id}/${data.file_id}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    setAllWaybill(result) {
      this._waybills = this._waybills.concat(result.rows);
      this._waybillsCount = result.rows.length
        ? result.count
        : this._waybills.length;
    },
    clearWaybill() {
      this._waybills = [];
    },
    setAllDeliveries(result) {
      this._deliveries = result;
    },
    clearDelivery() {
      this._deliveries = [];
    },
    setAllDeliveriesPagination(result) {
      this._deliveries = this._deliveries.concat(result.rows);
      this._deliveriesCount = result.rows.length ? result.count : 0;
    },
    setAllProvider(result) {
      this._providers = result;
    },
    removeProvider(id) {
      this._providers = this._providers.filter(provider => provider.id != id);
    },
    setProviderState(provider) {
      this._oneProvider = provider;
    },
    filterByMaterial(providers) {
      if (this._onTimeProvider.length == 0)
        this._onTimeProvider = this._providers;

      this._providers = [];
      for (const provider of this._onTimeProvider) {
        for (const mat_provider of providers) {
          if (mat_provider.id == provider.id) this._providers.push(provider);
        }
      }
    },
    clearFilterProviders() {
      if (this._onTimeProvider.length) this._providers = this._onTimeProvider;
    },
    materialForProvider(material) {
      this._material = material;
      for (const mat of material) {
        let check = false;
        if (mat.typeMaterial) {
          for (const inx in this._materialT) {
            if (this._materialT[inx].materials[0].id == mat.typeMaterial.id) {
              check = true;
              this._materialT[inx].materials.push(mat);
            }
          }
          if (!check)
            this._materialT.push({ ...mat.material, materials: [mat] });
          else check = false;
          if (!this._materialT.length)
            this._materialT.push({ ...mat.material, materials: [mat] });
        }

        check = false;
        if (mat.subtypeMaterial) {
          for (const inx in this._subtypeMaterial) {
            if (this._subtypeMaterial[inx].id == mat.subtypeMaterial.id) {
              check = true;
              if (
                this._subtypeMaterial[inx].materials &&
                this._subtypeMaterial[inx].materials.length
              )
                this._subtypeMaterial[inx].materials.push(mat);
              else this._subtypeMaterial[inx].materials = [mat];
            }
          }
          if (!check)
            this._subtypeMaterial.push({
              ...mat.subtypeMaterial,
              materials: [mat]
            });
          else check = false;
          if (!this._subtypeMaterial.length)
            this._subtypeMaterial.push({
              ...mat.subtypeMaterial,
              materials: [mat]
            });
        }
      }
    },
    searchProviderMaterial(tm) {
      if (!this._sMaterial.length) this._sMaterial = this._material;
      this._material = this._sMaterial;

      if (!tm) return;
      this._material = this._material.filter(
        t => t.name.slice(0, tm.length).toLowerCase() == tm.toLowerCase()
      );
    },
    searchProviderTMaterial(tm) {
      if (!this._sMaterialT.length) this._sMaterialT = this._materialT;
      this._materialT = this._sMaterialT;

      if (!tm) return;
      this._materialT = this._materialT.filter(
        t => t.name.slice(0, tm.length).toLowerCase() == tm.toLowerCase()
      );
    },
    searchProviderPTMaterial(tm) {
      if (!this._sMaterialPT.length) this._sMaterialPT = this._subtypeMaterial;

      this._subtypeMaterial = this._sMaterialPT;
      if (!tm) return;
      this._subtypeMaterial = this._subtypeMaterial.filter(
        t => t.name.slice(0, tm.length).toLowerCase() == tm.toLowerCase()
      );
    },
    clearMaterialCurrentProducts() {
      this._material = [];
      this._materialT = [];
      this._subtypeMaterial = [];

      this._sMaterial = [];
      this._sMaterialT = [];
      this._sMaterialPT = [];
    },
    searchProviderMutations(tm) {
      if (!this._searchProvider.length) this._searchProvider = this._providers;

      this._providers = this._searchProvider;
      if (!tm) return;

      this._providers = this._providers.filter(
        t =>
          String(t.inn).slice(0, String(tm).length) == String(tm) ||
          t.name.toLowerCase().indexOf(tm.toLowerCase(), 0) != -1
      );
    },
    filterToAttentionProvider() {
      if (this._tmpAttention.length == 0) this._tmpAttention = this._providers;
      else {
        this._providers = this._tmpAttention;
        return (this._tmpAttention = []);
      }
      this._providers = this._providers.filter(detal => detal.attention);
    },
    filterProviderToDate() {
      this._dateIs = sortState(this.providers, this.dateIs);
    },

    removeWaybillById(id) {
      this._waybills = this._waybills.filter(el => el.id != id);
      this._middlewareDateWaylbill = this._middlewareDateWaylbill.filter(
        el => el.id != id
      );
    },
    clearAllProvider() {
      this._providers = [];
    },
    setAllProviderPagination(result) {
      this._providers = this._providers.concat(result.rows);
      this._providersCount = result.rows.length ? result.count : 0;
    }
  }
});
