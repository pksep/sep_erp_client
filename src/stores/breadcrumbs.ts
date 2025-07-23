import { defineStore } from 'pinia';

export const useBreadcrumbsStore = defineStore('breadcrumbs', {
  state: () => ({
    _path: ''
  }),
  getters: {
    getPath: state => state._path
  },
  actions: {
    setPath(path: string) {
      this._path = path;
    },
    clearPath() {
      this._path = null;
    }
  }
});
