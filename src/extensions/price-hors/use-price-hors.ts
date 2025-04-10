import { useNormHoursStore } from '@/stores/norm-hours';
import { showMessage } from '@/utils';
import { ModelNormHours } from '@sep-erp-server/zod-shared';
import { computed, onMounted, ref } from 'vue';

const usePriceHors = () => {
  const normHoursStore = useNormHoursStore();

  const horsElement = ref<ModelNormHours | null>(null);
  const oldHorsElement = ref<ModelNormHours | null>(null);

  const isOldValue = computed(
    () => horsElement.value?.value === oldHorsElement.value?.value
  );

  const updateHors = async (): Promise<void> => {
    const res = await normHoursStore.fetchUpdateNormHours(horsElement.value);

    if (res) {
      showMessage('', 'Норма-часа изменена', 's');
      oldHorsElement.value = res;
    } else {
      showMessage('', 'Ошибка изменения норма-часа', 'e');
    }
  };

  onMounted(async () => {
    await normHoursStore.fetchGetNormHourse();
    horsElement.value = normHoursStore.getNormHours;
    oldHorsElement.value = normHoursStore.getNormHours;
  });

  return { horsElement, oldHorsElement, isOldValue, updateHors };
};

export default usePriceHors;
