import { Reqi } from '@/js/req';

export default {
  store: {
    onlineBoardItems: []
  },
  getters: {
    getOnlineBoardItems(state) {
      return state.onlineBoardItems;
    }
  },
  actions: {
    /**
     *
     * @param {*} ctx
     * @param {{
     *  workingType: string,
     *  typeOperationId: number,
     *  employeId: number,
     *  searchStr: string,
     *  byParents: {
     *    productIds: number[],
     *    cbedIds: number[],
     *    detalIds: number[],
     *  }
     * }}
     */
    async fetchOnlineBoardItems(ctx, data) {
      const result = await Reqi(`api/online-board/get-list`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!result) return false;

      ctx.commit('refreshOnlineBoardItems', result);
      return result;
    }
  },
  mutations: {
    refreshOnlineBoardItems(state, result) {
      state.onlineBoardItems = result || [];
    }
  }
};
