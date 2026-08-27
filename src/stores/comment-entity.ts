import { Reqi } from '@/utils/req';
import type { ICommentDocument } from '@/components/Comments/interfaces/comment-document';
import {
  AddCommentEntityDtoType,
  UpdateCommentEntityDtoType,
  IPaginationReturnData,
  ModelComment,
  ThreadEntityPaginationDtoType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';
import { mergeCommentTreeUpdate } from '@/components/Comments/utils/comment-tree';

type TCommentSortOptions = {
  reversedByCss?: boolean;
};

type TCommentEntityContext = Pick<
  ThreadEntityPaginationDtoType,
  'entityId' | 'entityType'
>;

type TCommentFileMetadata = ICommentDocument;

type TUploadTarget = {
  objectName: string;
  putUrl?: string;
  uploadUrl?: string;
  publicUrl?: string;
};

const MEDIA_DIMENSIONS_TIMEOUT_MS = 5000;

/** Формирует стабильный ключ владельца общего списка комментариев. */
const getCommentEntityContextKey = (data: TCommentEntityContext): string =>
  `${data.entityType}:${data.entityId}`;

export const useCommentEntityStore = defineStore('comment-entity', {
  state: () => ({
    _commentEntities: [],
    _commentEntitiesCount: 0,
    _loading: false,
    _commentEntityContextKey: null as string | null,
    _commentEntityContextVersion: 0
  }),
  getters: {
    getCommentEntities: state => state._commentEntities,
    getCommentEntitiesCount: state => state._commentEntitiesCount,
    getLoading: state => state._loading
  },
  actions: {
    /** Проверяет, что асинхронная операция всё ещё относится к активной панели. */
    isCommentEntityContextCurrent(
      contextKey: string | null,
      contextVersion: number
    ): boolean {
      return Boolean(
        contextKey &&
          this._commentEntityContextKey === contextKey &&
          this._commentEntityContextVersion === contextVersion
      );
    },

    /**
     * Получает размеры изображения или видео для корректной пропорции превью.
     * @param file Локальный медиафайл до отправки в хранилище.
     */
    async getMediaDimensions(file: File): Promise<{
      width: number | null;
      height: number | null;
    }> {
      // Обычным документам размеры для интерфейса не требуются.
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        return { width: null, height: null };
      }

      return new Promise(resolve => {
        // Для фото браузер получает естественный размер через Image.
        if (file.type.startsWith('image/')) {
          const image = new Image();
          const objectUrl = URL.createObjectURL(file);
          let isSettled = false;

          /** Завершает чтение изображения и освобождает временный URL. */
          const finish = (
            width: number | null,
            height: number | null
          ): void => {
            // Поздние события после тайм-аута не должны повторно завершать Promise.
            if (isSettled) return;

            isSettled = true;
            clearTimeout(timeoutId);
            image.onload = null;
            image.onerror = null;
            URL.revokeObjectURL(objectUrl);
            resolve({ width, height });
          };

          const timeoutId = window.setTimeout(() => {
            finish(null, null);
          }, MEDIA_DIMENSIONS_TIMEOUT_MS);

          image.onload = () => {
            finish(image.naturalWidth || null, image.naturalHeight || null);
          };

          image.onerror = () => {
            finish(null, null);
          };

          image.src = objectUrl;
          return;
        }

        // Для ролика достаточно загрузить метаданные без скачивания всего файла.
        const video = document.createElement('video');
        const objectUrl = URL.createObjectURL(file);
        let isSettled = false;

        /** Завершает чтение метаданных и освобождает временный URL. */
        const finish = (width: number | null, height: number | null): void => {
          // Одновременно может сработать только одно из событий или таймер.
          if (isSettled) return;

          isSettled = true;
          clearTimeout(timeoutId);
          video.removeAttribute('src');
          video.load();
          URL.revokeObjectURL(objectUrl);
          resolve({ width, height });
        };

        const timeoutId = window.setTimeout(() => {
          finish(null, null);
        }, MEDIA_DIMENSIONS_TIMEOUT_MS);

        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          finish(video.videoWidth || null, video.videoHeight || null);
        };
        video.onerror = () => {
          finish(null, null);
        };
        video.src = objectUrl;
      });
    },

    uploadFileToMinio(uploadUrl: string, file: File): Promise<void> {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open('PUT', uploadUrl);

        if (file.type) {
          xhr.setRequestHeader('Content-Type', file.type);
        }

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
            return;
          }

          reject(new Error(`Failed to upload file to storage: ${xhr.status}`));
        };

        xhr.onerror = () => {
          reject(new Error('Failed to upload file to storage: network error'));
        };

        xhr.onabort = () => {
          reject(new Error('Failed to upload file to storage: upload aborted'));
        };

        xhr.send(file);
      });
    },

    /**
     * Uploads comment attachments while reading optional media dimensions in parallel.
     * @param files Files selected in the comment editor.
     */
    async uploadCommentDocuments(
      files: File[] = []
    ): Promise<TCommentFileMetadata[]> {
      if (!files.length) return [];

      // Metadata is optional for rendering, so it must not delay the start of the upload.
      const dimensionsPromise = Promise.all(
        files.map(file => this.getMediaDimensions(file))
      );

      const presigned = (await Promise.all(
        files.map(file =>
          Reqi(`api/documents/presign`, {
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json'
            },
            method: 'post',
            body: JSON.stringify({
              originalName: file.name,
              contentType: file.type,
              bucketName: 'comments-prod'
            })
          })
        )
      )) as Array<TUploadTarget | null>;

      const preparedUploads = presigned.map((item, index) => {
        const file = files[index];
        const uploadUrl = item?.uploadUrl || item?.putUrl;

        if (!item?.objectName || !uploadUrl || !item.publicUrl) {
          throw new Error(
            `Не удалось подготовить загрузку файла «${file?.name || 'без имени'}»`
          );
        }

        return { item, file, index, uploadUrl };
      });

      await Promise.all(
        preparedUploads.map(async ({ uploadUrl, file }) => {
          await this.uploadFileToMinio(uploadUrl, file);
        })
      );

      // Preserve the existing aspect-ratio metadata when the browser can read it.
      const dimensions = await dimensionsPromise;

      return preparedUploads.map(({ item, file, index }) => ({
        id: null,
        external_id: null,
        name: item.objectName,
        original_name: file?.name || item.objectName,
        path: item.publicUrl,
        type:
          file?.type?.startsWith('image/') || file?.type?.startsWith('video/')
            ? 'media'
            : 'file',
        width: dimensions[index]?.width ?? null,
        height: dimensions[index]?.height ?? null,
        size: file?.size ?? null,
        description: '',
        version: 1,
        ban: false,
        ava: false,
        sync_s3: false,
        hash: undefined,
        responsible_user_id: null
      })) as TCommentFileMetadata[];
    },

    normalizeComment(
      comment: ModelComment | null | undefined,
      options?: TCommentSortOptions
    ): ModelComment | null {
      if (!comment) {
        return null;
      }

      return {
        ...comment,
        replies: this.sortComments(comment.replies || [], {
          reversedByCss: options?.reversedByCss
        })
          .map(reply => this.normalizeComment(reply, options))
          .filter(Boolean) as ModelComment[]
      };
    },

    sortComments(
      items: ModelComment[] = [],
      options?: TCommentSortOptions
    ): ModelComment[] {
      return [...items].sort((a, b) => {
        if (Boolean(a.is_pinned) !== Boolean(b.is_pinned)) {
          if (options?.reversedByCss) {
            return Number(Boolean(a.is_pinned)) - Number(Boolean(b.is_pinned));
          }

          return Number(Boolean(b.is_pinned)) - Number(Boolean(a.is_pinned));
        }

        if (options?.reversedByCss) {
          return (
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
        }

        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      });
    },

    async fetchCommentEntities(
      data: ThreadEntityPaginationDtoType
    ): Promise<IPaginationReturnData<ModelComment>> {
      const requestContextKey = getCommentEntityContextKey(data);
      if (
        data.page === 0 &&
        this._commentEntityContextKey !== requestContextKey
      ) {
        // Новая сущность сразу получает пустой список и инвалидирует старые ответы.
        this._commentEntityContextKey = requestContextKey;
        this._commentEntityContextVersion += 1;
        this._commentEntities = [];
        this._commentEntitiesCount = 0;
      }

      const requestContextVersion = this._commentEntityContextVersion;
      const ownsCommentList =
        this._commentEntityContextKey === requestContextKey;
      if (ownsCommentList) this._loading = true;

      const result = await Reqi(
        `api/comments/by-entity/${data.entityType}/${data.entityId}`,
        { query: { page: data.page } }
      );

      // Ответ предыдущей задачи не может перезаписать уже открытую панель.
      if (
        !this.isCommentEntityContextCurrent(
          requestContextKey,
          requestContextVersion
        )
      ) {
        return result;
      }

      if (data.page) {
        this.pushCommentsEntities(result);
      } else {
        this.setCommentEntities(result);
      }

      return result;
    },

    /**
     * Обновляет свежую страницу комментариев, не удаляя ранее загруженные страницы.
     */
    async refreshCommentEntities(
      data: ThreadEntityPaginationDtoType
    ): Promise<IPaginationReturnData<ModelComment>> {
      const requestContextKey = getCommentEntityContextKey(data);
      const requestContextVersion = this._commentEntityContextVersion;
      // Фоновый запрос не включает общий loader, чтобы список не мигал при синхронизации.
      const result = await Reqi(
        `api/comments/by-entity/${data.entityType}/${data.entityId}`,
        { query: { page: 0 } }
      );

      // Polling скрытой или уже закрытой задачи не меняет активный список.
      if (
        !this.isCommentEntityContextCurrent(
          requestContextKey,
          requestContextVersion
        )
      ) {
        return result;
      }

      // Свежие ветки заменяют свои локальные версии, включая новые ответы.
      const refreshedComments = result.rows
        .map(comment => this.normalizeComment(comment, { reversedByCss: true }))
        .filter(Boolean) as ModelComment[];
      const refreshedThreadIds = new Set(
        refreshedComments.map(comment => comment.thread_id)
      );

      // Ветки из ранее загруженных страниц остаются доступными после обновления.
      const preservedComments = this._commentEntities.filter(
        comment => !refreshedThreadIds.has(comment.thread_id)
      );
      this._commentEntities = this.sortComments(
        [...preservedComments, ...refreshedComments],
        { reversedByCss: true }
      );
      this._commentEntitiesCount = result.count;

      return result;
    },

    async fetchOneThread(id: string): Promise<ModelComment> {
      const requestContextKey = this._commentEntityContextKey;
      const requestContextVersion = this._commentEntityContextVersion;
      if (requestContextKey) this._loading = true;
      const result = await Reqi(`api/comments/by-thread/${id}`);

      if (
        this.isCommentEntityContextCurrent(
          requestContextKey,
          requestContextVersion
        )
      ) {
        this.setThreadEntity(result);
      }

      return result;
    },

    async createCommentEntity(
      data: AddCommentEntityDtoType & { documents?: ICommentDocument[] }
    ): Promise<ModelComment> {
      const requestContextKey = getCommentEntityContextKey(data);
      const requestContextVersion = this._commentEntityContextVersion;
      const result = await Reqi(`api/comments/create`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify(data)
      });

      if (!result) {
        throw new Error('Не удалось создать комментарий');
      }

      // Комментарий сохранён в исходной задаче, но показывается только пока она активна.
      if (
        !this.isCommentEntityContextCurrent(
          requestContextKey,
          requestContextVersion
        )
      ) {
        return result;
      }

      if (data.threadId) {
        this.pushCommentEntitiesReply(result, data.threadId);
      } else {
        this.unshiftCommentEntities(result);
      }

      return result;
    },

    async updateCommentEntity(
      id: string,
      data: UpdateCommentEntityDtoType
    ): Promise<ModelComment> {
      const requestContextKey = this._commentEntityContextKey;
      const requestContextVersion = this._commentEntityContextVersion;
      const result = await Reqi(`api/comments/${id}`, {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        method: 'put',
        body: JSON.stringify(data)
      });

      if (
        this.isCommentEntityContextCurrent(
          requestContextKey,
          requestContextVersion
        )
      ) {
        this.updateOneComment(result);
      }

      return result;
    },

    async deleteCommentEntity(id: string): Promise<ModelComment> {
      const requestContextKey = this._commentEntityContextKey;
      const requestContextVersion = this._commentEntityContextVersion;
      const result = await Reqi(`api/comments/${id}`, {
        method: 'delete'
      });

      if (
        this.isCommentEntityContextCurrent(
          requestContextKey,
          requestContextVersion
        )
      ) {
        this.deleteOneComment(id);
      }

      return result;
    },

    async pinCommentEntity(id: string): Promise<ModelComment> {
      const requestContextKey = this._commentEntityContextKey;
      const requestContextVersion = this._commentEntityContextVersion;
      const result = await Reqi(`api/comments/${id}/pin`, {
        method: 'put'
      });

      if (
        this.isCommentEntityContextCurrent(
          requestContextKey,
          requestContextVersion
        )
      ) {
        this.updateOneComment(result);
      }

      return result;
    },

    async unpinCommentEntity(id: string): Promise<ModelComment> {
      const requestContextKey = this._commentEntityContextKey;
      const requestContextVersion = this._commentEntityContextVersion;
      const result = await Reqi(`api/comments/${id}/unpin`, {
        method: 'put'
      });

      if (
        this.isCommentEntityContextCurrent(
          requestContextKey,
          requestContextVersion
        )
      ) {
        this.updateOneComment(result);
      }

      return result;
    },

    setCommentEntities(data: IPaginationReturnData<ModelComment>): void {
      this._commentEntities = this.sortComments(
        data.rows
          .map(comment =>
            this.normalizeComment(comment, { reversedByCss: true })
          )
          .filter(Boolean)
      );
      this._commentEntitiesCount = data.count;
      this._loading = false;
    },

    setThreadEntity(data: ModelComment): void {
      const normalized = this.normalizeComment(data, { reversedByCss: true });
      if (!normalized) return;

      this._commentEntities = this._commentEntities.map(item =>
        item.thread_id === data.thread_id ? normalized : item
      );
    },

    setLength(threadId: string, length: number): void {
      const comment = this._commentEntities.find(c => c.thread_id === threadId);
      if (!comment) return;
      comment.replies = comment.replies.slice(-length);
    },

    pushCommentsEntities(data: IPaginationReturnData<ModelComment>): void {
      this._commentEntities = this.sortComments([
        ...this._commentEntities,
        ...data.rows
          .map(comment =>
            this.normalizeComment(comment, { reversedByCss: true })
          )
          .filter(Boolean)
      ]);
      this._commentEntitiesCount = data.count;
      this._loading = false;
    },

    unshiftCommentEntities(data: ModelComment): void {
      const normalized = this.normalizeComment(data, { reversedByCss: true });
      if (!normalized) return;

      this._commentEntities = this.sortComments([
        normalized,
        ...this._commentEntities
      ]);
    },

    pushCommentEntitiesReply(data: ModelComment, id: string): void {
      const comment = this._commentEntities.find(item => item.thread_id === id);
      if (!comment) return;

      const normalized = this.normalizeComment(data, { reversedByCss: true });
      if (!normalized) return;

      const replies = comment.replies;
      if (!replies) {
        comment.replies = [];
      }

      comment.replies = this.sortComments(
        [...(comment.replies || []), normalized],
        {
          reversedByCss: true
        }
      );
    },

    updateOneComment(data: ModelComment): void {
      this._commentEntities = this.sortComments(
        mergeCommentTreeUpdate(this._commentEntities, data)
          .map(comment =>
            this.normalizeComment(comment, { reversedByCss: true })
          )
          .filter(Boolean) as ModelComment[]
      );
    },

    deleteOneComment(id: string): void {
      this._commentEntities = this._commentEntities
        .map(comment => {
          if (comment.id === id) {
            return null;
          }

          const filteredReplies =
            comment.replies?.filter(reply => reply.id !== id) || [];

          return { ...comment, replies: filteredReplies };
        })
        .filter(Boolean);
    },

    reset(data?: TCommentEntityContext) {
      if (
        data &&
        this._commentEntityContextKey !== getCommentEntityContextKey(data)
      ) {
        return;
      }

      // Новая версия делает безопасными уже отправленные запросы старой панели.
      this._commentEntityContextKey = null;
      this._commentEntityContextVersion += 1;
      this._commentEntities = [];
      this._commentEntitiesCount = 0;
      this._loading = false;
    }
  }
});
