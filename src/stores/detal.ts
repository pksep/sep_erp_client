import useDetalApi from '@/api/detal';
import { defineStore } from 'pinia';
import {
  DetalPaginationDtoType,
  GetIncludeDetalDtoType,
  GetOneDetalDtoType,
  GetRemainsDetalDtoType,
  IGetArchiveEntities,
  IPaginationReturnData,
  IResponseRowsPagination,
  ModelDetalDeficit,
  ModelDetal,
  UpCreateDetalDtoType
} from '@pksep/zod-shared';
import { showMessage } from '@/utils';
import { debounce } from 'lodash';
import type { PaginationApplyGuard } from '@/stores/interfaces/tables';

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
      deleteOlds = false,
      shouldApply?: PaginationApplyGuard
    ): Promise<IPaginationReturnData<ModelDetal> | null> {
      const res = await useDetalApi().fetchAllDetalPagination(data);
      if (!res) return null;

      // Устаревший ответ не должен заменять результат более нового поиска.
      if (shouldApply && !shouldApply()) return res;

      if (deleteOlds || data.page === 0) {
        this.setDetalPagination(res);
      } else {
        this.addDetalPagination(res);
      }

      return res;
    },

    /**
     * Загружает страницу деталей без debounce и возвращает результат запроса.
     * @param data Параметры пагинации и фильтрации деталей.
     * @param deleteOlds Флаг очистки старых строк перед записью результата.
     * @param shouldApply Проверка актуальности ответа перед записью в store.
     */
    async fetchAllDetalPagination(
      data: DetalPaginationDtoType,
      deleteOlds = false,
      shouldApply?: PaginationApplyGuard
    ): Promise<IPaginationReturnData<ModelDetal> | null> {
      // Используем существующую реализацию записи результата в стор без задержки debounce.
      return await this._getAllDetalPagination(data, deleteOlds, shouldApply);
    },

    getAllDetalPagination(data: DetalPaginationDtoType, deleteOlds = false) {
      if (!debouncedFetch) {
        debouncedFetch = debounce(this._getAllDetalPagination, 300);
      }
      debouncedFetch(data, deleteOlds);
    },

    async checkDesignationUniq(
      designation: string
    ): Promise<number | boolean | null> {
      const res = await useDetalApi().checkDesignationUniq(designation);
      if (!res) return null;

      return res;
    },

    async getDetalRemains(
      data: GetRemainsDetalDtoType
    ): Promise<IPaginationReturnData<ModelDetal> | null> {
      const res = await useDetalApi().fetchDetalRemains(data);
      if (!res) return null;

      if (data.page === 0) {
        this.setDetalPagination(res);
      } else {
        this.addDetalPagination(res);
      }
      return res;
    },

    async fetchIncludesDetal(
      data: GetIncludeDetalDtoType & { id: number }
    ): Promise<ModelDetal | null> {
      const res = await useDetalApi().fetchIncludes(data);

      if (!res) return null;

      return res;
    },

    async fetchGetShipmentsAndOrders(id: number): Promise<ModelDetal | null> {
      const res = await useDetalApi().fetchShipmentsAndOrders(id);
      if (!res) return null;

      return res;
    },

    async createNewDetal(
      data: UpCreateDetalDtoType
    ): Promise<ModelDetal | null> {
      const res = await useDetalApi().createDetal(data);
      if (!res) return null;

      return res;
    },

    async deleteDetelyId(id: number): Promise<ModelDetal | null> {
      const res = await useDetalApi().deleteDetal(id);
      if (!res) return null;

      showMessage('Успешно', 'Деталь успешно перенесено в архив', 's');
      this.deleteDetalById(id);
      return res;
    },

    async fetchUpdateDetal(
      data: UpCreateDetalDtoType
    ): Promise<ModelDetal | null> {
      const res = await useDetalApi().updateDetal(data);
      if (!res) return null;

      const result = res;

      this.fetchUpdateDetalMutation(result);
      return result;
    },

    async getAllDetalsArchive(
      data: IGetArchiveEntities
    ): Promise<ModelDetal[] | null> {
      const res = await useDetalApi().fetchAllDetalsArchive(data);
      if (!res) return null;

      this.setDetalMutation(res);

      return res;
    },

    async getOneDetal(data: GetOneDetalDtoType): Promise<ModelDetal | null> {
      const result = await useDetalApi().fetchGetDetal(data);
      if (result) this.addOneSelectDetal(result);
      return result;
    },

    async getOneDetalTechProcess(id: number): Promise<ModelDetal | null> {
      return await useDetalApi().fetchGetOneDetalTechProcess(id);
    },

    async fetchAllDetalOperation(
      dto: Partial<DetalPaginationDtoType> = {}
    ): Promise<ModelDetal[]> {
      const fullDto = {
        page: 0,
        ...dto
      } as DetalPaginationDtoType;

      try {
        const res = await useDetalApi().fetchAllDetalOperation(fullDto);
        this.setDetalsWithOperationCount(res?.length || 0);
        return res;
      } catch (error) {
        this.setDetalsWithOperationCount(0);
        console.error('Ошибка при получении данных', error);
        throw error;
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
