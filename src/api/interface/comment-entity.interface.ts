import type {
  AddCommentEntityDtoType,
  IPaginationReturnData,
  ModelComment,
  ThreadEntityPaginationDtoType,
  UpdateCommentEntityDtoType
} from '@pksep/zod-shared';
import type { ICommentDocument } from '@/components/Comments/interfaces/comment-document';

/** DTO создания комментария с метаданными файлов серверного маршрута. */
export type TCreateCommentEntityRequest = Omit<
  AddCommentEntityDtoType,
  'documents'
> & { documents?: ICommentDocument[] };

/** Контракт существующих маршрутов комментариев. */
export interface ICommentEntityApi {
  /** Возвращает страницу комментариев сущности. */
  fetchCommentEntities(
    data: ThreadEntityPaginationDtoType
  ): Promise<IPaginationReturnData<ModelComment>>;

  /** Возвращает ветку комментариев по её идентификатору. */
  fetchOneThread(id: string): Promise<ModelComment | null>;

  /** Создаёт комментарий с необязательными вложениями. */
  createCommentEntity(data: TCreateCommentEntityRequest): Promise<ModelComment>;

  /** Обновляет содержимое комментария. */
  updateCommentEntity(
    id: string,
    data: UpdateCommentEntityDtoType
  ): Promise<ModelComment>;

  /** Удаляет комментарий по идентификатору. */
  deleteCommentEntity(id: string): Promise<ModelComment | null>;

  /** Закрепляет комментарий. */
  pinCommentEntity(id: string): Promise<ModelComment>;

  /** Снимает закрепление комментария. */
  unpinCommentEntity(id: string): Promise<ModelComment>;
}
