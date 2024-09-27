import Req from '@/utils/req';
import {
  CreateRackDto,
  GetAllRacksDto,
  RackType,
  UpdateRackDto
} from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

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
    async createRack(data: CreateRackDto) {
      const res = await Req(`api/rack/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;

      const result: RackType = await res.json();
      return result;
    },

    async updateRack(data: UpdateRackDto) {
      const res = await Req(`api/rack/`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;

      const result: RackType = await res.json();
      return result;
    },

    async getAllRacks(data: GetAllRacksDto) {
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

    async getOneRack(id: number): Promise<RackType | null> {
      const res = await Req(`api/rack/${id}`);

      if (!res.ok) return null;

      const result = await res.json();
      this.setOneRack(result);
      return result;
    },

    async banRack(rackId: number) {
      const res = await Req(`api/rack/${rackId}`, {
        method: 'delete'
      });

      if (!res.ok) return null;

      const result: RackType = await res.json();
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
