import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { GetAllCbedData } from '@/stores/interfaces/cbed/interfaces';
import {
  GetIncludeCbedDto,
  GetOneCbedDto,
  GetRemainsCbedDto
} from '@/stores/dto/cbed.dto';
import { IpaginationReturnData, IzdType } from '@sep-erp-server/zod-shared';
import { myQuantityForDeficit } from '@/utils/deficits';
import { showMessage } from '@/utils';

const defaultState = {
  _cbed: [],
  _cbedCount: 0,
  _middleware_state: [],
  _filterCbed: [],
  _select_cbed: null,

  _tmp_attention: [],
  _tmp_operation: [],
  _tmp_responsible: []
};

export const useCbedStore = defineStore('cbed', {
  state: () => ({
    ...defaultState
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
      const res = await Req(`api/cbed`, {
        method: 'post',
        body: data
      });

      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      return result;
    },
    async getAllCbedPagination(data) {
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
    async getCbedRemains(data: GetRemainsCbedDto) {
      const res = await Req(`api/cbed/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          page: data.page,
          searchString: data.searchString,
          listCbedIds: JSON.stringify(data.listCbedIds)
        })
      });
      if (!res.ok) return false;
      const result = await res.json();
      this.addAllCbedPagination(result);
      return result;
    },
    async checkDesignationUniq(designation: string) {
      const res = await Req(`api/cbed/designation/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ designation: designation.trim() })
      });
      if (!res.ok) return true;

      const result = await res.json();
      return result;
    },
    async getAllCbed(data: GetAllCbedData) {
      const light = data.light || false;
      const relativeId = data?.relativeId || 0;
      const attributes = data?.attributes || '[]';

      const res = await Req(
        `api/cbed/all/${light}/${attributes}/${relativeId}`
      );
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

    /**
     * using
     * @param {*} data
     * @example {fields: 'documents', id}
     * @returns { documents: [], id }
     */
    async fetchIncludesCbed(data: GetIncludeCbedDto) {
      const res = await Req(`api/cbed/getinclude/${data.id}/`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({
          includes: data?.includes || []
        })
      });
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
      const res = await Req(`api/cbed/update`, {
        method: 'post',
        body: data
      });

      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      this.updateCbedMutation(result);
      return result;
    },
    async deleteCbedById(id) {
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
    async getOneCbEdById(data: GetOneCbedDto) {
      const result = await Reqi(`api/cbed/one`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({
          id: data.id,
          modelsInclude: JSON.stringify(data?.modelsInclude || [])
        })
      });
      this.setOneCbed(result);
      return result;
    },
    async getCbEdOperations() {
      const res = await Req(`api/cbed/operation`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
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
      const res = await Reqi(`api/cbed/recursive-childrens`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },
    /**
     * Получаем все дефицитные позиции для Сборок
     * @returns
     */
    async fetchDeficit(data) {
      const result = await Reqi(`api/cbed/deficits`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!result) return false;

      this.addDeficit(result);
      return true;
    },
    reverseMidlevareCbed() {
      if (!this._middleware_state.length) return false;
      this._cbed = this._middleware_state;
      this._middleware_state = [];
    },
    clearCbed() {
      this._cbed = [];
    },
    addAllCbed(cbed) {
      this._cbed = cbed;
    },
    clearAllCbed() {
      this._cbedCount = 0;
      this._cbed = [];
    },
    addAllCbedPagination(cbed: IpaginationReturnData) {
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
          prod.designation.slice(0, str.length).toLowerCase() ==
            str.toLowerCase() ||
          prod.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
      );
    },
    clearFilterCbedByProduct() {
      this._cbed = this._middleware_state.map(e => {
        if (e.kolvo_for_product) e.kolvo_for_product = 0;
        return e;
      });
    },
    resetInKitsCbed() {
      this._cbed = this._cbed.map(el => {
        el.in_kit = 0;
        return el;
      });
    },
    addDeficit(result) {
      const updatedRows = result.rows.map(cbed => {
        return {
          ...cbed,
          my_kolvo: myQuantityForDeficit(cbed, IzdType.cbed)
        };
      });

      this.addAllCbedPagination({ count: result.count, rows: updatedRows });
    },
    /**
     * Очищаем польностью стор
     */
    resetState() {
      Object.assign(this, defaultState);
    }
  }
});
