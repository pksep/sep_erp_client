import useDelivery from '@/api/delivery';
import type {
  IModelDeliveriesExtended,
  IUpdateDeliveriesDto
} from '@/api/interface/delivery.interface';
import {
  AllDeliveryPaginationDtoZodType,
  CreateDeliveriesDtoZodType,
  IPaginationReturnData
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
    ): Promise<IModelDeliveriesExtended | null> {
      const res = await useDelivery().fetchNewDeliveries(data);

      return res;
    },

    async fetchGetDeliveriesPagination(
      data: AllDeliveryPaginationDtoZodType
    ): Promise<IPaginationReturnData<IModelDeliveriesExtended> | null> {
      data.page++;
      const res = await useDelivery().fetchGetDeliveriesPagination(data);
      if (!res) return null;

      this.setAllDeliveriesPagination(res);
      return res;
    },

    async getOneDelivery(id: number): Promise<IModelDeliveriesExtended | null> {
      const res = await useDelivery().getOneDelivery(id);
      if (!res) return null;

      return res;
    },

    async updateDeliveries(data: IUpdateDeliveriesDto | FormData) {
      const res = await useDelivery().updateDeliveries(data);
      if (!res) return false;
      return true;
    },

    async fetchGetDeliveriesComing(): Promise<
      IModelDeliveriesExtended[] | null
    > {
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
