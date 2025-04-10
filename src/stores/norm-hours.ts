import Req from '@/utils/req';
import { ModelNormHours } from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

export const useNormHoursStore = defineStore('norm-hours', {
  state: () => ({
    _normHours: null as null | ModelNormHours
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
    async fetchUpdateNormHours(
      _normHours: ModelNormHours
    ): Promise<ModelNormHours | null> {
      const res = await Req(`api/settings/norm-hours`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(_normHours)
      });

      if (!res.ok) return null;
      const result = await res.json();

      if (!result) this.updateNormHours(result);
      return result;
    },
    /**
     * Получаем норм час
     * @param {*} state
     * @returns
     */
    async fetchGetNormHourse(): Promise<ModelNormHours | null> {
      const res = await Req(`api/settings/norm-hours`);

      if (!res.ok) return null;

      const result = await res.json();

      this.updateNormHours(result);
    },
    updateNormHours(newNormHourse) {
      this._normHours = newNormHourse;
    }
  }
});
