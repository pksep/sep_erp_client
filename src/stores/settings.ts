import { IAttrFiles } from '@/stores/interfaces/settings';
import loadFile from '@/utils/file/load-file';
import Req from '@/utils/req';
import { ModelInaction } from '@sep-erp-server/zod-shared';
import { defineStore } from 'pinia';

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    _db: [] as IAttrFiles[]
  }),
  getters: {
    getDB: state => state._db
  },
  actions: {
    async fetchDB(): Promise<IAttrFiles[]> {
      const res = await Req(`api/settings/db/`);
      if (res.ok == true) {
        const result = await res.json();
        this.setDB(result);
        return result;
      }
    },

    async fetchAddDB() {
      return await Req(`api/settings/db/new/`);
    },
    async fetchDropDB(name_dump: string) {
      const res = await Req(`api/settings/db/${name_dump}`, {
        method: 'delete'
      });
      if (res.ok) this.filterDB(name_dump);
      return res;
    },

    async fetchLoadDb(name_dump: string, isUpdateDb = true) {
      const res = await Req(`api/settings/db/load/${name_dump}/${isUpdateDb}`, {
        method: 'PUT'
      });
      if (!res.ok) return false;
    },
    async fetchInactionHors(): Promise<ModelInaction | null> {
      const res = await Req(`api/settings/inaction/`);
      if (!res.ok) return null;

      const result = await res.json();
      return result;
    },
    async fetchChangeInaction(hors: number): Promise<boolean> {
      const res = await Req(`api/settings/inaction/${hors}`, {
        method: 'put'
      });
      if (!res.ok) return false;
      return true;
    },

    async fetchDownloadDb(nameDb: string): Promise<boolean> {
      const res = await Req(`api/settings/db/download/${nameDb}`);
      if (!res.ok) return false;

      const blob = await res.blob();
      loadFile(blob, nameDb);

      return true;
    },
    setDB(result) {
      this._db = result;
    },
    filterDB(name_dump: string) {
      this._db = this._db.filter(db => db.name != name_dump);
    }
  }
});
