import useDetalApi from '@/api/detal';
import { defineStore } from 'pinia';
import {
  DetalPaginationDtoType,
  GetIncludeDetalDtoType,
  GetOneDetalDtoType,
  ModelDetal,
  UpCreateDetalDtoType
} from '@pksep/zod-shared';
import { showMessage } from '@/utils';

const defaultState = {
  _select_detal: null,
  _detalsWithOperationCount: 0,
  _tmp_attention: [],
  _tmp_operation: [],
  _tmp_responsible: []
};

export const useDetalStore = defineStore('detal', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    detalsWithOperations: state => state._detalsWithOperationCount,
    getOneSelectDetal: state => state._select_detal
  },
  actions: {
    async checkDesignationUniq(
      designation: string
    ): Promise<number | boolean | null> {
      const res = await useDetalApi().checkDesignationUniq(designation);
      if (!res) return null;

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

      return res;
    },

    async fetchUpdateDetal(
      data: UpCreateDetalDtoType
    ): Promise<ModelDetal | null> {
      const res = await useDetalApi().updateDetal(data);
      if (!res) return null;

      const result = res;

      return result;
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
    setDetalsWithOperationCount(count: number): void {
      this._detalsWithOperationCount = count;
    },
    addOneSelectDetal(detal) {
      this._select_detal = detal;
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
    }
  }
});
