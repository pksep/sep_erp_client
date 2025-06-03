import Req, { Reqi } from '@/utils/req';

import { defineStore } from 'pinia';
import {
  GetAttributesDto,
  ShCheckDto,
  ShipmentCheckPaginationDto,
  ShipmentsCountDto,
  ShipmentsListPaginationDto,
  ShipmentsPaginateDto,
  UpCreateShipmentsDto,
  differencesShipments,
  comparison,
  shipmentsNull,
  dateToFormat,
  ChangeDateUrgencyDto,
  ModelShipments,
  ShipmentsListPaginationResponseDto,
  ShComplitUpdateDto,
  ModelShComplit,
  IPaginationReturnData
} from '@sep-erp-server/zod-shared';
import { getDateForRequest } from '@/utils/date/get-date-for-request';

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
    ): Promise<ModelShipments> {
      const res = await Reqi(`api/shipments`, {
        method: 'post',
        body: data
      });

      return res;
    },
    async fetchCreateShComplit(data: ShCheckDto): Promise<boolean> {
      const res = await Req(`api/shipments/shcheck`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      return true;
    },
    async fetchShComplitPagination(
      data: ShipmentCheckPaginationDto
    ): Promise<boolean> {
      const res = await Req(`api/shipments/shcheck/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return false;
      const result = await res.json();
      this.allShipmentsComplitPagination(result);
      return true;
    },
    async fetchCreateShUpdate(data: ShComplitUpdateDto): Promise<boolean> {
      const res = await Req(`api/shipments/shcheckupdate`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      return true;
    },

    async fetchShComplitById(id: number): Promise<ModelShComplit> {
      const res = await Req(`api/shipments/shcomplite/${id}`);
      if (!res.ok) return null;
      const result = await res.json();
      return result;
    },
    async fetchShComplit(): Promise<ModelShComplit[]> {
      const res = await Req(`api/shipments/shcheck`);
      if (!res.ok) return null;
      const result = await res.json();
      this.allShComplit(result);
      return result;
    },
    async fetchCombackComplit(id: number): Promise<boolean> {
      const res = await Req(`api/shipments/combackcomplit/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      this.deleteComplit(id);
      return true;
    },
    async fetchUpdateShipments(data: UpCreateShipmentsDto): Promise<boolean> {
      const res = await Req(`api/shipments`, {
        method: 'put',
        body: data
      });
      if (!res.ok) return false;
      return true;
    },
    async fetchGetOneShipment(id: number): Promise<ModelShipments | null> {
      const res = await Req(`api/shipments/oneships/${id}`);
      if (!res.ok) return null;

      const result = await res.json();
      this.setOneShipment(result);
      return result;
    },

    /**
     *
     * @param {*} data {
     * 	paginate: number,
     * 	status: string,
     * 	date_range: {
     * 		start: new Date(),
     * 		end: new Date(),
     * 	},
     * buyer_id: number
     * }
     * @returns
     */
    async fetchShipmentsPagination(
      data: ShipmentsPaginateDto
    ): Promise<IPaginationReturnData<ModelShipments>> {
      const formattedData = {
        ...data
      };

      const startDate = getDateForRequest(
        data.date_range?.start || '1970-01-01'
      );
      const endDate = getDateForRequest(data.date_range?.end || '2100-12-31');

      formattedData.date_range = {
        start: startDate,
        end: endDate
      };

      const res = await Req(`api/shipments/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formattedData)
      });
      if (!res.ok) return null;

      const result = await res.json();
      this.allShipmentsPagination(result);
      return result;
    },
    /**
     * @todo удалить. нигде не используется
     * @date 15.10.2024
     */
    /**
     *
     * @param {*} data = {
     * 	status: string,
     * 	date_range = {
     * 		start: new Date,
     * 		end: new Date()
     * 	},
     * 	buyer_id: number
     * }
     * @returns
     */
    async fetchShipmentsStatusCount(data: ShipmentsCountDto): Promise<number> {
      const res = await Reqi(`api/shipments/count`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },

    async fetchDeleteShipments(id: number): Promise<boolean> {
      const res = await Req(`api/shipments/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      this.deleteShipmentMutation(id);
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
    }): Promise<ModelShipments> {
      const res = await Req(`api/shipments/getinclude/${data.id}/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return null;

      const result = res.json();
      return result;
    },
    async fetchAllShipmentsById(obj: {
      id: number;
      light: boolean;
    }): Promise<ModelShipments | false> {
      const res = await Req(`api/shipments/light/${obj.id}/${obj.light}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchAllIzdToShipments(id: number): Promise<ModelShipments> {
      const res = await Req(`api/shipments/one/izd/${id}/`);
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },

    /**
     * Получаемм атрибуты для задачи на отгрузку по ID
     * @param shipmentIds
     * @param attributes
     * @returns
     */
    async fetchAttributes(dto: GetAttributesDto): Promise<ModelShipments[]> {
      const result = await Reqi(`api/shipments/attributes/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dto)
      });

      return result;
    },

    async fetchAllShipmentsListPagination(
      data: ShipmentsListPaginationDto,
      isLight: boolean
    ): Promise<ShipmentsListPaginationResponseDto | null> {
      const res = (await Reqi(
        `api/shipments/shipments-list/pagination/${isLight}`,
        {
          method: 'post',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            modelsInclude: data.modelsInclude,
            page: data.page,
            searchString: data.searchString,
            attributes: data.attributes
          })
        }
      )) as ShipmentsListPaginationResponseDto | null;

      this.allShipmentsPagination(res);
      return res;
    },
    async fetchUpdateDateUrgency(data: ChangeDateUrgencyDto): Promise<boolean> {
      const res = await Req(`api/shipments/urgency`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchDocumentsShipments(id: number) {
      const res = await Req(`api/shipments/documents/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    clearShipments() {
      this._shipments = [];
    },
    setAllShipments(shipments) {
      this._shipments = shipments;
    },
    allShipments(result) {
      if (result?.rows) {
        this._shipments = this._shipments.concat(
          differencesShipments(result.rows)
        );
        this._shipmentsCount = result.count;
      } else {
        this._shipments = differencesShipments(result);
      }
      shipmentsNull(this._shipments);
    },
    allShipmentsPagination(result) {
      this._shipments = this._shipments.concat(result.rows);
      this._shipmentsCount = result.rows.length ? result.count : 0;
    },
    allShipmentsComplitPagination(result) {
      this._shComplits = this._shComplits.concat(result.rows);
      this._shComplitsCount = result.rows.length ? result.count : 0;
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
    },

    /**
     * @todo удалить. нигде не используется
     * @date 13.01.2025
     */
    filterShComplitData(range) {
      if (!this._dateSortShcomplit.length)
        this._dateSortShcomplit = this._shComplits;

      const start = new Date(range.start).toLocaleDateString('ru-RU');
      const end = new Date(range.end).toLocaleDateString('ru-RU');
      this._shComplits = this._dateSortShcomplit.filter(el => {
        if (
          el.date_order &&
          comparison(start, dateToFormat(el.date_shipments_fakt), '<=') &&
          comparison(end, dateToFormat(el.date_shipments_fakt), '>=')
        )
          return el;
      });
    },
    /**
     * @todo удалить. нигде не используется
     * @date 13.01.2025
     */
    searchComplitSh(str) {
      if (!this._strSortComplit.length) this._strSortComplit = this._shComplits;

      this._shComplits = this._strSortComplit;
      this._shComplits = this._shComplits.filter(el => {
        const productArticl = el?.shipments?.product?.articl;
        if (productArticl && el.number_complit) {
          return (
            productArticl.slice(0, str.length).toLowerCase() ==
              str.toLowerCase() ||
            productArticl.toLowerCase().indexOf(str.toLowerCase(), 0) != -1 ||
            el.number_complit.slice(0, str.length).toLowerCase() ==
              str.toLowerCase() ||
            el.number_complit.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
          );
        } else if (el.number_complit)
          return (
            el.number_complit.slice(0, str.length).toLowerCase() ==
              str.toLowerCase() ||
            el.number_complit.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
          );
        else
          return (
            el.number_order.slice(0, str.length).toLowerCase() ==
              str.toLowerCase() ||
            el.number_order.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
          );
      });
    }
  }
});
