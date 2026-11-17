import type { ComputedRef, Ref } from 'vue';
import type { ModelNormHours } from '@pksep/zod-shared';

/** Данные и действия одной формы нормо-часов. */
export interface IPriceHors {
  horsElement: Ref<ModelNormHours | null>;
  oldHorsElement: Ref<ModelNormHours | null>;
  isOldValue: ComputedRef<boolean>;
  updateHors(): Promise<void>;
  getNormHourse(): Promise<void>;
}
