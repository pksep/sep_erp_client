import Req, { Reqi } from '@/utils/req';

import { defineStore } from 'pinia';
import {
  GetAttributesDto,
  OrganiseChildrenListDto,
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
  ShipmentsType,
  ChangeDateUrgencyDto
} from '@sep-erp-server/zod-shared';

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
    async fetchCreateShipments(data: UpCreateShipmentsDto) {
      const res = await Reqi(`api/shipments`, {
        method: 'post',
        body: data
      });

      return res;
    },
    async fetchCreateShComplit(data: ShCheckDto) {
      const res = await Req(`api/shipments/shcheck`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      return true;
    },
    async fetchShComplitPagination(data: ShipmentCheckPaginationDto) {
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
    async fetchCreateShUpdate(data) {
      const res = await Req(`api/shipments/shcheckupdate`, {
        method: 'post',
        body: data
      });

      if (!res.ok) return false;
      return true;
    },

    async fetchShComplitById(id: number) {
      const res = await Req(`api/shipments/shcomplite/${id}`);
      if (!res.ok) return false;
      const result = await res.json();
      return result;
    },
    async fetchShComplit() {
      const res = await Req(`api/shipments/shcheck`);
      if (!res.ok) return false;
      const result = await res.json();
      this.allShComplit(result);
      return result;
    },
    async fetchCombackComplit(id) {
      const res = await Req(`api/shipments/combackcomplit/${id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;
      this.deleteComplit(id);
      return true;
    },
    async fetchUpdateShipments(data) {
      const res = await Req(`api/shipments`, {
        method: 'put',
        body: data
      });
      if (!res.ok) return false;
      return true;
    },
    /**
     * @todo удалить. нигде не используется
     * @date 20.05.2024
     */
    async fetchAllShipmentsNoStatus(status = 2) {
      const res = await Req(`api/shipments/status/${status}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.allShipments(result);
      return result;
    },
    /**
     * @todo удалить. нигде не используется
     * @date 20.05.2024
     */
    /**
     *
     * @returns
     * @deprecated используйте {@link #fetchAllShipmentsPagination()} вместо этого метода.
     */
    async fetchAllShipmentsTo() {
      const res = await Req(`api/shipments/all/to/shipments/`);
      if (!res.ok) return false;

      const result = await res.json();
      this.allShipments(result);
      return result;
    },
    /**
     * @todo удалить. нигде не используется
     * @date 15.10.2024
     */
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
    async fetchAllShipmentsPagination(data: ShipmentsPaginateDto) {
      const res = await Req(`api/shipments/all/to/shipments_pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.allShipments(result);
      return result;
    },

    /**
     * Получает массив данных сборок и возвращает рекурсивных детей этих сборок
     */
    async fetchOrganiseChildrenList(data: OrganiseChildrenListDto) {
      const res = await Req(`api/shipments/childrens`, {
        method: 'post',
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
    async fetchShipmentsPagination(data: ShipmentsPaginateDto) {
      const formattedData = {
        ...data
      };
      if (data.date_range?.start && data.date_range?.end) {
        const startDate = new Date(data.date_range.start);
        const endDate = new Date(data.date_range.end);

        const localStart = new Date(
          startDate.getTime() - startDate.getTimezoneOffset() * 60000
        );
        const localEnd = new Date(
          endDate.getTime() - endDate.getTimezoneOffset() * 60000
        );
        formattedData.date_range = {
          start: localStart.toISOString().slice(0, -1),
          end: localEnd.toISOString().slice(0, -1)
        };
      }

      const res = await Req(`api/shipments/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formattedData)
      });
      if (!res.ok) return false;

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
    async fetchShipmentsStatusCount(data: ShipmentsCountDto) {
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

    async fetchDeleteShipments(id) {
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
    async fetchIncludesFolderSh(data) {
      const res = await Req(`api/shipments/getinclude/${data.id}/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = res.json();
      return result;
    },
    async fetchAllShipmentsById(obj: {
      id: number;
      light: boolean;
    }): Promise<ShipmentsType | boolean> {
      const res = await Req(`api/shipments/light/${obj.id}/${obj.light}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchAllIzdToShipments(id) {
      const res = await Req(`api/shipments/one/izd/${id}/`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    /**
     * @todo удалить. нигде не используется
     * @date 20.05.2024
     */
    async fetchAllShipmentsAssemble({ light = false }) {
      const res = await Req(`api/shipments/assemble/${light}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.allShipments(result);
      return result;
    },

    /**
     * Получаемм атрибуты для задачи на отгрузку по ID
     * @param shipmentsId
     * @param attributes
     * @returns
     */
    async fetchAttributesForShipment(dto: GetAttributesDto) {
      const result = await Reqi(`api/shipments/get-attributes-by-id/`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...dto,
          attributes: JSON.stringify(dto.attributes)
        })
      });

      return result;
    },

    async fetchAllShipmentsListPagination(
      data: ShipmentsListPaginationDto,
      isLight: boolean
    ) {
      const res = await Req(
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
      );
      if (!res.ok) return false;

      const result = await res.json();
      this.allShipments(result);
      return result;
    },
    async fetchAllShipmentsMetaloworking({ light = false }) {
      const res = await Req(`api/shipments/metaloworking/${light}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.allShipments(result);
      return result;
    },
    async fetchUpdateDateUrgency(data: ChangeDateUrgencyDto) {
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
    async fetchDocumentsShipments(id) {
      const res = await Req(`api/shipments/documents/${id}`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    clearShipments() {
      this._shipments = [];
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
    },
    shComplitSearch(str) {
      if (!this._strSortComplit.length) this._strSortComplit = this._shComplits;

      this._shComplits = this._strSortComplit;

      this._shComplits = this._shComplits.filter(complit => {
        for (const way of complit.shipments) {
          const arr_one = JSON.parse(way.list_cbed_detal);
          const arr_two = JSON.parse(way.list_hidden_cbed_detal);
          const arr = arr_one.concat(arr_two);

          let find = false;
          for (const inx in arr) {
            const item = arr[inx].obj;
            find =
              item?.designation.slice(0, str.length).toLowerCase() ==
                str.toLowerCase() ||
              item.name?.toLowerCase()?.indexOf(str.toLowerCase(), 0) != -1;

            if (Number(inx) == arr[inx].length - 1 || find) return find;
          }
        }
      });
    }
  }
});
