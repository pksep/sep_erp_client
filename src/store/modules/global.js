export default {
  state: {
    title_inform: '',
    message_inform: '',
    type_inform: '',
    key_inform: 999,

    historySearch: localStorage.getItem('historySearch')
      ? JSON.parse(localStorage.getItem('historySearch'))
      : []
  },
  getters: {
    getTitleInform(state) {
      return state.title_inform;
    },
    getMessageInform(state) {
      return state.message_inform;
    },
    getTypeInform(state) {
      return state.type_inform;
    },
    getKeyInform(state) {
      return state.key_inform;
    },
    getHistorySearch(state) {
      return state.historySearch;
    }
  },
  mutations: {
    setTitleInform(state, val) {
      state.title_inform = val;
    },
    setMessageInform(state, val) {
      state.message_inform = val;
    },
    setTypeInform(state, val) {
      state.type_inform = val;
    },
    setKeyInform(state, val) {
      state.key_inform = val;
    },
    addHistorySearch(state, search_item) {
      if (search_item) {
        if (state.historySearch.length && state.historySearch[0] == search_item)
          return;
        state.historySearch.unshift(search_item);
      }

      if (state.historySearch.length > 20) state.historySearch.pop();

      localStorage.setItem(
        'historySearch',
        JSON.stringify(state.historySearch)
      );
    }
  }
};
