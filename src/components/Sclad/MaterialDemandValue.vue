<template>
  <span>
    <template v-for="(label, index) in labels" :key="index">
      <template v-if="index"> / </template>
      <span class="material-demand-value__quantity">{{ label }}</span>
    </template>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useEdizmStore } from '@/stores/edizm';
import { getMaterialDemandLabels } from '@/utils/material-demand';
import { $tt } from '@/utils/translate';
import { IMaterialDemandValueProps } from './interfaces/interfaces';

const props = withDefaults(defineProps<IMaterialDemandValueProps>(), {
  units: () => []
});
const measurements = useEdizmStore();

/** Перечитывает подписи при смене материала, количества или справочника ЕИ. */
const labels = computed((): string[] => {
  // Потребность на штуку и итог используют одни коэффициенты и названия ЕИ.
  return getMaterialDemandLabels(
    props.value,
    props.units,
    measurements.allEdizm,
    shortName => $tt('unitDefignation', shortName),
    props.pieces
  );
});
</script>

<style scoped>
.material-demand-value__quantity {
  white-space: nowrap;
}
</style>
