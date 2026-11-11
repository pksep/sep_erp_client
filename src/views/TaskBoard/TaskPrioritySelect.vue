<template>
  <div ref="wrapperRef" class="priority-select">
    <!-- Trigger кнопка -->
    <button
      class="priority-select__trigger"
      data-tour-id="TaskPrioritySelect-Button-Deistvie1-1"
      :class="{ 'priority-select__trigger--active': state.isOpen }"
      :data-testid="`${props.dataTestid}-Trigger`"
      @click="toggle"
    >
      <template v-if="selectedOption">
        <YIcon
          class="priority-select__icon"
          :class="`priority-select__icon--${selectedOption.value}`"
          :height="16"
          :name="selectedOption.icon"
          :width="16"
        />
        <span
          class="priority-select__badge"
          :class="`priority-select__badge--${selectedOption.value}`"
        >
          {{ selectedOption.label }}
        </span>
        <span
          class="priority-select__clear"
          :data-testid="`${props.dataTestid}-Clear`"
          @click.stop="clear"
        >
          <YIcon color="#9E9E9E" name="cross-large" :height="16" :width="16" />
        </span>
      </template>
      <template v-else>
        <span class="priority-select__placeholder">{{
          props.placeholder
        }}</span>
      </template>
    </button>

    <!-- Dropdown -->
    <Teleport to="body" :disabled="!props.fixedDropdown">
      <div
        v-if="state.isOpen"
        class="priority-select__dropdown"
        :data-testid="`${props.dataTestid}-Dropdown`"
        :style="props.fixedDropdown ? fixedStyle : undefined"
      >
        <ul class="priority-select__list">
          <li
            v-for="opt in options"
            :key="opt.value"
            class="priority-select__item"
            :class="{
              'priority-select__item--active': modelValue === opt.value
            }"
            :data-testid="`${props.dataTestid}-Option-${opt.value}`"
            @click="select(opt.value)"
          >
            <YIcon
              class="priority-select__icon"
              :class="`priority-select__icon--${opt.value}`"
              :height="16"
              :name="opt.icon"
              :width="16"
            />
            <span
              class="priority-select__badge"
              :class="`priority-select__badge--${opt.value}`"
            >
              {{ opt.label }}
            </span>
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref, onMounted, onUnmounted, nextTick } from 'vue';
import { closeTaskFieldPopovers } from './utils/task-field-popovers';
import type {
  ITaskPrioritySelectProps,
  PriorityOption
} from './interface/task-priority-select';

const props = withDefaults(defineProps<ITaskPrioritySelectProps>(), {
  modelValue: '',
  fixedDropdown: false,
  placeholder: 'Не выбран',
  dataTestid: 'PrioritySelect'
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const wrapperRef = ref<HTMLElement | null>(null);
const state = reactive({ isOpen: false });

const options: PriorityOption[] = [
  {
    value: 'low',
    label: 'Низкий',
    icon: 'priority-low'
  },
  {
    value: 'medium',
    label: 'Средний',
    icon: 'priority-medium'
  },
  {
    value: 'high',
    label: 'Высокий',
    icon: 'priority-high'
  },
  {
    value: 'urgent',
    label: 'Наивысший',
    icon: 'priority-urgent'
  }
];

const selectedOption = computed(() =>
  props.modelValue ? options.find(o => o.value === props.modelValue) : null
);

const toggle = () => {
  if (!state.isOpen) {
    closeTaskFieldPopovers();
  }
  state.isOpen = !state.isOpen;
  if (state.isOpen && props.fixedDropdown) {
    nextTick(() => updateFixedPos());
  }
};
const select = (value: string) => {
  emit('update:modelValue', value);
  state.isOpen = false;
};
const clear = () => {
  emit('update:modelValue', '');
};

const fixedPos = reactive({ top: '0px', left: '0px' });
const fixedStyle = computed(() => ({
  position: 'fixed' as const,
  top: fixedPos.top,
  left: fixedPos.left,
  right: 'auto',
  zIndex: 9999
}));
const updateFixedPos = () => {
  if (!wrapperRef.value) return;
  const rect = wrapperRef.value.getBoundingClientRect();
  fixedPos.top = `${rect.bottom + 5}px`;
  fixedPos.left = `${rect.left}px`;
};

const handleClickOutside = (e: MouseEvent) => {
  if (wrapperRef.value && !wrapperRef.value.contains(e.target as Node)) {
    state.isOpen = false;
  }
};

onMounted(() => document.addEventListener('click', handleClickOutside));
onUnmounted(() => document.removeEventListener('click', handleClickOutside));
</script>

<style scoped>
.priority-select {
  position: relative;
  margin-left: auto;
  width: fit-content;
}

.priority-select__trigger {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 7px 10px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  background: var(--surface-overlay, #fff);
  cursor: pointer;
  transition: all 0.2s ease;
}

.priority-select__trigger:hover,
.priority-select__trigger--active {
  background: var(--table-surface-hover, #f2f7ff);
  border-color: transparent;
}

.priority-select__placeholder {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
  background-color: var(--surface-input-secondary);
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
}

.priority-select__badge {
  font-size: 12px;
  font-weight: 700;
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
  white-space: nowrap;
}

/* Семантические пары сохраняют оттенок и читаемый текст в обеих темах. */
.priority-select__badge--low {
  color: var(--tag-green-text);
  background-color: var(--tag-green-bg);
}

.priority-select__badge--medium {
  color: var(--tag-orange-text);
  background-color: var(--tag-orange-bg);
}

.priority-select__badge--high {
  color: var(--tag-redLight-text);
  background-color: var(--tag-redLight-bg);
}

.priority-select__badge--urgent {
  color: var(--tag-red-text);
  background-color: var(--tag-red-bg);
}

/* Цвета штатных иконок ограничены этим селектором, общая библиотека не меняется. */
.priority-select__icon :deep(rect) {
  fill: var(--text-disabled);
}

.priority-select__icon--low :deep(rect:first-child) {
  fill: var(--status-success);
}

.priority-select__icon--medium :deep(rect:nth-child(-n + 2)) {
  fill: var(--status-warning);
}

.priority-select__icon--high :deep(rect) {
  fill: var(--status-error);
}

.priority-select__icon--urgent :deep(path:first-child) {
  fill: var(--status-errorDark);
}

.priority-select__icon--urgent :deep(path:last-child) {
  fill: var(--text-on-brand);
}

.priority-select__clear {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: none;
  background: transparent;
  color: var(--text-grey, #9e9e9e);
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  line-height: 1;
  border-radius: 3px;
  transition: background 0.15s;
}

.priority-select__clear:hover {
  background: rgba(0, 0, 0, 0.08);
}

/* Dropdown */
</style>

<!-- Unscoped для работы через Teleport -->
<style>
.priority-select__dropdown {
  position: absolute;
  top: calc(100% + 5px);
  right: 0;
  z-index: 9999;
  background: var(--surface-overlay, #fff);
  border-radius: 10px;
  box-shadow: 0 4px 9.8px 0 rgba(0, 0, 0, 0.08);
  padding: 8px;
  min-width: 160px;
  font-family: var(--font-family);
  border: 0.5px solid var(--border-table);
}

.priority-select__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.priority-select__item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 6px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: var(--surface-overlay);
}

.priority-select__item:hover {
  background: var(--action-secondary-hover-bg, #f5f5f5);
}

.priority-select__item--active {
  background: var(--action-secondary-pressed-bg, #eef4ff);
}

.priority-select__item .priority-select__badge {
  font-size: 12px;
  font-weight: 700;
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
  white-space: nowrap;
}
</style>
