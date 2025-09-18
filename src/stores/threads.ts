import { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';

export const useThreadsStore = defineStore('thread', {
  state: () => ({
    _thread: [],
    _loading: false
  }),
  getters: {
    getThread: state => state._thread,
    getLoading: state => state._loading
  },
  actions: {
    async fetchGetExpenditures(id: number): Promise<void> {
      this._loading = true;
      const result = await Reqi(`api/threads/list/${id}`);
      setTimeout(() => {
        this.setThread(result);
      }, 1000);
    },
    setThread(thread): void {
      this._thread = thread;
      this._loading = false;
    },
    reset() {
      this._thread = [];
      this._loading = false;
    }
  }
});
