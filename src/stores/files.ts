import Req from '@/utils/req';
import { defineStore } from 'pinia';
import { debounce } from 'lodash';
import {
  AttachDocumentToEntityDtoType,
  CreateArrDocumentsDtoType,
  ModelDocuments,
  QueryPaginationDtoType,
  UnpinDocumentDtoType,
  UpdateDocumentDtoType
} from '@sep-erp-server/zod-shared';

let debouncedFetch = null;

export const useFilesStore = defineStore('files', {
  state: () => ({
    _filesByParams: [],
    _filesByParamCount: 0,
    _oneSelectedFile: null
  }),
  getters: {
    filesByParams: state => state._filesByParams,
    filesByParamsCount: state => state._filesByParamCount,
    getOneSelectedFile: state => state._oneSelectedFile
  },
  actions: {
    async _fetchFilesByParams(data: QueryPaginationDtoType): Promise<boolean> {
      const res = await Req(`api/documents/param`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) {
        return false;
      }

      const result = await res.json();
      this.updateFilesByParam(result);
      return true;
    },

    fetchFilesByParams(data, deleteOlds = false) {
      if (!debouncedFetch) {
        debouncedFetch = debounce(this._fetchFilesByParams, 300);
      }
      debouncedFetch(data, deleteOlds);
    },

    async checkNameUniq(name: string): Promise<number | boolean> {
      const res = await Req(`api/documents/name/check`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: name.trim() })
      });
      if (!res.ok) return false;

      return await res.json();
    },

    async pushDocuments(
      data: CreateArrDocumentsDtoType
    ): Promise<ModelDocuments[]> {
      const res = await Req(`api/documents/add`, {
        method: 'post',
        body: data
      });
      if (!res.ok) return;
      const respons = await res.json();
      return respons;
    },

    async bannedFiles(data: { id: number; unpin?: boolean }) {
      const unpin = Boolean(data.unpin);
      const res = await Req(`api/documents/${data.id}/${unpin}`, {
        method: 'delete'
      });

      const content = await res.json();

      if (!res.ok) {
        return { type: 'e', message: 'Произошла ошибка при изменении' };
      }
      if (content.ban) {
        this.removeFileById(data.id);
        return { type: 's', message: 'Файл отправлен в архив' };
      }
      return { type: 's', message: 'Файл возвращен из архива' };
    },

    async fetchFileById(id: number, light = false): Promise<ModelDocuments> {
      const res = await Req(`api/documents/${id}/${light}`);

      const result = await res.json();
      if (!res.ok) return null;
      this.setOneSelectedFile(result);
      return result;
    },

    async updateDataFile(data: UpdateDocumentDtoType): Promise<ModelDocuments> {
      const res = await Req(`api/documents/update`, {
        method: 'post',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res.ok) return null;
      const updatedFile = await res.json();

      const index = this._filesByParams.findIndex(
        file => file.id === updatedFile.id
      );
      if (index !== -1) {
        this._filesByParams[index] = updatedFile;
      }
      return updatedFile;
    },

    /**
     * Прикрепляет файл к сущности по id сущности и id файла(-ов)
     * @param data
     */
    async attachFileByIdToEntity(
      data: AttachDocumentToEntityDtoType
    ): Promise<ModelDocuments | ModelDocuments[] | null> {
      const response = await Req(`api/documents/attach-to-entity/`, {
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'PUT',
        body: JSON.stringify(data)
      });

      return await response.json();
    },

    /**
     * Открепляет файл от сущности по id сущности и id файла(-ов)
     * @param data
     * @returns Файл(-ы)
     */
    async unpinFile(
      data: UnpinDocumentDtoType
    ): Promise<ModelDocuments | ModelDocuments[] | null> {
      const response = await Req(`api/documents/unpin-documents`, {
        method: 'put',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      return await response.json();
    },

    clearAllFiles() {
      this._filesByParams = [];
    },

    updateFilesByParam(files) {
      this._filesByParams = this._filesByParams.concat(files.rows);
      this._filesByParamCount = files.count;
    },
    addFileByParam(files) {
      this._filesByParams = [...files, ...this._filesByParams];
    },
    removeFileById(id) {
      this._filesByParams = this._filesByParams.filter(file => file.id !== id);
      this._filesByParamCount = this._filesByParams.length;
    },
    setOneSelectedFile(file) {
      this._oneSelectedFile = file;
    },
    banOneSelectedFileById(id) {
      this._filesByParams = this._filesByParams.map(file =>
        file.id === id ? { ...file, ban: true } : file
      );
    }
  }
});
