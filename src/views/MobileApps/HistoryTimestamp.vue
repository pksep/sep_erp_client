<template>
  <time v-if="date" :datetime="date.toISOString()">
    <span>{{ dateFormat.format(date) }}</span>
    <span>{{ timeFormat.format(date) }}</span>
  </time>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ value?: string | Date }>();
const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short' });
const timeFormat = new Intl.DateTimeFormat('ru-RU', { timeStyle: 'short' });

/** Пропускает старые записи, в которых отсутствует дата. */
const date = computed<Date | null>(() => {
  if (!props.value) return null;

  const timestamp = new Date(props.value);

  return Number.isNaN(timestamp.getTime()) ? null : timestamp;
});
</script>

<style scoped>
time {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
</style>
