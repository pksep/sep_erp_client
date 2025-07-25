<template>
  <YFilterTag
    :options="state.options"
    title="Статус: "
    :multiply="false"
    @change="handleChange"
    :selected-values="[StatusProductionTaskEnum.active]"
    disallow-null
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

const emits = defineEmits<{
  (e: 'change', value: string): void;
}>();

const handleChange = (newValue: string[]) => {
  emits('change', newValue[0]);
};
</script>

<style scoped>
:deep(.filter-yui-kit__select-wrapper) {
  z-index: 5 !important;
}
</style>
