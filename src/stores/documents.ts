import useDocumentsApi from '@/api/documents';
import { defineStore } from 'pinia';
import {
  AttachDocumentToEntityDtoType,
  IPaginationReturnData,
  ModelDocuments,
  UnpinDocumentDtoType
} from '@pksep/zod-shared';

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
    /**
     * Прикрепляет файл к сущности по id сущности и id файла(-ов)
     * @param data
     */
    async attachFileByIdToEntity(
      data: AttachDocumentToEntityDtoType
    ): Promise<ModelDocuments[] | null> {
      // Прикрепляем документы через API-слой.
      const res = await useDocumentsApi().attachFileByIdToEntity(data);

      if (!res) return null;

      return res;
    },

    /**
     * Открепляет файл от сущности по id сущности и id файла(-ов)
     * @param data
     */
    async unpinFile(
      data: UnpinDocumentDtoType
    ): Promise<ModelDocuments[] | null> {
      // Открепляем документы через API-слой.
      const res = await useDocumentsApi().unpinFile(data);

      if (!res) return null;

      return res;
    },

    /**
     * Очищает список документов.
     */
    clearAllFiles() {
      // Сбрасываем массив документов.
      this._filesByParams = [];
    },

    /**
     * Добавляет страницу документов в текущий список.
     * @param files страница документов с общим количеством
     */
    updateFilesByParam(files: IPaginationReturnData<ModelDocuments>) {
      // Добавляем новую страницу к уже загруженным документам.
      this._filesByParams = this._filesByParams.concat(files.rows);
      // Обновляем общий счетчик документов.
      this._filesByParamCount = files.count;
    },

    /**
     * Добавляет документы в начало текущего списка.
     * @param files документы для добавления
     */
    addFileByParam(files: ModelDocuments[]) {
      // Формируем новый массив, чтобы Pinia отследила изменение.
      this._filesByParams = [...files, ...this._filesByParams];
    },

    /**
     * Удаляет документ из текущего списка по идентификатору.
     * @param id идентификатор документа
     */
    removeFileById(id: number) {
      // Исключаем документ из массива по id.
      this._filesByParams = this._filesByParams.filter(file => file.id !== id);
      // Синхронизируем счетчик с текущим количеством элементов.
      this._filesByParamCount = this._filesByParams.length;
    },

    /**
     * Сохраняет выбранный документ.
     * @param file выбранный документ
     */
    setOneSelectedFile(file: ModelDocuments) {
      // Записываем выбранный документ в state.
      this._oneSelectedFile = file;
    },

    /**
     * Помечает документ архивным в текущем списке.
     * @param id идентификатор документа
     */
    banOneSelectedFileById(id: number) {
      // Обновляем только документ с указанным id.
      this._filesByParams = this._filesByParams.map(file =>
        file.id === id ? { ...file, ban: true } : file
      );
    }
  }
});
