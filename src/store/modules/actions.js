import { Reqi } from '../../js/req';

export default {
  state: {
  }, 
  getters: {
  }, 
  actions: {
    /**
     * 
     * @param {*} ctx 
     * @param {*} data: { 
     *    type_object?: string,
     *    id_object?: string,
     *    responsible_id?: number,
     *    offset: number,
     * }
     * @returns 
     */
    async fetchActionsByObject(ctx, data) {
      const res = await Reqi(`api/actions/get-by-params`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res;
    },
    /**
     * Получает все типы объектов по для которых пишутся действия пользователей
     * @param {*} ctx 
     */
    async fetchActionTypesObject(ctx) {
      return await Reqi(`api/actions/object-types`);
    },
  },
  mutations: {
  }
}