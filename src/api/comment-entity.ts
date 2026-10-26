import serverApi from '@/utils/api/server-api';
import type {
  IPaginationReturnData,
  ModelComment,
  ThreadEntityPaginationDtoType,
  UpdateCommentEntityDtoType
} from '@pksep/zod-shared';
import type {
  ICommentEntityApi,
  TCreateCommentEntityRequest
} from '@/api/interface/comment-entity.interface';

/** Создаёт клиент существующих маршрутов комментариев. */
const useCommentEntityApi = (): ICommentEntityApi => {
  /** Загружает страницу корневых комментариев указанной сущности. */
  const fetchCommentEntities = async (
    data: ThreadEntityPaginationDtoType
  ): Promise<IPaginationReturnData<ModelComment>> => {
    // Передаём только page, как прежний запрос store.
    const response = await serverApi.get(
      `/comments/by-entity/${data.entityType}/${data.entityId}?page=${data.page}`,
      { parsed: true }
    );

    return response;
  };

  /** Загружает всю ветку ответов по идентификатору thread. */
  const fetchOneThread = async (id: string): Promise<ModelComment | null> => {
    // Сервер может вернуть null, если ветка отсутствует.
    const response = await serverApi.get(`/comments/by-thread/${id}`, {
      parsed: true
    });

    return response;
  };

  /** Создаёт корневой комментарий или ответ вместе с метаданными файлов. */
  const createCommentEntity = async (
    data: TCreateCommentEntityRequest
  ): Promise<ModelComment> => {
    // Сервер связывает новый корень с сущностью в транзакции.
    const response = await serverApi.post('/comments/create', data, {
      parsed: true
    });

    return response;
  };

  /** Сохраняет новое содержимое выбранного комментария. */
  const updateCommentEntity = async (
    id: string,
    data: UpdateCommentEntityDtoType
  ): Promise<ModelComment> => {
    // Сохраняем PUT-маршрут и исходный DTO без преобразований.
    const response = await serverApi.put(`/comments/${id}`, data, {
      parsed: true
    });

    return response;
  };

  /** Удаляет комментарий и возвращает результат сервера. */
  const deleteCommentEntity = async (
    id: string
  ): Promise<ModelComment | null> => {
    // Сервер удаляет корневую связь, если удалён первый комментарий ветки.
    const response = await serverApi.delete(`/comments/${id}`, {
      parsed: true
    });

    return response;
  };

  /** Закрепляет комментарий без тела запроса. */
  const pinCommentEntity = async (id: string): Promise<ModelComment> => {
    // Сервер меняет признак закрепления и сбрасывает кеш ветки.
    const response = await serverApi.put(`/comments/${id}/pin`, undefined, {
      parsed: true
    });

    return response;
  };

  /** Открепляет комментарий без тела запроса. */
  const unpinCommentEntity = async (id: string): Promise<ModelComment> => {
    // Сервер восстанавливает обычный порядок и сбрасывает кеш ветки.
    const response = await serverApi.put(`/comments/${id}/unpin`, undefined, {
      parsed: true
    });

    return response;
  };

  // Публикуем только маршруты, используемые store комментариев.
  return {
    fetchCommentEntities,
    fetchOneThread,
    createCommentEntity,
    updateCommentEntity,
    deleteCommentEntity,
    pinCommentEntity,
    unpinCommentEntity
  };
};

export default useCommentEntityApi;
