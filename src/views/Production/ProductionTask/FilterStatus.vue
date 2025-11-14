<template>
  <YFilterTag
    :options="state.options"
    title="Статус: "
    :multiply="false"
    @change="handleChange"
    disallow-null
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

const emits = defineEmits<{
  (e: 'change', value: StatusProductionTaskEnum): void;
}>();

const handleChange = (newValue: StatusProductionTaskEnum[]) => {
  emits('change', newValue[0]);
};
</script>

<style scoped>
:deep(.filter-yui-kit__select-wrapper) {
  z-index: 5 !important;
}
</style>
