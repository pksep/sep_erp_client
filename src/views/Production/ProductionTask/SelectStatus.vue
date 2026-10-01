<template>
  <YFilterTag
    class="select-status"
    data-testid="TaskTable-Td-StatusSelect"
    title=""
    disallow-null
    :icon-name="null"
    :multiply="false"
    :options="state.options"
    :selected-values="[modelValue]"
    @change="handleChange"
    data-tour-id="SelectStatus-Filter-Filtr1-1"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';

const state = reactive({
  options: [
    {
      value: false,
      label: 'Действущий',
      type: 'green'
    },
    {
      value: true,
      label: 'В архиве',
      type: 'pink'
    }
  ]
});

const modelValue = defineModel<boolean>({ required: true });

const emits = defineEmits<{
  (e: 'change', value: boolean): void;
}>();

/**
 * Передаёт выбранный статус владельцу таблицы без оптимистичной мутации модели.
 * @param newValue Значение, выбранное в фильтре статуса.
 */
const handleChange = (newValue: boolean[]): void => {
  emits('change', newValue[0]);
};
</script>

<style scoped>
:deep(.filter-yui-kit__wrapper) {
  padding: 6px 10px !important;
  height: 32px !important;
  width: max-content !important;
}

:deep(.filter-yui-kit__select-wrapper) {
  z-index: 1 !important;
  width: max-content !important;
}
</style>
