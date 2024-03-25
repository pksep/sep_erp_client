import Req from '../../js/req';

export default {
  state: {
    files: [],
    banFiles: [],
    filesByParams: [],
    bannedFilesCount: 0,
    filesByParamCount: 0,
  },
  getters: {
    filesByParams(state) {
      return state.filesByParams;
    },

    filesByParamsCount(state) {
      return state.filesByParamCount;
    },
  },
  actions: {
    async fetchFilesArchive(ctx) {
      const res = await Req(`api/documents/archive`);
      if (!res.ok) return false;
      const result = await res.json();
      ctx.commit('addBannedFile', result);
    },

    async fetchFilesByParams(ctx, data) {
      const res = await Req(`api/documents/param`, {
        query: {
          page: data.currentPage,
          ban: data.ban,
          param: data.currentParam,
          searchString: data.searchString || '',
        },
      });
      const result = await res.json();
      ctx.commit('updateFilesByParam', result);
    },

    async fetchAvaChange(ctx, id) {
      const res = await Req(`api/documents/avachanges/${id}`);
      if (!res.ok) return false;
      return true;
    },

    async fetchFilesNames() {
      const res = await Req(`api/documents/names`);
      return await res.json();
    },

    async pushDocuments(ctx, data) {
      const res = await Req(`api/documents/add`, {
        method: 'post',
        body: data,
      });
      if (!res.ok) return false;
      const respons = await res.json();
      return respons;
    },

    async bannedFiles(ctx, { id, unpin = false }) {
      const res = await Req(`api/documents/${id}/${unpin}`, {
        method: 'delete',
      });
      const result = await res.json();
      if (!res.ok)
        return { type: 'e', message: 'Произошла ошика при изменении' };

      const re = await ctx.commit('banFiles', result);
      return { re, type: 's', message: 'Файл успешно изменен' };
    },

    async fetchFileById(ctx, id) {
      const res = await Req(`api/documents/${id}`);

      const result = await res.json();
      if (!res.ok) return false;
      return result;
    },

    async checkedType(ctx, { id, type }) {
      const res = await Req(`api/documents/editype`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          type,
        }),
      });

      if (!res.ok)
        return {
          type: 'e',
          message: 'Произошла ошика при изменении типа файла',
        };

      ctx.dispatch('fetchFiles');
      return { type: 's', message: 'Тип успешно изменен' };
    },

    async updateDataFile(ctx, data) {
      const res = await Req(`api/documents/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) return false;
      return true;
    },

    async setDetalForFile(ctx, data) {
      await Req(`api/documents/setdetal/`, {
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
  },
  mutations: {
    cleaerAllFiles(state) {
      state.filesByParams = [];
    },

    updateFilesByParam(state, files) {
      state.filesByParams = state.filesByParams.concat(files.rows);
      state.filesByParamCount = files.count;
    },

    pushFilesMutation(state, file) {
      state.filesByParams.unshift(file);
    },

    getBannedFiles(state, files) {
      state.banFiles = state.banFiles.concat(files.rows);
      state.bannedFilesCount = files.count;
    },

    addBannedFile(state, files) {
      state.banFiles = files;
    },
  },
};
