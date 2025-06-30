import { showMessage } from '@/utils';
import Req from '@/utils/req';
import {
  AllDeliveryPaginationDtoZodType,
  CreateDeliveriesDtoZodType,
  IPaginationReturnData,
  ModelDeliveries
} from '@sep-erp-server/zod-shared';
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
      const res = await Req(`api/deliveries`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const result = await res.json();
      if (!res.ok) {
        if (res.status === 400) {
          showMessage('', result.message, 'w');
        }
        return null;
      }
      return result;
    },

    async fetchGetDeliveriesPagination(
      data: AllDeliveryPaginationDtoZodType
    ): Promise<IPaginationReturnData<ModelDeliveries> | null> {
      data.page++;
      const res = await Req(`api/deliveries/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.setAllDeliveriesPagination(result);
      return result;
    },
    async getOneDelivery(id: number) {
      const res = await Req(`api/deliveries/${id}`);
      if (!res.ok) return false;
      const result = res.json();
      return result;
    },
    async updateDeliveries(data) {
      const res = await Req(`api/deliveries/update`, {
        method: 'POST',
        body: data
      });
      if (!res.ok) return false;
      return true;
    },
    async fetchGetDeliveriesComing() {
      const res = await Req(`api/waybill/deliveriedcoming`);
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllDeliveries(result);
      return result;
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
