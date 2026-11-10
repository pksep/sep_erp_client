import { ref } from 'vue';
import type { ModelDeficit } from '@pksep/zod-shared';
import useDeficitApi from '@/api/deficit';
import type { IDeficitSettings } from '../interface/deficit-settings';

/** Хранит загруженную настройку независимо от других экземпляров формы. */
export function useDeficitSettings(): IDeficitSettings {
  const api = useDeficitApi();
  const getDeficit = ref<ModelDeficit>();

  /** Загружает настройки и выбирает единственную используемую запись. */
  async function fetchDeficit(): Promise<ModelDeficit[]> {
    const result = await api.fetchDeficit();

    // При отсутствии ответа оставляем прежнее сохранённое значение.
    if (result) getDeficit.value = result[0];

    return result;
  }

  return { getDeficit, fetchDeficit };
}
