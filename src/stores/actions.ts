import { Reqi } from '../js/req';
import { defineStore } from 'pinia';

export const useActionsStore = defineStore('actions', {
  state: () => ({}),
  actions: {
    /**
     *
     * @param {*} data: {
     *    type_object?: string,
     *    id_object?: string,
     *    responsible_id?: number,
     *    offset: number,
     * }
     * @returns
     */
    async fetchActionsByObject(data) {
      const res = await Reqi(`api/actions/get-by-params`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },
    /**
     * Получает все типы объектов по для которых пишутся действия пользователей
     */
    async fetchActionTypesObject() {
      return await Reqi(`api/actions/object-types`);
    }
  }
});
