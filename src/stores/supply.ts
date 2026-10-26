import useSupplyApi from '@/api/supply';
import { defineStore } from 'pinia';

const supplyApi = useSupplyApi();

export const useSupplyStore = defineStore('supply', {
  actions: {
    /** Возвращает сформированный сервером номер заказа. */
    async getNewNumberOrder(): Promise<string> {
      // Store не изменяет номер и передаёт ответ вызывающему коду.
      return supplyApi.getNewNumberOrder();
    }
  }
});
