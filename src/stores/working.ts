import Req, { Reqi } from '@/utils/req';
import { differencesShipments } from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

/**
 * Working
 * Модель в БД
 * Содержит в себе Сборки или Металлообработки,
 * а также другую информацию по конкретному заказу.
 */
export const useWorkingStore = defineStore('working', {
  state: () => ({
    _workings: [],
    _workingsCount: 0,
    _middlewareWorkings: []
  }),
  getters: {
    getWorkings: state => state._workings,
    getWorkingsCount: state => state._workingsCount
  },
  actions: {
    async fetchAllWorkings(archive = false) {
      const res = await Req(`api/working/all/${archive}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.addAllWorkings(result);
    },
    async fetchAllWorkingsWithPagination(data) {
      const res = await Req(`api/working/pagination`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return false;

      const result = await res.json();
      this.addAllWorkings(result);
    },
    async fetchAllWorkingsPagination({
      archive = false,
      currentPage,
      searchString,
      modelsInclude
    }) {
      const res = await Req(`api/working/pagination/${archive}`, {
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
      if (!res.ok) return false;

      const result = await res.json();
      this.addAllWorkings(result);
    },
    async fetchWorkingsCount() {
      const res = await Req(`api/working/count/`);
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchBannedWorkers(_id) {
      const res = await Req(`api/working/banned/${_id}`, {
        method: 'delete'
      });
      if (!res.ok) return false;

      const result = await res.json();
      return result;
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
    async fetchCreateWorking(data) {
      const res = await Req(`api/working/`, {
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
    async fetchOneWorking(_id: number, light = false) {
      const res = await Req(`api/working/one/${light}/${_id}`);
      if (!res.ok) return false;

      const result = await res.json();
      this.addOneWorking(result);
      return result;
    },
    /**
     *
     * @param {
     *  id_object: number,
     *  type_object: 'cbed' | 'product' | 'detal'
     * }
     * @returns
     */
    async fetchWorkingByObject({ id_object, type_object }) {
      const res = await Req(
        `api/working/by_obj_id/${id_object}/${type_object}`
      );
      if (!res.ok) return false;

      const result = await res.json();
      return result;
    },
    async fetchWorkingItemDelete(id_item) {
      const res = await Req(`api/working/items/${id_item}`, {
        method: 'delete'
      });
      if (!res) return false;
      return true;
    },
    async getOneWorkingItem(id_item: number) {
      const res = await Req(`api/working/item/${id_item}`);
      if (!res) return false;
      const result = res.json();
      return result;
    },

    async fetchUpdateWorkerItem(data) {
      return await Reqi(`api/working/items`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },
    clearWorkings() {
      this._workings = [];
    },
    addAllWorkings(workings) {
      if (workings?.rows) {
        this._workings = this._workings.concat(
          differencesShipments(workings.rows, 'date_order', false)
        );
        this._workingsCount = workings.rows.length ? workings.count : 0;
      } else {
        this._workings = differencesShipments(workings, 'date_order', false);
      }
    },
    addOneWorking(working) {
      this._workings.push(working);
    },

    deleteOneWorkign(_id) {
      this._workings = this._workings.filter(el => el.id != _id);
    },
    filterToSearchWorkings(str) {
      if (!this._middlewareWorkings.length)
        this._middlewareWorkings = this._workings;

      if (!str) return (this._workings = this._middlewareWorkings);

      this._workings = this._middlewareWorkings.filter(its => {
        let is_find = false;
        if (its?.items) {
          for (const item of its.items) {
            const obj = item?.detal || item?.cbed || item?.product;
            if (!obj) continue;

            const find =
              obj.designation?.slice(0, str.length).toLowerCase() ==
                str.toLowerCase() ||
              obj.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1;

            if (find) is_find = true;
          }
        }

        return is_find;
      });
    }
  }
});
