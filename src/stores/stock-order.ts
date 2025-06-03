import { IStockOrderWithItems } from '@/stores/interfaces/stock-order';
import Req, { Reqi } from '@/utils/req';
import {
  differencesShipments,
  GetStockOrderPaginationDto,
  IResponseRowsPagination,
  GetOneStockOrderDto,
  ModelStockOrder,
  AllStockOrderPaginationDtoZodType,
  CreateStockOrderDtoZodType,
  ModelStockOrderItem,
  UpdateStockOrderItemDtoZodType
} from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

const defaultState = {
  _stockOrders: [],
  _stockOrdersCount: 0,
  _middlewareStockOrders: []
};

/**
 * stockOrder
 * Модель в БД
 * Содержит в себе Сборки или Металлообработки,
 * а также другую информацию по конкретному заказу.
 */
export const useStockOrderStore = defineStore('stock-order', {
  state: () => ({
    ...defaultState
  }),
  getters: {
    getStockOrders: state => state._stockOrders,
    getStockOrdersCount: state => state._stockOrdersCount
  },
  actions: {
    async fetchAllStockOrders(archive = false): Promise<void> {
      const res = await Reqi(`api/stock-order/all/${archive}`);

      if (res) this.addAllStockOrders(res);
    },
    async fetchAllStockOrdersWithPagination(
      data: AllStockOrderPaginationDtoZodType
    ): Promise<void> {
      const res = await Req(`api/stock-order/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.addAllStockOrdersPagination(result);
    },
    async fetchAllStockOrdersToWayPagination(
      data: GetStockOrderPaginationDto
    ): Promise<IResponseRowsPagination<ModelStockOrder> | null> {
      const res = await Req(`api/stock-order/order/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.addAllStockOrdersPagination(result);

      return result;
    },
    async fetchAllStockOrdersPagination({
      archive = false,
      currentPage,
      searchString,
      modelsInclude
    }): Promise<void> {
      const res = await Req(`api/stock-order/pagination/${archive}`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          modelsInclude,
          page: currentPage,
          searchString
        })
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.addAllStockOrders(result);
    },
    async fetchStockOrdersCount(): Promise<number> {
      const res = await Req(`api/stock-order/count/`);
      if (!res.ok) return 0;

      const result = await res.json();
      return result;
    },
    async fetchBannedStockOrder(_id: number): Promise<ModelStockOrder> {
      return await Reqi(`api/stock-order/banned/${_id}`, {
        method: 'delete'
      });
    },
    /**
     * 
     * @param {*} data : {
     *  workers_complect: Array<{
     *    cbed_id: number,
     *    detal_id: number,
     *    my_kolvo: number,
     *    shipments_kolvo: number,
     *  }>
     *  workers_data: {
     *    date_order: string,
          number_order: string,
          description: string, 
          type: string
     *  }
     * }
     * @returns
     */
    async fetchCreateStockOrder(
      data: CreateStockOrderDtoZodType
    ): Promise<boolean> {
      const res = await Req(`api/stock-order/`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (!res.ok) return false;
      return true;
    },
    async fetchOneStockOrder(
      dto: GetOneStockOrderDto
    ): Promise<IStockOrderWithItems | null> {
      return await Reqi(`api/stock-order/one/`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(dto)
      });
    },
    /**
     *
     * @param {
     *  id_object: number,
     *  type_object: 'cbed' | 'product' | 'detal'
     * }
     * @returns
     */
    async fetchStockOrderByObject({
      id_object,
      type_object
    }): Promise<ModelStockOrderItem[]> {
      const res = await Req(
        `api/stock-order/by_obj_id/${id_object}/${type_object}`
      );
      if (!res.ok) return [];

      const result = await res.json();
      return result;
    },
    async fetchStockOrderItemDelete(id_item: number): Promise<boolean> {
      const res = await Req(`api/stock-order/items/${id_item}`, {
        method: 'delete'
      });
      if (!res) return false;
      return true;
    },
    async getOneStockOrderItem(id_item: number): Promise<ModelStockOrderItem> {
      const res = await Req(`api/stock-order/item/${id_item}`);
      if (!res) return null;
      const result = res.json();
      return result;
    },

    async fetchUpdateStockOrderItem(
      data: UpdateStockOrderItemDtoZodType
    ): Promise<ModelStockOrderItem> {
      return await Reqi(`api/stock-order/items`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    async fetchUpdateStockOrder(
      id: number,
      data: {
        description: string;
      }
    ): Promise<ModelStockOrder | null> {
      return await Reqi(`api/stock-order/update/${id}`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },

    clearStockOrders() {
      this._stockOrdersCount = 0;
      this._stockOrders = [];
    },
    addAllStockOrdersPagination(stockOrders) {
      this._stockOrders = this._stockOrders.concat(stockOrders.rows);
      this._stockOrdersCount = stockOrders.rows.length ? stockOrders.count : 0;
    },
    addAllStockOrders(stockOrders) {
      if (stockOrders?.rows) {
        this._stockOrders = this._stockOrders.concat(
          differencesShipments(stockOrders.rows, 'date_order', false)
        );
        this._stockOrdersCount = stockOrders.rows.length
          ? stockOrders.count
          : 0;
      } else {
        this._stockOrders = differencesShipments(
          stockOrders,
          'date_order',
          false
        );
      }
    },
    addOneStockOrder(stockOrder) {
      this._stockOrders.push(stockOrder);
    },

    deleteOneStockOrder(_id: number): void {
      this._stockOrders = this._stockOrders.filter(el => el.id != _id);
    },
    /**
     * Очищаем польностью стор
     */
    resetState() {
      Object.assign(this, defaultState);
    }
  }
});
