<template>
  <div
    :aria-label="field.label"
    :data-tour-id="`CrmAttribute-${field.name}`"
    :inert="disabled || undefined"
  >
    <div
      v-if="field.type === 'date'"
      class="task-modal__due-date"
      @click="handleCalendarOpen"
    >
      <YCalendar :set-date="dateValue" @change="changeDate" />
    </div>
    <BoardUserFilter
      v-else-if="field.type === 'owner'"
      class="task-modal__compact-filter"
      fixed-options
      :is-posible-to-clear="!field.required"
      :model-value="selectedValues"
      :options="userOptions"
      @update:model-value="changeSelection"
    />
    <TaskTagsSelect
      v-else
      single
      :data-testid="`CrmAttribute-${field.name}`"
      :disabled="disabled"
      :disallow-null="field.required"
      :external-picker="field.type === 'reference'"
      :model-value="selectedValues"
      :options="tagOptions"
      @pick="emit('pick')"
      @update:model-value="changeSelection"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CrmDraftValue } from '@pksep/crm-contracts';
import type { CrmAttributeControlProps } from './interface/crm-host';
import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';
import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';
import type { TagOption } from '@/views/TaskBoard/TaskTagsSelect.vue';
import type { IBoardUserOption } from '@/stores/interface/task-board-projects';
import { handleTaskCalendarOpen as handleCalendarOpen } from '@/views/TaskBoard/utils/task-calendar-position';

const props = defineProps<CrmAttributeControlProps>();

const emit = defineEmits<{
  'update:modelValue': [value: CrmDraftValue];
  pick: [];
}>();

const selectedValues = computed((): string[] =>
  props.modelValue === '' || props.modelValue == null
    ? []
    : [String(props.modelValue)]
);

const userOptions = computed((): IBoardUserOption[] =>
  props.options.map(option => ({
    key: option.value,
    value: option.label,
    fullName: option.label,
    hint: option.label,
    serviceNumber: '',
    image: null
  }))
);

const tagOptions = computed((): TagOption[] =>
  props.options
    .filter(option => option.value !== '' && option.value !== '--нет--')
    .map(option => {
      const positive =
        option.value === 'Closed Won' || option.label.toLowerCase() === 'да';
      const negative =
        option.value === 'Closed Lost' || option.label.toLowerCase() === 'нет';

      return {
        ...option,
        color: positive
          ? 'var(--success-color, #0FBE3F)'
          : negative
            ? 'var(--error-color, #FF6868)'
            : 'var(--text-brand)',
        bg: positive
          ? 'var(--positive-color, #D8F2DA)'
          : negative
            ? 'var(--ban-color, #FFEFEE)'
            : '#E8EEFF'
      };
    })
);

const dateValue = computed((): Date | null => {
  const value = String(props.modelValue || '');
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const legacy = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  const parts = iso
    ? [iso[1], iso[2], iso[3]]
    : legacy
      ? [legacy[3], legacy[2], legacy[1]]
      : null;

  return parts
    ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
    : null;
});

/** Одиночный ответственный сохраняет последний выбранный пункт штатного фильтра. */
function changeSelection(values: string[]): void {
  if (props.disabled) return;

  const value =
    values.find(item => !selectedValues.value.includes(item)) ??
    values[0] ??
    '';
  if (!value && props.field.required) return;

  emit('update:modelValue', value);
}

/** Сохраняет календарный день без преобразования в другой часовой пояс. */
function changeDate(value: Date | null): void {
  if (props.disabled) return;

  emit(
    'update:modelValue',
    value
      ? `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
      : ''
  );
}
</script>
