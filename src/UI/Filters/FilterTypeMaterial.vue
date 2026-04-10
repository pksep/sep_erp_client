<template>
  <YBaseFilter
    v-model="model"
    class="filter-user"
    default-option="Не выбрано"
    title="Тип:"
    is-posible-to-clear
    is-search
    is-show-mini-options
    is-use-anchor
    :data-testid="dataTestid"
    :options
    @change="handleChange"
    @unmount-open="unmountOpen"
    @unmount-pagination="unmountPagination"
    @unmount-search-enter="unmountSearch"
  />
</template>

<script setup lang="ts">
import useMaterials from '@/api/materials';
import {
  IFilterTypeMaterialEmit,
  IFilterTypeMaterialProps
} from '@/UI/Filters/interface';
import { showMessage } from '@/utils';
import { OptionsObject } from '@/utils/types/types';
import { isClientError } from '@pksep/reqi';
import { ModelTypeMaterial } from '@pksep/zod-shared';
import { computed, onMounted, onUnmounted, reactive, watch } from 'vue';

const { fetchAllTypeMaterialPagination } = useMaterials();

const props = withDefaults(defineProps<IFilterTypeMaterialProps>(), {
  dataTestid: 'FilterUser'
});

const emit = defineEmits<IFilterTypeMaterialEmit>();

const state = reactive<{
  typeMaterials: ModelTypeMaterial[];
  notRemovedTypeMaterials: ModelTypeMaterial[];
  page: number;
  searchString: string;
  materialsCount: number;
}>({
  typeMaterials: [],
  notRemovedTypeMaterials: [],
  page: 0,
  searchString: '',
  materialsCount: 0
});

const options = computed<OptionsObject[]>(() =>
  state.typeMaterials
    .map(typeMaterial => ({
      key: String(typeMaterial.id),
      value: typeMaterial.name,
      used: modelValue.value.includes(String(typeMaterial.id))
    }))
    .concat(
      state.notRemovedTypeMaterials
        .filter(
          notRemoveTypeMaterial =>
            !state.typeMaterials.some(
              item => item.id === notRemoveTypeMaterial.id
            )
        )
        .map(notRemoveTypeMaterial => ({
          key: String(notRemoveTypeMaterial.id),
          value: notRemoveTypeMaterial.name,
          used: modelValue.value.includes(String(notRemoveTypeMaterial.id))
        }))
    )
);

const modelValue = computed<string[]>(() => {
  let result = [];

  if (Array.isArray(model.value)) {
    result = model.value;
  } else {
    if (model.value !== undefined) result = [model.value];
  }

  return result;
});

const model = defineModel<string[] | string>();

const unmountPagination = async (): Promise<void> => {
  try {
    if (state.materialsCount === state.typeMaterials.length) return;
    state.page++;
    await fetchTypeMaterials();
  } catch {
    state.page--;
  }
};

const unmountSearch = (value: string): void => {
  state.searchString = value;
  clearPagination();
  fetchTypeMaterials();
};

const unmountOpen = (isOpen: boolean): void => {
  if (!isOpen) reset();

  if (state.typeMaterials.length === 0) fetchTypeMaterials();
};

const handleChange = (value: string | string[]): void => {
  const result = Array.isArray(value)
    ? value
    : value === ''
      ? []
      : value.split(',');
  emit('unmount-change', result);
};

const fetchTypeMaterials = async (): Promise<void> => {
  try {
    const result = await fetchAllTypeMaterialPagination({
      instans: props.instance,
      page: state.page,
      searchString: state.searchString
    });

    state.materialsCount = result.count;
    state.typeMaterials = state.typeMaterials.concat(result.rows);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');

      return;
    }

    throw error;
  }
};

const reset = (): void => {
  clearPagination();
  state.searchString = '';
};

const clearPagination = (): void => {
  state.page = 0;
  state.typeMaterials = [];
};

const setNotRemovedItems = (): void => {
  state.typeMaterials.forEach(typeMaterial => {
    if (modelValue.value.includes(String(typeMaterial.id))) {
      const exists = state.notRemovedTypeMaterials.some(
        item => item.id === typeMaterial.id
      );

      if (!exists) state.notRemovedTypeMaterials.push(typeMaterial);
    }
  });
};

watch(model, () => {
  setNotRemovedItems();
});

onMounted(async () => {
  await fetchTypeMaterials();

  setNotRemovedItems();
});

onUnmounted(() => {
  reset();
});
</script>

<style scoped></style>
