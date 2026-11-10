import useSettingsApi from '@/api/settings';
import type { IInactionSettings } from '../interface/composables';
import { showMessage } from '@/utils';
import { ModelInaction } from '@pksep/zod-shared';
import { computed, ref } from 'vue';

/** Редактирует время бездействия через существующий API настроек. */
const useInaction = (): IInactionSettings => {
  const settingsApi = useSettingsApi();

  const inaction = ref<number>(0);
  const oldInaction = ref<number>(inaction.value);
  const isChangeValue = computed(() => inaction.value !== oldInaction.value);
  const isCanChange = computed(
    () => isChangeValue.value && inaction.value !== 0
  );

  /** Загружает время бездействия и исходное значение формы. */
  const fetchInaction = async (): Promise<ModelInaction | null> => {
    // Не перезаписываем форму при отсутствии серверной настройки.
    const res = await settingsApi.fetchInactionHors();
    if (res !== null) {
      inaction.value = res.inaction;
      oldInaction.value = inaction.value;
    }

    return res;
  };

  /** Сохраняет положительное время бездействия. */
  const changeInaction = async (): Promise<void> => {
    // Прежняя валидация выполняется до вызова API.
    if (inaction.value <= 0) {
      showMessage('', 'Бездействие не может быть меньше или равна 0', 'w');
      return;
    }

    const res = await settingsApi.fetchChangeInaction(inaction.value);

    if (!res) {
      showMessage('', 'Ошибка установки времени бездействия', 'e');
    } else {
      oldInaction.value = inaction.value;
      showMessage('', 'Время бездействия обновлено', 's');
    }
  };

  return { inaction, fetchInaction, changeInaction, isCanChange };
};

export default useInaction;
