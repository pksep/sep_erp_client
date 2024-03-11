import { v4 } from 'uuid';
export default {
  state: {
    sseNotified: [],
  },
  getters: {
    getSseNotified(state) {
      return state.sseNotified;
    },
  },
  mutations: {
    addSSeNotified(state, action) {
      console.log('sse notif ',state.sseNotified);
      if (state.sseNotified.length >= 4) {
        // Удаляем самое старое уведомление
        state.sseNotified.shift();
      }
      if (
        state.sseNotified[state.sseNotified.length - 1]?.message !==
        action.message
      ) {
        // Добавляем новое уведомление
        state.sseNotified.push({
          ...action,
          id: v4(),
        });
      }
    },

    removeSseNotified(state, _id) {
      state.sseNotified = state.sseNotified.filter((item) => item.id !== _id);
    },

    removeAllSseNotified(state) {
      state.sseNotified = [];
    },
  },
};
