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
      const existingIndex = state.user_action_notified.findIndex(
        (item) => item.id === action.id,
      );

      if (existingIndex !== -1) {
        state.user_action_notified[existingIndex] = { ...action };
      } else {
        if (state.user_action_notified.length >= 4) {
          state.user_action_notified.shift();
        }
        if (
          action.message !==
          state.user_action_notified[state.user_action_notified.length - 1]
            ?.message
        ) {
          state.user_action_notified.push({ ...action });
        }
      }
    },
    removeUserActionNotified(state, _id) {
      state.user_action_notified = state.user_action_notified.filter(
        (item) => item.id !== _id,
      );
    },

    removeAllUserActionNotified(state) {
      state.user_action_notified = [];
    },
  },
};
