import Req, { Reqi } from '@/js/req';
import { sortState } from '@/js/index';
import { defineStore, createPinia, setActivePinia } from 'pinia';
import { useAuthStore } from './auth';
const pinia = createPinia();
setActivePinia(pinia);
const authStore = useAuthStore();

export const useCbedStore = defineStore('cbed', {
  state: () => ({
    _cbed: [],
    _cbedCount: 0,
    _middleware_state: [],
    _filterCbed: [],
    _select_cbed: {},

    _tmp_attention: [],
    _tmp_operation: [],
    _tmp_responsible: []
  }),
  getters: {
    allCbed: state => state._cbed,
    totalCbedCount: state => state._cbedCount,
    getOneSelectCbEd: state => state._select_cbed
  },
  actions: {
    async openDraftsCbed(_id) {
      const drafts = await Reqi(`api/cbed/drafts/${_id}`);
      return drafts;
    },
    async createNewCbEd(data) {
      if (!authStore.getAuth) return 0;

      const res = await Req(`api/cbed`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async getAllCbedPagination(data) {
      if (!authStore.getAuth) return 0;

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
      this.addAllCbedPagination(result);
      return result;
    },

    async getAllCbed(data) {
      const light = data.light || false;
      const attributes = data.attributes || '[]';

      const res = await Req(`api/cbed/all/${light}/${attributes}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.addAllCbed(result);
      return result;
    },
    async getAllCbedArchive() {
      const res = await Req(`api/cbed/archive/`);
      if (!res.ok) return false;

      const result = await res.json();
      this.addAllCbed(result);
      return result;
    },
    async getAllCbedArticl() {
      const res = await Req(`api/cbed/articl`);
      if (!res.ok) return false;

      return await res.json();
    },

    async fetchCbedAva(id) {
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
    async getOneCbEdField(data) {
      const res = await Req(`api/cbed/field/${data.fields}/${data.id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },

    async getOneCbEdBelongs(id) {
      const res = await Req(`api/cbed/belongs/${id}/`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async attachFileToCbed(data) {
      const res = await Req(`api/cbed/files/${data.cbed_id}/${data.file_id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },

    async updateCbed(data) {
      if (!authStore.getAuth) return 0;

      const res = await Req(`api/cbed/update`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.updateCbedMutation(result);
      return result;
    },
    async deleteCbedById(id) {
      if (!authStore.getAuth) return 0;

      const res = await Req(`api/cbed/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      this.deleteCbedByIdMutation(id);
    },
    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneCbedTechProcess(id) {
      const res = await Req(`api/cbed/tech_by_id_cbed/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async getOneCbEdById(id) {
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
    async getOneCbEdSpetification(data) {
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
    async getAllChildrensListCbed(data) {
      const res = await Reqi(`api/cbed/recursive_childrens`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },
    reverseMidlevareCbed() {
      if (!this._middleware_state.length) return false;
      this._cbed = this._middleware_state;
      this._middleware_state = [];
    },
    clearCbed() {
      this._cbed = [];
    },
    cbedToShipmentsSort(cbed) {
      if (this._middleware_state.length == 0) {
        this._middleware_state = this._cbed;
        this._cbed = [];
      }

      for (const id of cbed) {
        let check = true;
        for (const cb_two of this._cbed) {
          if (cb_two.id == id) check = false;
        }
        if (check) {
          for (const item of this._middleware_state) {
            if (item.id == id) this._cbed.push(item);
          }
        } else check = false;
      }
    },
    addOneCbed(cbed) {
      this._cbed.push(cbed);
    },
    addAllCbed(cbed) {
      this._cbed = cbed;
    },
    clearAllCbed() {
      this._cbed = [];
    },
    addAllCbedPagination(cbed) {
      this._cbed = this._cbed.concat(cbed.rows);
      this._cbedCount = cbed.rows.length ? cbed.count : 0;
    },
    updateCbedMutation(cbed) {
      this._cbed = this._cbed.map(el => {
        return cbed.id === el.id ? cbed : el;
      });
    },
    setOneCbed(cbed) {
      this._select_cbed = cbed;
    },
    deleteCbedByIdMutation(id) {
      this._cbed = this._cbed.filter(cb => cb.id != id);
    },
    searchCbed(str) {
      if (!this._filterCbed.length) this._filterCbed = this._cbed;

      this._cbed = this._filterCbed;

      this._cbed = this._cbed.filter(
        prod =>
          prod.articl.slice(0, str.length).toLowerCase() == str.toLowerCase() ||
          prod.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
      );
    },
    getAllCbEdByProduct(product) {
      if (!this._middleware_state.length) this._middleware_state = this._cbed;

      this._cbed = this._middleware_state;

      const newCB = [];
      for (const cb of this._cbed) {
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
      this._cbed = newCB;
    },
    clearFilterCbedByProduct() {
      this._cbed = this._middleware_state.map(e => {
        if (e.kolvo_for_product) e.kolvo_for_product = 0;
        return e;
      });
    },
    filterToAttentionCbed() {
      if (this._tmp_attention.length == 0) this._tmp_attention = this._cbed;
      else {
        this._cbed = this._tmp_attention;
        return (this._tmp_attention = []);
      }
      this._cbed = this._cbed.filter(detal => detal.attention);
    },
    filterCbedToDate() {
      this.dete_id = sortState(this._cbed, this.dete_id);
    },
    filterCbedToMyObject(user_id) {
      if (this._tmp_responsible.length == 0) this._tmp_responsible = this._cbed;
      else {
        this._cbed = this._tmp_responsible;
        return (this._tmp_responsible = []);
      }
      this._cbed = this._cbed.filter(cbed => cbed.responsibleId == user_id);
    },
    sortByNonOperationCbed(arr_operation) {
      if (this._tmp_operation.length == 0) this._tmp_operation = this._cbed;

      if (arr_operation.length == this._cbed.length)
        return (this._cbed = this._tmp_operation);

      this._cbed = [];
      for (const id of arr_operation) {
        for (const item of this._tmp_operation) {
          if (item.id == id) this._cbed.push(item);
        }
      }
    },
    changeStatusDeficitCbed(status) {
      if (this._middleware_state.length < 1)
        this._middleware_state = this._cbed;

      this._cbed = this._middleware_state;
      if (status == 'Все') return false;

      this._cbed = this._cbed.filter(el => {
        if (status == 'Заказано' && isShipments(el)) return el;
        else if (status == 'Не заказано' && !isShipments(el)) return el;
      });

      function isShipments(izd) {
        return (
          izd.cbed_kolvo + izd.assemble_kolvo - izd.deficit_by_sclad >=
          izd.min_remaining
        );
      }
    },
    changeDeficitCbed(props) {
      if (this._middleware_state.length < 1)
        this._middleware_state = this._cbed;

      this._cbed = this._middleware_state;
      if (props.status == 'Все') return false;

      this._cbed = this._cbed.filter(el => {
        if (props.status == 'Общий' && el.deficit < 0) return el;
        if (props.status == 'По заказам покупателя' && el.shipments_kolvo > 0)
          return el;
      });

      this._cbed = this._cbed.sort((a, b) => a - b);
    },
    resetInKitsCbed() {
      this._cbed = this._cbed.map(el => {
        el.in_kit = 0;
        return el;
      });
    }
  }
});
