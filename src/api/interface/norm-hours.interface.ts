import type { ModelNormHours } from '@pksep/zod-shared';

/** Методы существующих маршрутов настройки стоимости нормо-часа. */
export interface INormHoursApi {
  fetchUpdateNormHours(data: ModelNormHours): Promise<boolean>;
  fetchGetNormHours(): Promise<ModelNormHours>;
}
