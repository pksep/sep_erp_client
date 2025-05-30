import Req, { Reqi } from '@/utils/req';
import {
  IProductList,
  ModelWaybill,
  WaybilTypeComingEnums
} from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

export const useWaybillsStore = defineStore('waybills', {
  state: () => ({
    _waybills: [],
    _waybillsCount: 0,
    _waybillsSort: [],
    _middlewareDateWaybill: []
  }),
  getters: {
    getAllWaybills: state => state._waybills,
    getAllWaybillsCount: state => state._waybillsCount
  },
  actions: {
    /**
     * ! Поменять после опубликовани zod на CreateWaybillDto
     */
    async fetchPushWaybillCreate(dto: {
      providerId?: number | null;
      productList: IProductList[];
      description?: string | null;
      sclad: boolean;
      typeComing: WaybilTypeComingEnums;
      documentsIds: number[];
    }): Promise<ModelWaybill | null> {
      try {
        const res = await Req(`api/waybill/create`, {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          method: 'POST',
          body: JSON.stringify(dto)
        });
        if (!res.ok) return null;

        const result = await res.json();

        const waybill = await this.fetchWaybillById(result.id);
        this._waybills.unshift(waybill);
        return waybill;
      } catch (error) {
        return null;
      }
    },

    /**
     * ! Проверь другие вызовы на предмет использования этого метода
     */
    async fetchWaybill(data) {
      const res = await Req(`api/waybill/pagination`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'POST',
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.setAllWaybill(result);
      return result;
    },
    async fetchWaybillById(waybill_id: number): Promise<ModelWaybill | null> {
      const result = await Reqi(`api/waybill/${waybill_id}`);
      return result;
    },

    /**
     * ! Добавить типизацию после публикации zod UpdateWaybillDto
     */
    async fetchUpdateWaybill(dto: {
      waybillId: number;
      description?: string;
      productList?: IProductList[];
      typeComing?: WaybilTypeComingEnums;
      documentsIds?: number[];
    }): Promise<ModelWaybill | null> {
      {
        const res = await Req('api/waybill/update', {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          method: 'PUT',
          body: JSON.stringify(dto)
        });

        if (!res.ok) return null;

        const result = await res.json();

        this.updateWaybill(result);

        return result;
      }
    },

    async getWaybillByStockOrder({ stock_order_id, stock_type }) {
      const res = await Reqi(
        `api/waybill/getByStockOrder/${stock_order_id}/${stock_type}`
      );
      return res;
    },

    /**
     * Получаем последнюю созданную накладную
     * @returns {ModelWaybill | null}
     */
    async fetchGetLastWaybill(): Promise<ModelWaybill | null> {
      const res = await Reqi(`api/waybill/last`);

      return res;
    },
    setAllWaybill(result) {
      this._waybills = this._waybills.concat(result.rows);
      this._waybillsCount = result.rows.length
        ? result.count
        : this._waybills.length;
    },
    clearWaybill() {
      this._waybills = [];
    },

    /**
     * Заменяет накладную в списке уже загруженный накладных, если она там есть
     * @param {ModelWaybill} waybill
     */
    updateWaybill(waybill: ModelWaybill): void {
      const oldWaybill = this._waybills.find(old => old.id === waybill.id);
      if (oldWaybill) {
        Object.assign(oldWaybill, waybill);
      }
    },

    removeWaybillById(id) {
      this._waybills = this._waybills.filter(el => el.id != id);
      this._middlewareDateWaybill = this._middlewareDateWaybill.filter(
        el => el.id != id
      );
    }
  }
});
