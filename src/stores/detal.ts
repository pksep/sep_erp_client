import Req from '@/utils/req';
import { checlMinusTd } from '@/workers';
import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
  AddFileToDetalDtoZodType,
  DetalPaginationDtoType,
  GetDetalDeficitDtoType,
  GetIncludeDetalDtoType,
  GetOneDetalDtoType,
  GetRemainsDetalDtoType,
  GetDetalDeficitDto,
  IGetArchiveEntities,
  IPaginationReturnData,
  IResponseRowsPagination,
  ModelDetalDeficit,
  ModelDetal,
  sortState,
  UpCreateDetalDtoType
} from '@sep-erp-server/zod-shared';
import { showMessage } from '@/utils';
import { debounce } from 'lodash';

let debouncedFetch = null;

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
    async _getAllDetalPagination(
      data: DetalPaginationDtoType,
      deleteOlds = false
    ): Promise<boolean> {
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
      if (deleteOlds || data.page === 0) {
        this.setDetalPagination(result);
      } else {
        this.addDetalPagination(result);
      }

      return result;
    },
    getAllDetalPagination(data, deleteOlds = false) {
      if (!debouncedFetch) {
        debouncedFetch = debounce(this._getAllDetalPagination, 300);
      }
      debouncedFetch(data, deleteOlds);
    },
    async checkDesignationUniq(designation: string): Promise<number | boolean> {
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
    async getDetalRemains(
      data: GetRemainsDetalDtoType
    ): Promise<IPaginationReturnData<ModelDetal>> {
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
      if (!res.ok) return null;
      const result = await res.json();
      if (data.page === 0) {
        this.setDetalPagination(result);
      } else {
        this.addDetalPagination(result);
      }
      return result;
    },
    /**
     *
     * @param {*} data
     * @example {attributes: ['documents'], id}
     * @returns
     */
    async fetchIncludesAttributesDetal(data) {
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
    /**
     *
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns
     */
    async fetchIncludesDetal(
      data: GetIncludeDetalDtoType & { id: number }
    ): Promise<ModelDetal> {
      const res = await Req(`api/detal/getinclude/${data.id}`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = res.json();
      return result;
    },

    /**
     *
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns
     */
    async fetchGetShipmentsAndOrders(id: number): Promise<ModelDetal> {
      const res = await Req(`api/detal/shipments/${id}`);
      if (!res.ok) return null;

      const result = res.json();
      return result;
    },
    async createNewDetal(data: UpCreateDetalDtoType): Promise<ModelDetal> {
      const res = await Req(`api/detal`, {
        method: 'post',
        body: data
      });
      const result = await res.json();

      if (!res.ok) {
        showMessage('', result.message, 'e');
        return;
      }

      return result;
    },
    async deleteDetelyId(id: number): Promise<ModelDetal> {
      const res = await Req(`api/detal/${id}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage(
          'Ошибка',
          'К сожалению, на сервер файл не дошел, мы работаем над исправлением',
          'e'
        );
        return null;
      }
      showMessage('Успешно', 'Файл успешно перенесён в архив', 's');
      const result = await res.json();
      this.deleteDetalById(id);
      return result;
    },
    async fetchUpdateDetal(data: UpCreateDetalDtoType): Promise<ModelDetal> {
      const res = await Req(`api/detal/update`, {
        method: 'post',
        body: data
      });

      const result = await res.json();

      if (!res.ok) {
        showMessage('', result.message, 'e');
        return;
      }
      this.fetchUpdateDetalMutation(result);
      return result;
    },
    async getAllDetalsArchive(
      data: IGetArchiveEntities
    ): Promise<ModelDetal[]> {
      const res = await Req(`api/detal/archive/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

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
    async fetchDetalsRemains() {
      const res = await Reqi(`api/detal/remains`);
      if (!res) return res;
      this.setDetalMutation(res);
    },

    async getOneDetal(data: GetOneDetalDtoType): Promise<ModelDetal> {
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
    async getOneDetalTechProcess(id: number): Promise<ModelDetal> {
      const res = await Req(`api/detal/tech_by_id_detal/${id}`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async getOneDetalSpetification(data: {
      id: number;
      is_full: boolean;
    }): Promise<ModelDetal> {
      const res = await Req(
        `api/detal/one/spetification/${data.id}/${data.is_full}`
      );
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async fetchAddFilesForDetal(
      data: AddFileToDetalDtoZodType
    ): Promise<boolean> {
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
    async fetchAllDetalOperation(): Promise<ModelDetal[]> {
      const res = await Req(`api/detal/operation/include`);

      if (!res.ok) return [];
      return await res.json();
    },
    /**
     * Получаем все дефицитные позиции для Сборок
     * @returns
     */
    async fetchDeficit(
      data: GetDetalDeficitDtoType
    ): Promise<IResponseRowsPagination<ModelDetalDeficit> | null> {
      try {
        const result = await Req(`api/detal/deficits`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });

        if (!result.ok) return null;

        const res = await result.json();

        this.addDeficit(res);

        return res;
      } catch (error) {
        console.error(error);
      }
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
    detalToShipmentsSort(detal) {
      if (!this._middleware_detals.length) {
        this._middleware_detals = this._detal;
        this._detal = [];
      }

      for (const id of detal) {
        let check = true;
        for (const det_two of this._detal) {
          if (det_two.id == id) check = false;
        }
        if (check) {
          for (const item of this._middleware_detals) {
            if (item.id == id) this._detal.push(item);
          }
        } else check = false;
      }
      this._middleware_detals = this._detal;
    },
    addNewDetalToArr(detal) {
      this._detal.push(detal);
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
      this._detalCount = res.count;
    },
    setDetalPagination(res) {
      this._detal = res.rows;
      this._detalCount = res.count;
    },
    getAllDetalByProduct(product) {
      if (!this._middleware_detals.length)
        this._middleware_detals = this._detal;

      this._detal = this._middleware_detals;

      const newDetals = [];
      try {
        for (const det of this._detal) {
          for (const detal of product.detals) {
            let pars = null;
            try {
              if (product.listDetal) pars = product.listDetal;
            } catch (e) {
              // Intentionally ignoring the error
            }
            if (detal.id == det.id) {
              const detal_new = det;
              if (pars && !product.designation) {
                for (const uu of pars) {
                  if (uu.id == det.id)
                    detal_new['kolvo_for_detal'] = uu.quantity;
                }
              }
              newDetals.push(detal_new);
            }
          }
        }
      } catch (err) {
        // Intentionally ignoring the error
      }
      this._detal = newDetals;
    },
    clearFilterDetalByProduct() {
      if (!this._middleware_detals) return false;
      this._detal = this._middleware_detals.map(e => {
        if (e.kolvo_for_detal) e.kolvo_for_detal = 0;
        return e;
      });
    },
    filterToAttention() {
      if (this._tmp_attention.length == 0) this._tmp_attention = this._detal;
      else {
        this._detal = this._tmp_attention;
        return (this._tmp_attention = []);
      }
      this._detal = this._detal.filter(detal => detal.attention);
    },
    filterDetalToDate() {
      this.dete_id = sortState(this._detal, this.dete_id);
    },
    filterDetalToMyObject(user_id) {
      if (this._tmp_responsible.length == 0)
        this._tmp_responsible = this._detal;
      else {
        this._detal = this._tmp_responsible;
        return (this._tmp_responsible = []);
      }
      this._detal = this._detal.filter(detal => detal.responsibleId == user_id);
    },
    sortByNonOperationDetal(arr_operation) {
      if (this._tmp_operation.length == 0) this._tmp_operation = this._detal;

      if (arr_operation.length == this._detal.length)
        return (this._detal = this._tmp_operation);

      this._detal = [];
      for (const id of arr_operation) {
        for (const item of this._tmp_operation) {
          if (item.id == id) this._detal.push(item);
        }
      }
    },
    changeStatusDeficitDetal(status) {
      if (!this._middleware_detals.length)
        this._middleware_detals = this._detal;

      this._detal = this._middleware_detals;
      if (status == 'Все') return false;

      this._detal = this._detal.filter(el => {
        if (status == 'Заказано' && isShipments(el)) return el;
        else if (status == 'Не заказано' && !isShipments(el)) return el;
      });

      function isShipments(izd) {
        return (
          izd.quantity + izd.production_ordered - izd.deficit_by_sclad >=
          izd.min_remaining
        );
      }

      checlMinusTd();
    },
    changeDeficitDetal(props) {
      if (!this._middleware_detals.length)
        this._middleware_detals = this._detal;

      this._detal = this._middleware_detals;
      if (props.status == 'Все') return false;

      this._detal = this._detal.filter(el => {
        if (props.status == 'Общий' && el.deficit < 0) return el;
        if (props.status == 'По заказам покупателя' && el.shipments_kolvo > 0)
          return el;
      });

      this._detal = this._detal.sort((a, b) => a - b);
    },
    resetInKitsDetal() {
      this._detal = this._detal.map(el => {
        el.in_kit = 0;
        return el;
      });
    },
    resetWorkpiceCharacterization(config?: { only?: string[] }) {
      if (config?.only) {
        config.only?.map(
          item => (this._select_detal.workpiece_characterization[item] = null)
        );
      } else {
        if (this._select_detal) {
          this._select_detal.workpiece_characterization = null;
        }
      }
      this.addOneSelectDetal(this._select_detal);
    },
    addDeficit(result: IResponseRowsPagination<ModelDetalDeficit>) {
      this._detalCount = result.count;

      if (!this._detal || this._detal.length === 0) {
        this.setDetalMutation(result.rows);
      } else {
        this._detal = this._detal.concat(result.rows);
      }
    },
    /**
     * Очищаем польностью стор
     */
    resetState() {
      Object.assign(this, defaultState);
    },
    setProductById(id: number, detal): void {
      const item = this._detal.find(item => item.id === id);

      if (item) {
        Object.assign(item, detal);
      }
    }
  }
});
