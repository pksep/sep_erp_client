<template>
  <YBaseFilter
    v-model="model"
    class="filter-type-operation"
    default-option="Все"
    title="Тип операции:"
    is-posible-to-clear
    is-search
    is-show-mini-options
    is-use-anchor
    :data-testid="dataTestid"
    :disabled="disabled || isLoading"
    :options="state.options"
    @change="handleChange"
    @unmount-open="handleOpen"
  />
</template>

<script setup lang="ts">
import useTypeOperationFilter from '@/UI/Filters/extension/use-type-operation-filter';
import {
  IFilterTypeOperationEmit,
  IFilterTypeOperationProps
} from '@/UI/Filters/interface';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { showMessage } from '@/utils/helpers/show-message';
import { onMounted, ref } from 'vue';

withDefaults(defineProps<IFilterTypeOperationProps>(), {
  dataTestid: 'FilterTypeOperation'
});

defineOptions({
  name: 'FilterTypeOperation'
});

const emit = defineEmits<IFilterTypeOperationEmit>();

const model = defineModel<string>({ default: '' });
const { state, setOptions } = useTypeOperationFilter();
const isLoading = ref(false);

/** Загружает общий справочник, включая типы операций без текущей загрузки. */
const loadOptions = async (): Promise<void> => {
  // Не допускаем повторного запроса, пока справочник загружается.
  if (isLoading.value) return;

  isLoading.value = true;

  try {
    const operations = await setOptions();
    // Владелец фильтра использует тот же справочник для оформления строк.
    emit('loaded', operations);
  } catch (error) {
    // При следующем открытии пустой справочник можно загрузить повторно.
    if (!isAbortError(error)) {
      showMessage('', 'Не удалось загрузить типы операций', 'e');
    }
  } finally {
    isLoading.value = false;
  }
};

/** Повторяет загрузку справочника при открытии после неудачной попытки. */
const handleOpen = (isOpen: boolean): void => {
  // Готовые опции сохраняются при изменении фильтров таблицы.
  if (isOpen && state.options.length === 0) void loadOptions();
};

/** Передаёт выбранный идентификатор либо пустую строку при очистке. */
const handleChange = (): void => {
  // YBaseFilter обновляет модель до отправки события change.
  emit('change', model.value);
};

onMounted(loadOptions);
</script>
