import useShipmentsApi from '@/api/shipments';
import { defineStore } from 'pinia';
import {
  GetAttributesDto,
  ShCheckDto,
  ShipmentCheckPaginationDto,
  ShipmentsListPaginationDto,
  ShipmentsPaginateDto,
  UpCreateShipmentsDto,
  differencesShipments,
  ChangeDateUrgencyDto,
  ModelShipments,
  ShipmentsListPaginationResponseDto,
  ModelShComplit,
  IPaginationReturnData,
  copyObject
} from '@pksep/zod-shared';

export const useShipmentStore = defineStore('shipments', {
  state: () => ({
    _shipments: [],
    _shipmentsCount: 0,
    _shipmentsParents: [],
    _shComplitsCount: 0,
    _shComplits: [],
    _dateSortShcomplit: [],
    _strSortComplit: [],

    _variableShipments: [],
    _buyerSortShipments: [],
    _dateSortShipments: [],
    _strSortShipments: [],

    _oneShipments: null
  }),
  getters: {
    getShipments: state => state._shipments,
    getShipmentsCount: state => state._shipmentsCount,
    getOneShipments: state => state._oneShipments,
    getParentsShipments: state => state._shipmentsParents,
    getShComplits: state => state._shComplits,
    getShComplitsCount: state => state._shComplitsCount
  },
  actions: {
    async fetchCreateShipments(
      data: UpCreateShipmentsDto
    ): Promise<ModelShipments | null> {
      const res = await useShipmentsApi().fetchCreateShipments(data);
      if (!res) return null;

      return res;
    },

    async fetchCreateShComplit(data: ShCheckDto): Promise<boolean> {
      const res = await useShipmentsApi().createShComplit(data);

      return res;
    },

    async fetchShComplitPagination(
      data: ShipmentCheckPaginationDto
    ): Promise<IPaginationReturnData<ModelShComplit> | null> {
      const res = await useShipmentsApi().fetchShComplitPagination(data);
      if (!res) return null;

      this.allShipmentsComplitPagination(res);
      return res;
    },

    /**
     *
     * @param {ShComplitUpdateDto} data
     * @returns
     */
    async fetchCreateShUpdate(data: FormData): Promise<ModelShComplit | null> {
      const res = await useShipmentsApi().createShUpdate(data);
      if (!res) return null;

      this.replaceShipments(res);

      return res;
    },

    async fetchShComplitById(id: number): Promise<ModelShComplit | null> {
      const res = await useShipmentsApi().fetchShComplitById(id);

      return res;
    },

    async fetchShComplitByIdHead(id: number): Promise<boolean> {
      const res = await useShipmentsApi().fetchShComplitByIdHead(id);

      return res;
    },

    async fetchShComplit(): Promise<ModelShComplit[] | null> {
      const res = await useShipmentsApi().fetchShComplitAll();
      if (!res) return null;

      this.allShComplit(res);
      return res;
    },

    async fetchCombackComplit(id: number): Promise<boolean> {
      const res = await useShipmentsApi().combackComplit(id);
      if (!res) return false;

      this.deleteComplit(id);
      return true;
    },

    async fetchUpdateShipments(data: UpCreateShipmentsDto): Promise<boolean> {
      const res = await useShipmentsApi().updateShipments(data);

      return res;
    },

    async fetchGetOneShipment(id: number): Promise<ModelShipments | null> {
      const res = await useShipmentsApi().fetchOneShipment(id);
      if (!res) return null;

      this.setOneShipment(res);
      return res;
    },

    /**
     *
     * @param {*} data {
     * 	paginate: number,
     * 	status: string,
     * 	dateRange: {
     * 		start: new Date(),
     * 		end: new Date(),
     * 	},
     * companyId: number,
     * statusStr?: string
     * }
     * @returns
     */
    async fetchShipmentsPagination(
      data: ShipmentsPaginateDto
    ): Promise<IPaginationReturnData<ModelShipments> | null> {
      const res = await useShipmentsApi().fetchShipmentsPagination(data);

      return res;
    },
    async fetchDeleteShipments(id: number): Promise<boolean | void> {
      const res = await useShipmentsApi().deleteShipments(id);
      if (!res) return false;

      this.deleteShipmentMutation(id);
      return true;
    },
    /**
     *
     * @param {*} data: {
     * 		id: number,
     *    includes: string[]
     * }
     * @returns
     */
    async fetchIncludesFolderSh(data: {
      id: number;
      includes: string[];
    }): Promise<ModelShipments | null> {
      return await useShipmentsApi().fetchIncludesFolderSh(data);
    },

    async fetchAllShipmentsById(id: number): Promise<ModelShipments | false> {
      return await useShipmentsApi().fetchAllShipmentsById(id);
    },

    async fetchAllIzdToShipments(id: number): Promise<ModelShipments | null> {
      return await useShipmentsApi().fetchIzdToShipments(id);
    },

    /**
     * Получаемм атрибуты для задачи на отгрузку по ID
     * @param shipmentIds
     * @param attributes
     * @returns
     */
    async fetchAttributes(
      dto: GetAttributesDto
    ): Promise<ModelShipments[] | null> {
      return await useShipmentsApi().fetchAttributes(dto);
    },

    async fetchAllShipmentsListPagination(
      data: ShipmentsListPaginationDto,
      isLight: boolean
    ): Promise<ShipmentsListPaginationResponseDto | null> {
      const res = await useShipmentsApi().fetchAllShipmentsListPagination(
        data,
        isLight
      );
      if (res) this.allShipmentsPagination(res);
      return res;
    },
    async fetchUpdateDateUrgency(
      data: ChangeDateUrgencyDto
    ): Promise<boolean | any> {
      return await useShipmentsApi().updateDateUrgency(data);
    },

    async fetchDocumentsShipments(id: number) {
      return await useShipmentsApi().fetchDocumentsShipments(id);
    },

    clearShipments() {
      this._shipments = [];
    },
    setAllShipments(shipments) {
      this._shipments = shipments;
    },
    allShipmentsPagination(result) {
      this._shipments = this._shipments.concat(result.rows);
      this._shipmentsCount = result.rows.length ? result.count : 0;
    },
    allShipmentsComplitPagination(result) {
      this._shComplits = this._shComplits.concat(result.rows);
      this._shComplitsCount = result.rows.length ? result.count : 0;
    },
    /**
     * Заменяет существующий элемент новыми данными
     *
     * Используется в связке с fetchCreateShUpdate
     * @param shipments
     * @returns
     */
    replaceShipments(shipments: ModelShComplit): void {
      const arrItemShipment = this._shComplits.find(
        shComplit => shComplit.id === shipments.id
      );

      if (!arrItemShipment) return;

      const copyItem = copyObject(arrItemShipment);

      copyItem.description = shipments.description;
      copyItem.documents = shipments.documents;
      copyItem.number_complit = shipments.number_complit;
      copyItem.date_shipments_fakt = shipments.date_shipments_fakt;
      copyItem.shipped_shipments = shipments.shipped_shipments;
      copyItem.company_id = shipments.company_id;

      this._shComplits = this._shComplits.map(el => {
        if (el.id === shipments.id) return copyItem;
        return el;
      });
    },
    pushAddShipments(result) {
      this._shipments = result;
    },
    setOneShipment(shipments) {
      this._oneShipments = shipments;
    },
    deleteShipmentMutation(id) {
      this._shipments = this._shipments.filter(ship => ship.id != id);
    },
    filterToParentShipments(id) {
      this._shipmentsParents = this._shipments.filter(ship => ship.id == id);
    },
    clearShipmentsComplit() {
      this._shComplits = [];
      this._shComplitsCount = 0;
    },
    setStatusShipments(sh_id) {
      for (const item of this._shipments) {
        if (item.id === sh_id) item.status = 'Отгружено';
      }
    },
    /**
     * Очищает все временные сорт
     */
    clearFilters() {
      this._buyerSortShipments = [];
      this._variableShipments = [];
      this._shipmentsParents = [];
      this._dateSortShipments = [];
    },
    /**
     * Получаем все отметки о выполнении
     */
    allShComplit(results) {
      this._shComplits = differencesShipments(
        results,
        'date_shipments_fakt'
      ).reverse();
    },
    deleteComplit(id) {
      this._shComplits = this._shComplits.filter(el => el.id !== id);
    }
  }
});
