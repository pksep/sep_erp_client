import { Reqi } from '../../js/req';

export default {
  state: {
    movement_object_history: []
  },
  getters: {
    movementObjectsHistory(state) {
      return state.movement_object_history;
    }
  },
  actions: {
    async fetchOneObjectHistory(ctx, { type, object_id }) {
      const res = await Reqi(
        `api/movement-object/get_one/${type}/${object_id}`
      );
      if (res) ctx.commit('addMovementObjectHistory', res);
      return res;
    }
  },
  mutations: {
    addMovementObjectHistory(state, history) {
      state.movement_object_history = history;
    }
  }
};
