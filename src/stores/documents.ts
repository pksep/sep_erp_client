import useDocumentsApi from '@/api/documents';
import { defineStore } from 'pinia';
import {
  AttachDocumentToEntityDtoType,
  CreateArrDocumentsDtoType,
  IPaginationReturnData,
  ModelDocuments,
  UnpinDocumentDtoType,
  UpdateDocumentDtoType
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
     * Создает документы и возвращает созданные модели.
     * @param data данные для создания документов
     */
    async pushDocuments(
      data: CreateArrDocumentsDtoType
    ): Promise<ModelDocuments[]> {
      // Создаем документы через API-слой.
      const res = await useDocumentsApi().pushDocuments(data);

      if (!res) return null;

      return res;
    },

    /**
     * Переключает архивный статус документа и удаляет его из текущего списка.
     * @param data идентификатор документа и флаг открепления
     */
    async bannedFiles(data: { id: number; unpin?: boolean }) {
      // Выполняем архивирование через API-слой.
      const res = await useDocumentsApi().bannedFiles(data);

      if (!res) return null;

      // Удаляем документ из локального списка после успешного ответа.
      this.removeFileById(data.id);
      if (res.ban) {
        return { type: 's', message: 'Файл отправлен в архив' };
      }
      return { type: 's', message: 'Файл возвращен из архива' };
    },

    /**
     * Загружает документ по идентификатору и сохраняет его выбранным.
     * @param id идентификатор документа
     * @param light получить облегченную модель документа
     */
    async fetchFileById(id: number, light = false): Promise<ModelDocuments> {
      // Получаем документ через API-слой.
      const res = await useDocumentsApi().fetchFileById(id, light);

      if (!res) return null;

      // Сохраняем документ как выбранный.
      this.setOneSelectedFile(res);
      return res;
    },

    /**
     * Обновляет данные документа и заменяет его в текущем списке.
     * @param data данные обновления документа
     */
    async updateDataFile(data: UpdateDocumentDtoType): Promise<ModelDocuments> {
      // Отправляем обновление через API-слой.
      const res = await useDocumentsApi().updateDataFile(data);

      if (!res) return null;

      // Находим текущий документ в списке.
      const index = this._filesByParams.findIndex(file => file.id === res.id);
      if (index !== -1) {
        // Заменяем элемент обновленной моделью.
        this._filesByParams[index] = res;
      }
      return res;
    },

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
