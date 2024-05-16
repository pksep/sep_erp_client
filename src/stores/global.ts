import { defineStore } from 'pinia';

export const useGlobalStore = defineStore('global', {
  state: () => ({
    _titleInform: '',
    _messageInform: '',
    _typeInform: '',
    _keyInform: 999,

    _historySearch: localStorage.getItem('historySearch')
      ? JSON.parse(localStorage.getItem('historySearch'))
      : []
  }),
  getters: {
    getTitleInform: state => state._titleInform,
    getMessageInform: state => state._messageInform,
    getTypeInform: state => state._typeInform,
    getKeyInform: state => state._keyInform,
    getHistorySearch: state => state._historySearch
  },
  actions: {
    setTitleInform(val) {
      this._titleInform = val;
    },
    setMessageInform(val) {
      this._messageInform = val;
    },
    setTypeInform(val) {
      this._typeInform = val;
    },
    setKeyInform(val) {
      this._keyInform = val;
    },
    addHistorySearch(search_item) {
      if (search_item) {
        if (this._historySearch.length && this._historySearch[0] == search_item)
          return;
        this._historySearch.unshift(search_item);
      }

      if (this._historySearch.length > 20) this._historySearch.pop();

      localStorage.setItem(
        'historySearch',
        JSON.stringify(this._historySearch)
      );
    }
  }
});
