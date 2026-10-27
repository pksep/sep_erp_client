import type { Ref } from 'vue';
import type { ModelDeficit } from '@pksep/zod-shared';
import type { IDeficitApi } from '@/api/interface/deficit.interface';

/** Сохранённые настройки дефицита для одной формы. */
export interface IDeficitSettings {
  getDeficit: Ref<ModelDeficit | undefined>;
  fetchDeficit: IDeficitApi['fetchDeficit'];
}
