<template>
  <span>{{ displayNumber }}</span>
</template>

<script setup lang="ts">
import { useProductionTaskDisplayNumberStore } from '@/stores/production-task-display-number';
import { computed, watch } from 'vue';

const props = defineProps({
  productionTaskId: {
    type: Number,
    required: true
  }
});
const productionTaskDisplayNumberStore = useProductionTaskDisplayNumberStore();

const displayNumber = computed(
  (): string =>
    productionTaskDisplayNumberStore.displayNumberById[
      props.productionTaskId
    ] || '—'
);

watch(
  () => props.productionTaskId,
  productionTaskId =>
    productionTaskDisplayNumberStore.ensureDisplayNumber(productionTaskId),
  { immediate: true }
);
</script>
