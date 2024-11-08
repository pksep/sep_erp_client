import Req from '@/utils/req';
import { defineStore } from 'pinia';

export const useFilesStore = defineStore('files', {
  state: () => ({
    _files: [],
    _filesByParams: [],
    _filesByParamCount: 0
  }),
  getters: {
    filesByParams: state => state._filesByParams,
    filesByParamsCount: state => state._filesByParamCount
  },
  actions: {
    async fetchFilesByParams(data) {
      console.log(data);
      const params = {
        page: data.page || 1,
        param: 'all',
        ban: false,
        searchString: data.searchString || ''
      };

      const res = await Req(`api/documents/param`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        query: params
      });

      if (!res.ok) return false;
      const result = await res.json();
      this.updateFilesByParam(result);
    },

    async fetchAvaChange(id) {
      const res = await Req(`api/documents/avachanges/${id}`);
      if (!res.ok) return false;
      return true;
    },

    async fetchFilesNames() {
      const res = await Req(`api/documents/names`);
      return await res.json();
    },

    async pushDocuments(data) {
      const res = await Req(`api/documents/add`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return false;
      const respons = await res.json();
      return respons;
    },

    async bannedFiles({ id, unpin = false }) {
      const res = await Req(`api/documents/${id}/${unpin}`, {
        method: 'delete'
      });

      const content = await res.json();

      if (!res.ok) {
        return { type: 'e', message: 'Произошла ошибка при изменении' };
      }
      if (content.ban) {
        return { type: 's', message: 'Файл отправлен в архив' };
      }
      return { type: 's', message: 'Файл возвращен из архива' };
    },

    async fetchFileById(id: number, light = false) {
      const res = await Req(`api/documents/${id}/${light}`);

      const result = await res.json();
      if (!res.ok) return false;
      return result;
    },

    async checkedType({ id, type }) {
      const res = await Req(`api/documents/editype`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id,
          type
        })
      });

      if (!res.ok)
        return {
          type: 'e',
          message: 'Произошла ошика при изменении типа файла'
        };

      return { type: 's', message: 'Тип успешно изменен' };
    },

    async updateDataFile(data) {
      const res = await Req(`api/documents/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return false;
      return true;
    },

    async setDetalForFile(data) {
      await Req(`api/documents/setdetal/`, {
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },
    clearAllFiles() {
      this._filesByParams = [];
    },

    updateFilesByParam(files) {
      this._filesByParams = this._filesByParams.concat(files.rows);
      this._filesByParamCount = files.count;
    },

    pushFilesMutation(file) {
      this._filesByParams.unshift(file);
    }
  }
});
