<template>
  <div class="delivery-planned-date-link">
    <span class="delivery-planned-date-link__text">
      {{ getLocalDate(props.date, '-') }}
    </span>

    <YCalendar
      class="delivery-planned-date-link__calendar"
      :data-testid="props.dataTestid"
      :set-date="props.date"
      @change="handleChange"
    />
  </div>
</template>

<script setup lang="ts">
import { getLocalDate } from '@/utils/date/date-to-locale';
import { isDate } from 'lodash';

defineOptions({
  name: 'DeliveryPlannedDateLink'
});

const props = withDefaults(
  defineProps<{
    date: Date | null;
    dataTestid?: string;
  }>(),
  {
    dataTestid: 'DeliveryPlannedDateLink'
  }
);

const emit = defineEmits<{
  (e: 'change', value: Date): void;
}>();

const handleChange = (
  value: Date | { start: Date | null; end: Date | null } | null
): void => {
  if (!isDate(value)) return;

  emit('change', value);
};
</script>

<style scoped>
.delivery-planned-date-link {
  position: relative;
  display: flex;
  justify-content: center;
  width: fit-content;
  margin: 0 auto;
}

.delivery-planned-date-link__text {
  color: var(--link-color);
  text-decoration: underline;
  cursor: pointer;
}

.delivery-planned-date-link__calendar {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
}

.delivery-planned-date-link__calendar :deep(.date-picker-yui-kit__header-btn) {
  width: 100%;
  height: 100%;
  min-height: auto;
  padding: 0;
  border: none;
  background: transparent;
  border-radius: 0;
}

.delivery-planned-date-link__calendar
  :deep(.date-picker-yui-kit__header-btn > .icon-yui-kit:first-child) {
  display: none;
}

.delivery-planned-date-link__calendar :deep(.date-picker-close-yui-kit) {
  display: none;
}

.delivery-planned-date-link__calendar :deep(.button-yui-kit) {
  min-height: auto;
  padding: 0;
}
</style>
