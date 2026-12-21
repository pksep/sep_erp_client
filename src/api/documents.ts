import serverApi from '@/utils/api/server-api';
import type {
  IFileFolder,
  IFileFolderMoveResult,
  IFileFolderUpdate
} from '@/components/FileBase/interfaces/file-folder';
import type {
  IPresignDocumentPutRequest,
  IPresignedDocumentPutResponse
} from '@/api/interface/documents-presign.interface';
import type { IBanDocumentRequest } from '@/api/interface/document-archive.interface';
import type { IDocumentThumbnailPathsResponse } from './interface/document-thumbnails';
import {
  AttachDocumentToEntityDtoType,
  IPaginationReturnData,
  ModelDocuments,
  ModuleIncludeForDocumentEnum,
  QueryPaginationDtoType,
  UpdateDocumentDtoType
} from '@pksep/zod-shared';

/** Читает готовые миниатюры известных файлов без загрузки самих изображений. */
export const fetchDocumentThumbnailPaths = async (
  paths: string[]
): Promise<Record<string, string>> => {
  const response = await serverApi.post<IDocumentThumbnailPathsResponse>(
    '/documents/thumbnails/paths',
    { paths },
    { parsed: true }
  );

  // При несовместимом ответе общий загрузчик вернёт исходные изображения.
  if (
    !response ||
    typeof response !== 'object' ||
    !('thumbnails' in response) ||
    !response.thumbnails ||
    typeof response.thumbnails !== 'object'
  )
    throw new Error('Некорректный ответ миниатюр');

  return response.thumbnails;
};

/** Получает прямой URL загрузки документа через существующий маршрут. */
export const presignDocumentPut = async (
  data: IPresignDocumentPutRequest
): Promise<IPresignedDocumentPutResponse> => {
  // Сервис документов выбирает bucket и выдаёт адрес PUT вместе с публичным URL.
  const response = await serverApi.post('/documents/presign', data, {
    parsed: true
  });

  return response;
};

/**
 * Возвращает методы API для работы с документами.
 */
const useDocuments = () => {
  /** Снимает привязку к указанной папке через общий серверный перенос файла. */
  const removeFileFromFolder = async (
    folderId: number,
    documentId: number
  ): Promise<IFileFolderMoveResult> => {
    const response = await serverApi.delete<IFileFolderMoveResult>(
      `/documents/folders/${folderId}/files/${documentId}`,
      { parsed: true }
    );

    // Неподтверждённый ответ не должен убирать карточку из текущего списка.
    if (
      !response ||
      typeof response !== 'object' ||
      response.document_id !== documentId ||
      response.folder_id !== null ||
      response.previous_folder_id !== folderId
    )
      throw new Error('Некорректный результат переноса файла');

    return response;
  };

  /** Переносит файл с серверной проверкой доступа к исходной папке и назначению. */
  const moveFileToFolder = async (
    folderId: number,
    documentId: number
  ): Promise<IFileFolderMoveResult> => {
    const response = await serverApi.patch<IFileFolderMoveResult>(
      `/documents/folders/${folderId}/files`,
      { document_id: documentId },
      { parsed: true }
    );

    if (
      !response ||
      typeof response !== 'object' ||
      !('document_id' in response) ||
      !('folder_id' in response)
    )
      throw new Error('Некорректный результат переноса файла');

    return response;
  };

  /** Возвращает папки выбранного уровня или всех уровней для выбора назначения. */
  const fetchFolders = async (
    archived = false,
    parentId?: number,
    includeNested = false
  ): Promise<IFileFolder[]> => {
    const query = new URLSearchParams({ archived: String(archived) });
    if (parentId !== undefined) query.set('parent_id', String(parentId));
    if (includeNested) query.set('include_nested', 'true');

    const response = await serverApi.get<IFileFolder[]>(
      `/documents/folders?${query}`,
      {
        parsed: true
      }
    );

    if (!Array.isArray(response)) throw new Error('Некорректный список папок');

    return response;
  };

  /** Проверяет доступ при переходе по ссылке на папку. */
  const fetchFolderById = async (id: number): Promise<IFileFolder> => {
    const response = await serverApi.get<IFileFolder>(
      `/documents/folders/${id}`,
      { parsed: true }
    );

    if (!response || typeof response !== 'object' || !('id' in response))
      throw new Error('Некорректные данные папки');

    return response;
  };

  /** Использует штатную фильтрацию документов в выбранной папке. */
  const fetchFolderFiles = async (
    id: number,
    data: QueryPaginationDtoType,
    pageSize?: number
  ): Promise<IPaginationReturnData<ModelDocuments>> => {
    const path = `/documents/folders/${id}/files`;
    const url = pageSize === undefined ? path : `${path}?pageSize=${pageSize}`;
    const response = await serverApi.post<
      IPaginationReturnData<ModelDocuments>
    >(url, data, {
      parsed: true
    });

    if (
      !response ||
      typeof response !== 'object' ||
      !('rows' in response) ||
      !('count' in response)
    )
      throw new Error('Некорректный список файлов');

    return response;
  };

  /** Сохраняет название и список пользователей одной операцией. */
  const updateFolder = async (
    id: number,
    data: IFileFolderUpdate
  ): Promise<IFileFolder> => {
    const response = await serverApi.patch<IFileFolder>(
      `/documents/folders/${id}`,
      data,
      { parsed: true }
    );

    if (!response || typeof response !== 'object' || !('id' in response))
      throw new Error('Некорректные данные папки');

    return response;
  };

  /** Задаёт архивный статус папки без изменения её содержимого. */
  const archiveFolder = async (
    id: number,
    ban: boolean
  ): Promise<IFileFolder> => {
    const response = await serverApi.patch<IFileFolder>(
      `/documents/folders/${id}/archive`,
      { ban },
      { parsed: true }
    );

    if (!response || typeof response !== 'object' || !('id' in response))
      throw new Error('Некорректные данные папки');

    return response;
  };

  /** Переносит папку целиком, сохраняя её название, файлы и список доступа. */
  const moveFolder = async (
    id: number,
    parentId: number | null
  ): Promise<IFileFolder> => {
    const response = await serverApi.patch<IFileFolder>(
      `/documents/folders/${id}/parent`,
      { parent_id: parentId },
      { parsed: true }
    );

    if (!response || typeof response !== 'object' || !('id' in response))
      throw new Error('Некорректные данные папки');

    return response;
  };

  /** Создаёт папку выбранного уровня и её доступ одним запросом. */
  const createFolder = async (
    name: string,
    accessUserIds: number[] = [],
    parentId?: number
  ): Promise<IFileFolder> => {
    // Сохраняем через обычный API-клиент с текущей сессией и обработкой ошибок.
    const response = await serverApi.post<Partial<IFileFolder>>(
      '/documents/folders',
      {
        name,
        access_user_ids: accessUserIds,
        ...(parentId === undefined ? {} : { parent_id: parentId })
      },
      { parsed: true }
    );

    if (
      !response ||
      typeof response !== 'object' ||
      !Number.isSafeInteger(response.id) ||
      response.id <= 0 ||
      typeof response.name !== 'string' ||
      !response.name.trim() ||
      response.parent_id !== (parentId ?? null)
    )
      throw new Error('Некорректный результат создания папки');

    // Созданная текущим пользователем папка пуста; список доступа уже сохранён этим POST.
    return {
      id: response.id,
      name: response.name,
      ban: response.ban ?? false,
      parent_id: response.parent_id,
      owner_id: response.owner_id ?? null,
      files_count: 0,
      access_user_ids: parentId === undefined ? [...accessUserIds] : [],
      can_edit: true
    };
  };

  /**
   * Получает список документов по параметрам пагинации и фильтрации.
   * @param data параметры пагинации и фильтрации документов
   */
  const fetchFilesByParams = async (
    data: QueryPaginationDtoType,
    pageSize?: number
  ): Promise<IPaginationReturnData<ModelDocuments> | null> => {
    // Запрашиваем документы по параметрам через общий API-клиент проекта.
    const url =
      pageSize === undefined
        ? '/documents/param'
        : `/documents/param?pageSize=${pageSize}`;
    const res = await serverApi.post(url, data, {
      parsed: true
    });

    // Возвращаем распарсенный ответ для дальнейшего обновления store.
    return res;
  };

  /** Получает документы из общего архива без доступа к обычной базе файлов. */
  const fetchArchiveFiles = async (
    data: QueryPaginationDtoType,
    pageSize?: number
  ): Promise<IPaginationReturnData<ModelDocuments> | null> => {
    const path =
      pageSize === undefined
        ? '/documents/archive'
        : `/documents/archive?pageSize=${pageSize}`;

    return serverApi.post(path, data, {
      parsed: true
    });
  };

  /**
   * Проверяет уникальность имени документа.
   * @param name имя документа для проверки
   * @param typeEntity контекст редактора сущности для проверки разрешения
   */
  const checkNameUniq = async (
    name: string,
    typeEntity?: ModuleIncludeForDocumentEnum
  ): Promise<number | boolean | null> => {
    // Контекст разрешает проверку имени при загрузке непосредственно из редактора.
    const query = typeEntity
      ? `?typeEntity=${encodeURIComponent(typeEntity)}`
      : '';
    // Отправляем на сервер нормализованное имя без крайних пробелов.
    const res = await serverApi.post(
      `/documents/name/check${query}`,
      { name: name.trim() },
      {
        parsed: true
      }
    );

    // Возвращаем результат проверки, включая валидное значение 0.
    return res;
  };

  /**
   * Создает несколько документов.
   * @param data данные для создания документов
   * @param typeEntity контекст редактора сущности для проверки разрешения
   */
  const pushDocuments = async (
    data: FormData,
    typeEntity?: ModuleIncludeForDocumentEnum
  ): Promise<ModelDocuments[] | null> => {
    // Multipart body недоступен guard до interceptor, поэтому контекст идёт в query.
    const query = typeEntity
      ? `?typeEntity=${encodeURIComponent(typeEntity)}`
      : '';
    // Передаем DTO напрямую: serverApi сам сериализует объект запроса.
    const res = await serverApi.post(`/documents/add${query}`, data, {
      parsed: true
    });

    // Возвращаем созданные документы вызывающему коду.
    return res;
  };

  /**
   * Переключает архивный статус или явно задаёт его для повторяемого действия.
   * @param data идентификатор документа и флаг открепления
   */
  const bannedFiles = async (
    data: IBanDocumentRequest
  ): Promise<ModelDocuments | null> => {
    // Приводим необязательный флаг к boolean для совместимости с текущим URL.
    const unpin = Boolean(data.unpin);
    const query =
      data.archived === undefined ? '' : `?archived=${data.archived}`;

    // Отправляем DELETE-запрос на архивирование или возврат из архива.
    const res = await serverApi.delete(
      `/documents/${data.id}/${unpin}${query}`,
      { parsed: true }
    );

    // Возвращаем ответ сервера для обновления состояния и сообщения.
    return res;
  };

  /**
   * Получает документ по идентификатору.
   * @param id идентификатор документа
   * @param light получить облегченную модель документа
   */
  const fetchFileById = async (
    id: number,
    light = false
  ): Promise<ModelDocuments | null> => {
    // Запрашиваем документ с учетом режима light.
    const res = await serverApi.get(`/documents/${id}/${light}`, {
      parsed: true
    });

    // Возвращаем документ для записи в выбранный файл store.
    return res;
  };

  /**
   * Обновляет данные документа.
   * @param data данные обновления документа
   */
  const updateDataFile = async (
    data: UpdateDocumentDtoType
  ): Promise<ModelDocuments | null> => {
    // Отправляем DTO обновления документа на сервер.
    const res = await serverApi.post(`/documents/update`, data, {
      parsed: true
    });

    // Возвращаем обновленную модель документа.
    return res;
  };

  /**
   * Прикрепляет документы к сущности.
   * @param data данные сущности и документов для прикрепления
   */
  const attachFileByIdToEntity = async (
    data: AttachDocumentToEntityDtoType
  ): Promise<ModelDocuments[] | null> => {
    // Отправляем PUT-запрос на прикрепление документов к сущности.
    const res = await serverApi.put(`/documents/attach-to-entity/`, data, {
      parsed: true
    });

    // Возвращаем обновленный список документов.
    return res;
  };

  return {
    moveFileToFolder,
    removeFileFromFolder,
    moveFolder,
    fetchFolders,
    fetchFolderById,
    fetchFolderFiles,
    updateFolder,
    archiveFolder,
    createFolder,
    fetchFilesByParams,
    fetchArchiveFiles,
    checkNameUniq,
    pushDocuments,
    bannedFiles,
    fetchFileById,
    updateDataFile,
    attachFileByIdToEntity
  };
};

export default useDocuments;
