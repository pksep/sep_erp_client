import type { CreateMovingDtoZodType } from '@pksep/zod-shared';

/** Контракт существующего маршрута создания перемещения. */
export interface IMovingApi {
  fetchCreateMoving(data: CreateMovingDtoZodType): Promise<unknown>;
}
