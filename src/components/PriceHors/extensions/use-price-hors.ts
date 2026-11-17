import useNormHoursApi from '@/api/norm-hours';
import { showMessage } from '@/utils';
import type { ModelNormHours } from '@pksep/zod-shared';
import { computed, onMounted, ref, toRaw } from 'vue';
import type { IPriceHors } from '../interface/price-hors';

/** Хранит сохранённую модель и независимые значения формы нормо-часов. */
const usePriceHors = (): IPriceHors => {
  const api = useNormHoursApi();
  const normHours = ref<ModelNormHours | null>(null);
  const horsElement = ref<ModelNormHours | null>(null);
  const oldHorsElement = ref<ModelNormHours | null>(null);

  const isOldValue = computed(() => {
    if (!horsElement.value || !oldHorsElement.value) return true;

    return horsElement.value.value === oldHorsElement.value.value;
  });

  /** Сохраняет модель и обновляет исходное значение только при успехе. */
  const updateHors = async (): Promise<void> => {
    const result = await api.fetchUpdateNormHours(horsElement.value);

    // Сохраняем прежний сброс загруженной модели при отрицательном ответе.
    if (!result) normHours.value = null;

    if (result) {
      showMessage('', 'Норма-часа изменена', 's');
      oldHorsElement.value.value = horsElement.value.value;
    } else {
      showMessage('', 'Ошибка изменения норма-часа', 'e');
    }
  };

  /** Обновляет сохранённую модель, не перезаписывая редактируемую форму. */
  const getNormHourse = async (): Promise<void> => {
    // Повторная загрузка сохраняет прежнее поведение открытой формы.
    normHours.value = await api.fetchGetNormHours();
  };

  onMounted(async () => {
    await getNormHourse();

    // Копии предотвращают изменение исходной модели при вводе в форме.
    horsElement.value = structuredClone(toRaw(normHours.value));
    oldHorsElement.value = structuredClone(toRaw(normHours.value));
  });

  return {
    horsElement,
    oldHorsElement,
    isOldValue,
    updateHors,
    getNormHourse
  };
};

export default usePriceHors;
