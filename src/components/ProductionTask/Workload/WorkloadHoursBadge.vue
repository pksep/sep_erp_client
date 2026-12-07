<template>
  <span
    class="workload-hours-badge"
    title="Загрузка по дате начала / продолжительность рабочего дня, чч:мм"
    :class="{
      'workload-hours-badge_overdue': hasReadinessDelay
    }"
  >
    {{ formatWorkloadHours(totalMinutes) }}/{{
      formatWorkloadHours(workdayMinutes)
    }}
  </span>
</template>

<script setup lang="ts">
import { IWorkloadHoursBadgeProps } from '@/components/ProductionTask/Workload/interface';
import { computed } from 'vue';
import { getDurationFromMinutes } from '@/utils/time';

defineOptions({
  name: 'WorkloadHoursBadge'
});

const props = withDefaults(defineProps<IWorkloadHoursBadgeProps>(), {
  minutes: 0,
  workdayMinutes: 8 * 60
});

const totalMinutes = computed<number>(() => Math.round(props.minutes));

/** Показывает загрузку и норму дня в одном формате для всех ресурсов. */
const formatWorkloadHours = (minutes: number): string => {
  // Исходные минуты и цвет просрочки не зависят от форматирования текста.
  return getDurationFromMinutes(minutes);
};
</script>

<style scoped>
.workload-hours-badge {
  display: inline-block;
  padding: 5px;
  border-radius: 5px;
  background-color: var(--surface-main-modal);
  color: var(--status-success);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.workload-hours-badge_overdue {
  color: var(--status-errorDark);
}
</style>
