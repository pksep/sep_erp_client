import { v4 } from 'uuid';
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
      if (state.user_action_notified.length >= 4) {
        // Удаляем самое старое уведомление
        state.user_action_notified.shift();
      }
      if (
        state.user_action_notified[state.user_action_notified.length - 1]
          ?.message !== action.message
      ) {
        // Добавляем новое уведомление
        state.user_action_notified.push({
          ...action,
          id: v4(),
        });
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
