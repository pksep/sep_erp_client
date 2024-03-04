import { Reqi } from "../../js/req";

export default {
  state: {
    norm_hours: null
  },
  getters: {
    getNormHours(state) {
      return state.norm_hours;
    }
  },
  actions: {
    /**
     * Изменяем норм час
     * @param {*} ctx 
     * @param {*} norm_hours 
     * @returns 
     */
    async fetchUpdateNormHours(ctx, norm_hours) {
      const result = await Reqi(`api/settings/norm-hours`, {
        method: 'post',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(norm_hours)
      });
      
      ctx.commit('updateNormHours', result);
      return result;
    },
    /**
     * Получаем норм час
     * @param {*} state 
     * @returns 
     */
    async fetchGetNormHourse(ctx) {
      const result = await Reqi(`api/settings/norm-hours`);
      console.log("normHourse:", result );
      if (!result) return false;
      ctx.commit('updateNormHours', result);
    }
  },
  mutations: {
    updateNormHours(state, newNormHourse) {
      state.norm_hours = newNormHourse;
    }
  }
}