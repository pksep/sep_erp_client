<template>
  <YFilterTag
    class="select-status"
    data-testid="TaskTable-Td-StatusSelect"
    :options="state.options"
    :selected-values="[modelValue]"
    title=""
    :multiply="false"
    @change="handleChange"
    disallow-null
    :icon-name="null"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { StatusProductionTaskEnum } from '@sep-erp-server/zod-shared';

const state = reactive({
  options: [
    {
      value: StatusProductionTaskEnum.active,
      label: StatusProductionTaskEnum.active,
      type: 'green'
    },
    {
      value: StatusProductionTaskEnum.inactive,
      label: StatusProductionTaskEnum.inactive,
      type: 'red'
    },
    {
      value: StatusProductionTaskEnum.archive,
      label: StatusProductionTaskEnum.archive,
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
