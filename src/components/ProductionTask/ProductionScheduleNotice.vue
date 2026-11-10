<template>
  <div
    v-if="warning"
    class="production-schedule-notice"
    data-tour-id="ProductionScheduleNotice-Warning"
    role="status"
    @click.stop
  >
    <strong
      >Опоздание операции: {{ formatMinutes(warning.latenessMinutes) }}</strong
    >
    <span>{{ warning.message }}</span>
    <span v-if="warning.candidateResource">
      Можно передать {{ warning.suggestedQuantity }} шт. ресурсу «{{
        warning.candidateName
      }}». Ожидаемое сокращение опоздания:
      {{ formatMinutes(warning.savedMinutes) }}.
    </span>
    <Button
      v-if="warning.candidateResource && canSplit"
      :type="ButtonTypeEnum.secondary"
      @click.stop="emit('split')"
    >
      Разделить операцию
    </Button>
  </div>
</template>

<script setup lang="ts">
import { Button, ButtonTypeEnum } from '@pksep/yui';
import type {
  IProductionScheduleNoticeEmit,
  IProductionScheduleNoticeProps
} from './interface/production-schedule-warning';

defineProps<IProductionScheduleNoticeProps>();
const emit = defineEmits<IProductionScheduleNoticeEmit>();

/** Показывает величину отклонения в единых с планом минутах. */
const formatMinutes = (minutes: number): string => {
  return `${Math.floor(minutes / 60)} ч ${minutes % 60} мин`;
};
</script>

<style scoped>
.production-schedule-notice {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  margin-top: 8px;
  padding: 8px;
  border: 1px solid currentColor;
  border-radius: 4px;
  font-size: 12px;
  cursor: default;
}
</style>
