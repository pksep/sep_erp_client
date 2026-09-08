<template>
  <svg
    aria-label="Прогресс скачивания"
    aria-valuemax="100"
    aria-valuemin="0"
    class="download-progress"
    fill="none"
    height="24"
    role="progressbar"
    viewBox="0 0 24 24"
    width="24"
    :aria-valuenow="percent ?? undefined"
    :aria-valuetext="percent === null ? 'Подготовка файла' : `${percent}%`"
  >
    <circle class="download-progress__track" cx="12" cy="12" r="10" />
    <circle
      v-if="percent !== null && percent > 0"
      class="download-progress__value"
      cx="12"
      cy="12"
      pathLength="100"
      r="10"
      stroke-dasharray="100"
      transform="rotate(-90 12 12)"
      :stroke-dashoffset="100 - percent"
    />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { DownloadProgressProps } from './interface/interfaces';

const props = defineProps<DownloadProgressProps>();
// Не имитируем движение: дуга меняется только при поступлении фактического процента.
const percent = computed(() =>
  typeof props.percent === 'number' && Number.isFinite(props.percent)
    ? Math.max(0, Math.min(100, props.percent))
    : null
);
</script>

<style scoped>
.download-progress {
  display: block;
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
}
.download-progress__track,
.download-progress__value {
  stroke-width: 2;
}
.download-progress__track {
  stroke: var(--border-table, #e7e7e7);
}
.download-progress__value {
  stroke: var(--text-link, #407bff);
  stroke-linecap: round;
}
</style>
