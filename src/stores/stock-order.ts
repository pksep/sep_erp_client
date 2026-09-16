import useStockOrderApi from '@/api/stock-order';
import {
  differencesShipments,
  GetStockOrderPaginationDto,
  IResponseRowsPagination,
  GetOneStockOrderDto,
  ModelStockOrder,
  AllStockOrderPaginationDtoZodType,
  CreateStockOrderDtoZodType,
  ModelStockOrderItem,
  UpdateStockOrderItemDtoZodType,
  IPaginationReturnData
} from '@pksep/zod-shared';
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
      const res = await useStockOrderApi().fetchStockOrdersAll(archive);
      if (res) this.addAllStockOrders(res);
    },

    async fetchAllStockOrdersWithPagination(
      data: AllStockOrderPaginationDtoZodType
    ): Promise<IPaginationReturnData<ModelStockOrder> | null> {
      const res =
        await useStockOrderApi().fetchStockOrdersPaginationBatch(data);
      if (!res) return null;

      this.addAllStockOrdersPagination(res);
      return res;
    },

    async fetchAllStockOrdersToWayPagination(
      data: GetStockOrderPaginationDto
    ): Promise<IResponseRowsPagination<ModelStockOrder> | null | any> {
      const res = await useStockOrderApi().fetchStockOrdersWayPagination(data);
      if (!res) return null;

      this.addAllStockOrdersPagination(res);

      return res;
    },

    // Необходим в store для orderFilters и таблиц связанных с этим фильтром
    async fetchAllStockOrdersPagination({
      archive = false,
      currentPage,
      searchString,
      modelsInclude
    }: {
      archive?: boolean;
      currentPage: number;
      searchString?: string;
      modelsInclude?: any;
    }): Promise<void | null> {
      const res = await useStockOrderApi().fetchAllStockOrdersPagination({
        page: currentPage,
        searchString,
        isArchive: archive,
        modelsInclude
      });
      if (!res) return null;

      this.addAllStockOrders(res);
    },

    async fetchStockOrdersCount(): Promise<number> {
      const res = await useStockOrderApi().fetchStockOrdersCount();
      if (!res) return 0;

      return res;
    },

    async fetchBannedStockOrder(_id: number): Promise<ModelStockOrder | null> {
      return await useStockOrderApi().fetchBannedStockOrder(_id);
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
    ): Promise<ModelStockOrder | null> {
      const res = await useStockOrderApi().createStockOrder(data);
      if (!res) return null;

      return res;
    },

    async fetchCreateDeficitStockOrder(
      data: CreateStockOrderDtoZodType
    ): Promise<ModelStockOrder | null> {
      return await useStockOrderApi().createDeficitStockOrder(data);
    },

    async fetchOneStockOrder(
      dto: GetOneStockOrderDto
    ): Promise<ModelStockOrder | null> {
      return await useStockOrderApi().fetchOneStockOrder(dto);
    },

    /**
     *
     * @param {
     *  entityId: number,
     *  typeObject: 'cbed' | 'product' | 'detal'
     * }
     * @returns
     */
    async fetchStockOrderByObject({
      entityId,
      typeObject
    }: {
      entityId: number;
      typeObject: string;
    }): Promise<ModelStockOrderItem[] | null> {
      const res = await useStockOrderApi().fetchStockOrdersByObjectId(
        entityId,
        typeObject
      );
      if (!res) return null;

      return res;
    },

    async fetchStockOrderItemDelete(entityId: number): Promise<boolean> {
      const res = await useStockOrderApi().fetchStockOrderItemDelete(entityId);
      return Boolean(res);
    },

    async getOneStockOrderItem(
      entityId: number
    ): Promise<ModelStockOrderItem | null> {
      const res = await useStockOrderApi().fetchOneStockOrderItem(entityId);
      return res;
    },

    async fetchUpdateStockOrderItem(
      data: UpdateStockOrderItemDtoZodType
    ): Promise<ModelStockOrderItem | null> {
      return await useStockOrderApi().fetchUpdateStockOrderItem(data);
    },

    async fetchUpdateStockOrder(
      id: number,
      data: {
        description: string;
      }
    ): Promise<ModelStockOrder | null> {
      return await useStockOrderApi().fetchUpdateStockOrder(id, data);
    },

    async fetchGetStockOrderItemByStockOrerdId(
      stockOrderId: number
    ): Promise<ModelStockOrderItem[] | null> {
      return await useStockOrderApi().fetchStockOrderItemsByOrderId(
        stockOrderId
      );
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

    deleteOneStockOrder(_id: number): void {
      this._stockOrders = this._stockOrders.filter(el => el.id != _id);
    }
  }
});
