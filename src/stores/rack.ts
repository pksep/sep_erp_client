import Req from '@/utils/req';
import {
  CreateRackDto,
  GetAllRacksDto,
  IPaginationReturnData,
  ModelRack,
  UpdateCellDto,
  UpdateRackDto
} from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';

export const useRackStore = defineStore('rack', {
  state: () => ({
    _allRacks: [],
    _allRacksCount: 0,
    _oneSelectedRack: null
  }),
  getters: {
    allRacks: state => state._allRacks,
    oneRack: state => state._oneSelectedRack,
    allRacksCount: state => state._allRacksCount
  },
  actions: {
    async createRack(data: CreateRackDto): Promise<ModelRack> {
      const res = await Req(`api/rack/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;

      const result: ModelRack = await res.json();
      return result;
    },

    async updateRack(data: UpdateRackDto): Promise<ModelRack> {
      const res = await Req(`api/rack/`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;

      const result: ModelRack = await res.json();
      return result;
    },

    /**
     * удаляет выбранные id из ячейки, отправленные в дто
     */
    async deleteDataByIds(data: UpdateCellDto): Promise<ModelRack> {
      const res = await Req(`api/rack/delete/cell`, {
        method: 'delete',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;

      const result: ModelRack = await res.json();
      return result;
    },

    /**
     * Присваивает данные для ячейки, отправленные в дто добавляя их к старым
     */
    async addDataToCell(data: UpdateCellDto): Promise<ModelRack> {
      const res = await Req(`api/rack/add/cell`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;

      const result: ModelRack = await res.json();
      return result;
    },

    /**
     * Присваивает данные для ячейки, отправленные в дто удаляя старые
     */
    async updateCell(data: UpdateRackDto): Promise<ModelRack> {
      const res = await Req(`api/rack/update/cell`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;

      const result: ModelRack = await res.json();
      return result;
    },

    async getAllRacks(
      data: GetAllRacksDto
    ): Promise<IPaginationReturnData<ModelRack>> {
      const res = await Req(`api/rack/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;

      const result = await res.json();
      this.setAllRack(result);
      return result;
    },

    async getOneRack(id: number): Promise<ModelRack | null> {
      const res = await Req(`api/rack/${id}`);

      if (!res.ok) return null;

      const result = await res.json();
      this.setOneRack(result);
      return result;
    },

    async banRack(rackId: number): Promise<ModelRack> {
      const res = await Req(`api/rack/${rackId}`, {
        method: 'delete'
      });

      if (!res.ok) {
        showMessage(
          'Ошибка',
          'К сожалению, на сервер стеллаж не дошел, мы работаем над исправлением',
          'e'
        );
        return null;
      }

      showMessage('Успешно', 'Стеллаж успешно перенесён в архив', 's');
      const result: ModelRack = await res.json();
      this.deleteOneRack(rackId);
      return result;
    },

    setAllRack(result) {
      this._allRacks = this._allRacks.concat(result.rows);
      this._allRacksCount = result.rows.length ? result.count : 0;
    },

    setOneRack(result) {
      this._oneSelectedRack = result;
    },

    deleteOneRack(rackIdToDelete) {
      this._allRacks = this._allRacks.filter(
        currentRack => currentRack.id !== rackIdToDelete
      );
    },

    clearRacks() {
      this._allRacks = [];
      this._allRacksCount = 0;
    }
  }
});
