import Req from '@/utils/req';
import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import {
  DetalPaginationDtoType,
  GetDetalDeficitDtoType,
  GetIncludeDetalDtoType,
  GetOneDetalDtoType,
  GetRemainsDetalDtoType,
  IGetArchiveEntities,
  IPaginationReturnData,
  IResponseRowsPagination,
  ModelDetalDeficit,
  ModelDetal,
  UpCreateDetalDtoType,
  sortProductionItems,
  QueueResponseType
} from '@sep-erp-server/zod-shared';
import { showMessage } from '@/utils';
import { debounce } from 'lodash';

let debouncedFetch = null;

const defaultState = {
  _detal: [],

  _middleware_detals: [],
  _select_detal: null,
  _detalsWithOperationCount: 0,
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
    detalsWithOperations: state => state._detalsWithOperationCount,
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
          relativeData: data.relativeData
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
      const result: QueueResponseType<ModelDetal> = await res.json();

      if (!res.ok) {
        showMessage('', result.message, 'e');
        return;
      }

      return result.data;
    },
    async deleteDetelyId(id: number): Promise<ModelDetal> {
      const res = await Req(`api/detal/${id}`, {
        method: 'delete'
      });
      if (!res.ok) {
        showMessage(
          'Ошибка',
          'К сожалению, на сервер деталь не дошла, мы работаем над исправлением',
          'e'
        );
        return null;
      }
      showMessage('Успешно', 'Деталь успешно перенесена в архив', 's');
      const result = await res.json();
      this.deleteDetalById(id);

      return result;
    },
    async fetchUpdateDetal(data: UpCreateDetalDtoType): Promise<ModelDetal> {
      const res = await Req(`api/detal/update`, {
        method: 'post',
        body: data
      });

      const result: QueueResponseType<ModelDetal> = await res.json();

      if (!res.ok) {
        showMessage('', result.message, 'e');
        return;
      }
      this.fetchUpdateDetalMutation(result.data);
      return result.data;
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
    async fetchAllDetalOperation(): Promise<ModelDetal[]> {
      const res = await Req(`api/detal/operation/include`);

      if (!res.ok) {
        this.setDetalsWithOperationCount(0);
        return [];
      }
      const result = await res.json();

      this.setDetalsWithOperationCount(result?.length || 0);

      return result;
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

        this._detal = sortProductionItems<ModelDetal>({
          itemToSort: this._detal,
          shipmentPath: [['shipment']],
          entityPath: []
        });

        return res;
      } catch (error) {
        console.error(error);
      }
    },
    clearDetal() {
      this._detalCount = 0;
      this._detal = [];
    },
    setDetalsWithOperationCount(count: number): void {
      this._detalsWithOperationCount = count;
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
    deleteDetalById(id) {
      this._detal = this._detal.filter(detal => detal.id != id);

      if (this._detalCount) this._detalCount--;
    },
    addDetalPagination(res) {
      this._detal = this._detal.concat(res.rows);
      this._detalCount = res.count;
    },
    setDetalPagination(res) {
      this._detal = res.rows;
      this._detalCount = res.count;
    },
    clearFilterDetalByProduct() {
      if (!this._middleware_detals) return false;
      this._detal = this._middleware_detals.map(e => {
        if (e.kolvo_for_detal) e.kolvo_for_detal = 0;
        return e;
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

    setProductById(id: number, detal): void {
      const item = this._detal.find(item => item.id === id);

      if (item) {
        Object.assign(item, detal);
      }
    }
  }
});
