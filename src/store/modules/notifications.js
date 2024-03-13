export default {
  state: {
    user_action_notified: [],
  },
  getters: {
    getUserActionNotified(state) {
      return state.user_action_notified;
    },
  },
  mutations: {
    addUserActionNotified(state, action) {
      const lastItem = state.user_action_notified.at(-1);
      const existingIndex = state.user_action_notified.findIndex(
        (item) => item.id === action.id,
      );
      if (state.user_action_notified.length >= 4) {
        state.user_action_notified.shift();
      }

      if (existingIndex !== -1) {
        state.user_action_notified[existingIndex] = { ...action };
      } else {
        if (action.message !== lastItem?.message) {
          state.user_action_notified.push({ ...action });
        }
      }
      setTimeout(() => {
        this.commit('removeUserActionNotified', action.id);
      }, 7000);
    },

    removeUserActionNotified(state, _id) {
      console.log('id ', _id);
      state.user_action_notified = state.user_action_notified.filter(
        (item) => item.id !== _id,
      );
    },

    removeAllUserActionNotified(state) {
      state.user_action_notified = [];
    },
  },
};
