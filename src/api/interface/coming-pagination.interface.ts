import type { IPaginationReturnData } from '@pksep/zod-shared';

/** Ответ прихода; локальное расширение до публикации обновлённого общего DTO. */
export interface IComingPaginationResponse<T> extends IPaginationReturnData<T> {
  hasAvailableComing: boolean;
}
