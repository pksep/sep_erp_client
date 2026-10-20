import serverApi from '@/utils/api/server-api';
import type {
  IPaginationReturnData,
  ModelComment,
  ThreadEntityDtoType
} from '@pksep/zod-shared';

/**
 * Получает первый комментарий сущности для превью, не меняя состояние панели обсуждения.
 * @param entity Тип и идентификатор сущности.
 * @returns Первый комментарий или null, если обсуждение пустое.
 */
export const fetchFirstCommentByEntity = async (
  entity: ThreadEntityDtoType
): Promise<ModelComment | null> => {
  // Используем ту же серверную операцию, что и список комментариев.
  const result = await serverApi.get<IPaginationReturnData<ModelComment>>(
    `/comments/by-entity/${entity.entityType}/${entity.entityId}?page=0&limit=1`,
    { parsed: true }
  );

  // HTTP-клиент допускает несколько форматов ответа; здесь нужен список.
  if (
    typeof result !== 'object' ||
    result === null ||
    !('rows' in result) ||
    !Array.isArray(result.rows)
  ) {
    throw new Error('Не удалось загрузить комментарии');
  }

  return result.rows[0] || null;
};
