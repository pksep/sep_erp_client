import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';

export const useNormHoursStore = defineStore('norm-hours', {
  state: () => ({
    _normHours: null
  }),
  getters: {
    getNormHours: state => state._normHours
  },
  actions: {
    /**
     * Изменяем норм час
     * @param {*} ctx
     * @param {*} _normHours
     * @returns
     */
    async fetchUpdateNormHours(_normHours) {
      const result = await Reqi(`api/settings/norm-hours`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(_normHours)
      });

      this.updateNormHours(result);
      return result;
    },
    /**
     * Получаем норм час
     * @param {*} state
     * @returns
     */
    async fetchGetNormHourse() {
      const result = await Reqi(`api/settings/norm-hours`);
      console.log('normHourse:', result);
      if (!result) return false;
      this.updateNormHours(result);
    },
    updateNormHours(newNormHourse) {
      this._normHours = newNormHourse;
    }
  }
});
