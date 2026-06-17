import useDelivery, { IUpdateDeliveriesDto } from '@/api/delivery';
import {
  AllDeliveryPaginationDtoZodType,
  CreateDeliveriesDtoZodType,
  IPaginationReturnData,
  ModelDeliveries
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useDeliveriesStore = defineStore('deliveries', {
  state: () => ({
    _deliveries: [],
    _deliveriesCount: 0
  }),
  getters: {
    getAllDeliveries: state => state._deliveries,
    getAllDeliveriesCount: state => state._deliveriesCount
  },
  actions: {
    async fetchNewDeliveries(
      data: CreateDeliveriesDtoZodType
    ): Promise<ModelDeliveries | null> {
      const res = await useDelivery().fetchNewDeliveries(data);

      return res;
    },

    async fetchGetDeliveriesPagination(
      data: AllDeliveryPaginationDtoZodType
    ): Promise<IPaginationReturnData<ModelDeliveries> | null> {
      data.page++;
      const res = await useDelivery().fetchGetDeliveriesPagination(data);
      if (!res) return null;

      this.setAllDeliveriesPagination(res);
      return res;
    },

    async getOneDelivery(id: number): Promise<ModelDeliveries | null> {
      const res = await useDelivery().getOneDelivery(id);
      if (!res) return null;

      return res;
    },

    async updateDeliveries(data: IUpdateDeliveriesDto | FormData) {
      const res = await useDelivery().updateDeliveries(data);
      if (!res) return false;
      return true;
    },

    async fetchGetDeliveriesComing(): Promise<ModelDeliveries[] | null> {
      const res = await useDelivery().fetchGetDeliveriesComing();
      if (!res) return null;

      this.setAllDeliveries(res);
      return res;
    },

    setAllDeliveries(result) {
      this._deliveries = result;
    },
    clearDelivery() {
      this._deliveries = [];
    },
    setAllDeliveriesPagination(result) {
      this._deliveries = this._deliveries.concat(result.rows);
      this._deliveriesCount = result.rows.length ? result.count : 0;
    }
  }
});
