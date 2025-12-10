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
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { StatusProductionTaskEnum } from '@pksep/zod-shared';

const state = reactive({
  options: [
    {
      value: StatusProductionTaskEnum.active,
      label: 'Действущий',
      type: 'green'
    },
    {
      value: StatusProductionTaskEnum.inactive,
      label: 'Не действующий',
      type: 'red'
    },
    {
      value: StatusProductionTaskEnum.archive,
      label: 'В архиве',
      type: 'pink'
    }
  ]
});

const modelValue = defineModel();

const emits = defineEmits<{
  (e: 'change', value: string): void;
}>();

const handleChange = (newValue: string[]) => {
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
