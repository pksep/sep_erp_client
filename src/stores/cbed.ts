import { defineStore } from 'pinia';
import { showMessage } from '@/utils';
import { GetIncludeCbedDto } from '@/stores/dto/cbed.dto';
import {
  CbedPaginationDtoZodType,
  CbedRecursiveChildrenDtoZodType,
  GetDeficitDtoZodType,
  GetOneCbedDtoZodType,
  IPaginationReturnData,
  ModelCbed,
  RecursiveGraphParentType,
  sortProductionItems,
  UpCreateCbedDtoZodType
} from '@pksep/zod-shared';

import useCbed from '@/api/cbed';

const defaultState = {
  _deficits: [],
  _deficitsCount: 0,
  _select_cbed: null,
  _cbedsWithOperationCount: 0,
  _tmp_attention: [],
  _tmp_operation: [],
  _tmp_responsible: []
};

export const useCbedStore = defineStore('cbed', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    cbedsWithOperations: state => state._cbedsWithOperationCount,
    getOneSelectCbEd: state => state._select_cbed,
    getDeficitPaginate: state => state._deficits,
    getDeficitsCount: state => state._deficitsCount
  },
  actions: {
    async openDraftsCbed(_id: number) {
      return await useCbed().fetchDraftsById(_id);
    },
    async createNewCbEd(
      data: UpCreateCbedDtoZodType
    ): Promise<ModelCbed | null> {
      const res = await useCbed().createCbed(data);
      if (!res) return null;
      return res;
    },
    async checkDesignationUniq(designation: string): Promise<boolean | number> {
      const res = await useCbed().checkCbedDesignationUniq(designation);
      if (!res) return null;
      return res;
    },

    /**
     * using
     * @param {*} data
     * @example {fields: 'documents', id}
     * @returns { documents: [], id }
     */
    async fetchIncludesCbed(
      data: GetIncludeCbedDto
    ): Promise<ModelCbed | null> {
      const res = await useCbed().fetchIncludesCbed(data);
      if (!res) return null;

      return res;
    },

    /**
     * @param {*} data
     * @example {includes: ['documents'], id}
     * @returns
     */
    async fetchGetShipmentsAndOrders(id: number): Promise<ModelCbed | null> {
      const res = await useCbed().fetchCbedShipmentsAndOrders(id);
      if (!res) return null;

      return res;
    },

    async getOneCbEdBelongs(id: number): Promise<ModelCbed> {
      const res = await useCbed().fetchCbedBelongs(id);
      if (!res) return null;

      return res;
    },

    async updateCbed(data: UpCreateCbedDtoZodType): Promise<ModelCbed | void> {
      const res = await useCbed().updateCbed(data);
      if (!res) return null;

      return res;
    },
    async deleteCbedById(id: number): Promise<void> {
      await useCbed().deleteCbedById(id);

      showMessage('', 'Сборочная единица успешно перенесён в архив', 's');
    },
    /**
     *  Получаем тех процесс и отсортированные операции
     * @param {*} id
     * @returns { id: Number, techProcesses: { ..., operations: []} }
     */
    async getOneCbedTechProcess(id: number): Promise<ModelCbed> {
      const res = await useCbed().fetchGetOneCbedTechProcess(id);
      if (!res) return null;
      return res;
    },
    async getOneCbEdById(data: GetOneCbedDtoZodType): Promise<ModelCbed> {
      const result = await useCbed().fetchById(data);
      this.setOneCbed(result);
      return result;
    },
    async getCbEdOperations(
      dto: Partial<CbedPaginationDtoZodType> = {}
    ): Promise<ModelCbed[]> {
      const fullDto = {
        page: 0,
        listCbed: '[]',
        ...dto
      } as CbedPaginationDtoZodType;

      try {
        const res = await useCbed().fetchCbedOperations(fullDto);

        this.setCbedWithOperationCount(res?.length || 0);

        return res;
      } catch (error) {
        this.setCbedWithOperationCount(0);
        console.error('Ошибка при получении данных', error);
        throw error;
      }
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
    async getAllChildrensListCbed(
      data: CbedRecursiveChildrenDtoZodType
    ): Promise<RecursiveGraphParentType> {
      const res = await useCbed().fetchCbedRecursiveChildren(data);
      return res;
    },

    /**
     * Получаем все дефицитные позиции для Сборок
     * @returns
     */
    async fetchDeficit(data: GetDeficitDtoZodType): Promise<ModelCbed[]> {
      try {
        const res = await useCbed().fetchCbedDeficits(data);

        if (!res) return null;

        this.addAllCbed(res);

        return res;
      } catch (error) {
        console.error(error);
      }
    },
    async fetchPaginateDeficit(data: GetDeficitDtoZodType) {
      const result = await useCbed().fetchDeficitWithPagination(data);

      this.addDeficit(result);
      this._deficits = sortProductionItems<ModelCbed>({
        itemToSort: this._deficits,
        shipmentPath: [['actual_shipment']],
        entityPath: []
      });

      return result;
    },
    clearAllDeficits() {
      this._deficitsCount = 0;
      this._deficits = [];
    },
    addDeficitPagination(cbed: IPaginationReturnData<ModelCbed>) {
      this._deficits = this._deficits.concat(cbed.rows);
      this._deficitsCount = cbed.rows.length ? cbed.count : 0;
    },
    setDeficitPagination(res: IPaginationReturnData<any>) {
      this._deficits = res.rows;
      this._deficitsCount = res.count;
    },
    setCbedWithOperationCount(count: number): void {
      this._cbedsWithOperationCount = count;
    },
    setOneCbed(cbed) {
      this._select_cbed = cbed;
    }
  }
});
