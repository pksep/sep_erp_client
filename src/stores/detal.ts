import Req from '@/utils/req';
import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { GetOneDetalDto, GetRemainsDetalDto } from '@/stores/dto/detal.dto';
import { IzdType } from '@sep-erp-server/zod-shared';
import { myQuantityForDeficit } from '@/utils/deficits';
import { showMessage } from '@/utils';

const defaultState = {
  _detal: [],
  _filterDetal: [],
  _middleware_detals: [],
  _select_detal: null,
  _detalCount: 0,
  _tmp_attention: [],
  _tmp_operation: [],
  _tmp_responsible: []
};

export const useDetalStore = defineStore('detal', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    allDetal: state => state._detal,
    getOneSelectDetal: state => state._select_detal,
    allDetalCount: state => state._detalCount
  },
  actions: {
    async getAllDetalPagination(data) {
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
      this.addDetalPagination(result);
      return result;
    },
    async checkDesignationUniq(designation: string) {
      const res = await Req(`api/detal/designation/check`, {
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
    async getDetalRemains(data: GetRemainsDetalDto) {
      const res = await Req(`api/detal/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          page: data.page,
          searchString: data.searchString,
          listDetalIds: JSON.stringify(data.listDetalIds)
        })
      });
      if (!res.ok) return false;
      const result = await res.json();
      this.addDetalPagination(result);
      return result;
    },

    /**
     *
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns
     */
    async fetchIncludesDetal(data) {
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
    async createNewDetal(data) {
      const res = await Req(`api/detal`, {
        method: 'post',
        body: data
      });
      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      return result;
    },
    async deleteDetelyId(id) {
      const res = await Req(`api/detal/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      this.deleteDetalById(id);
    },
    async fetchUpdateDetal(data) {
      const res = await Req(`api/detal/update`, {
        method: 'post',
        body: data
      });

      const result = await res.json();

      if (!res.ok) return showMessage('', result.message, 'e');

      this.fetchUpdateDetalMutation(result);
      return result;
    },

    async getAllDetalsArchive() {
      const res = await Req(`api/detal/archive/`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setDetalMutation(result);

      return result;
    },
    async getAllDetals(data) {
      const light = data.light || false;
      const attributes = data.attributes || '[]';

      const res = await Reqi(`api/detal/all/${light}/${attributes}`);
      if (!res) return res;
      this.setDetalMutation(res);
    },

    async getOneDetal(data: GetOneDetalDto) {
      const result = await Reqi(`api/detal/one`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({
          id: data.id,
          modelsInclude: JSON.stringify(data.modelsInclude || [])
        })
      });
      if (result) this.addOneSelectDetal(result);
      return result;
    },
    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneDetalTechProcess(id) {
      const res = await Req(`api/detal/tech_by_id_detal/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchAllDetalOperation() {
      const res = await Req(`api/detal/operation/include`);

      if (!res.ok) return [];
      return await res.json();
    },
    /**
     * Получаем все дефицитные позиции для Сборок
     * @returns
     */
    async fetchDeficit(data) {
      const result = await Reqi(`api/detal/deficits`, {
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
    clearDetal() {
      this._detalCount = 0;
      this._detal = [];
    },
    reverseMidlevareDetal() {
      if (!this._middleware_detals.length) return false;
      this._detal = this._middleware_detals;
      this._middleware_detals = [];
    },
    fetchUpdateDetalMutation(new_detal) {
      for (const inx in this._detal) {
        if (this._detal[inx].id == new_detal.id) this._detal[inx] = new_detal;
      }
    },
    addOneSelectDetal(detal) {
      this._select_detal = detal;
    },
    setDetalMutation(data) {
      this._detal = data;
    },
    filterDetalToDesignation(str) {
      if (!str) this._detal = this._filterDetal;
      if (this._filterDetal.length == 0) this._filterDetal = this._detal;

      this._detal = this._filterDetal.filter(
        detal =>
          String(detal.designation).slice(0, String(str).length) ==
            String(str) ||
          detal.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
      );
    },
    deleteDetalById(id) {
      this._detal = this._detal.filter(detal => detal.id != id);
      if (this._filterDetal.length)
        this._filterDetal = this._filterDetal.filter(detal => detal.id);
    },
    addDetalPagination(res) {
      this._detal = this._detal.concat(res.rows);
      this._detalCount = res.rows.length ? res.count : 0;
    },
    clearFilterDetalByProduct() {
      if (!this._middleware_detals) return false;
      this._detal = this._middleware_detals.map(e => {
        if (e.kolvo_for_detal) e.kolvo_for_detal = 0;
        return e;
      });
    },
    resetInKitsDetal() {
      this._detal = this._detal.map(el => {
        el.in_kit = 0;
        return el;
      });
    },
    addDeficit(result) {
      const updatedRows = result.rows.map(detal => {
        return {
          ...detal,
          my_kolvo: myQuantityForDeficit(detal, IzdType.cbed)
        };
      });

      this.addDetalPagination({ count: result.count, rows: updatedRows });
    },
    /**
     * Очищаем польностью стор
     */
    resetState() {
      Object.assign(this, defaultState);
    }
  }
});
