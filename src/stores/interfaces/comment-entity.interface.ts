import type { ThreadEntityPaginationDtoType } from '@pksep/zod-shared';

/** Параметры визуального порядка веток комментариев. */
export type TCommentSortOptions = {
  reversedByCss?: boolean;
};

/** Идентификатор сущности, которой принадлежит активная панель. */
export type TCommentEntityContext = Pick<
  ThreadEntityPaginationDtoType,
  'entityId' | 'entityType'
>;
