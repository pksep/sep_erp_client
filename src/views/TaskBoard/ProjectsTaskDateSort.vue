<template>
  <YSelectList
    class="projects-task-date-sort"
    is-use-anchor
    :data-testid="`${dataTestid}Menu`"
    :is-opened="isOpen"
    @change="emit('openChange', $event)"
    @click.stop
    @keydown.esc="handleEscape"
    @keydown.stop
  >
    <template #body="{ closeOpenList }">
      <button
        ref="trigger"
        class="projects-task-date-sort__trigger"
        type="button"
        :aria-controls="optionsId"
        :aria-expanded="isOpen"
        :aria-label="title"
        :class="{ 'projects-task-date-sort__trigger--selected': isActive }"
        :data-testid="dataTestid"
        :data-tour-id="dataTestid"
        @click.prevent="closeOpenList"
      >
        {{ label }}
        <YIcon
          :height="16"
          :name="isActive && activeSort.descending ? 'desc' : 'asc'"
          :width="16"
        />
      </button>
    </template>

    <template #options>
      <li :id="optionsId" class="projects-task-date-sort__options">
        <YButton
          v-for="option in options"
          :key="option.label"
          class="projects-task-date-sort__option"
          size="small"
          type="popover"
          :aria-pressed="
            isActive && activeSort.descending === option.descending
          "
          @click.stop.prevent="selectOrder(option.descending)"
        >
          <span aria-hidden="true" class="projects-task-date-sort__mark">
            <YIcon
              v-if="isActive && activeSort.descending === option.descending"
              name="checked"
              :height="14"
              :width="14"
            />
          </span>
          {{ option.label }}
        </YButton>
      </li>
    </template>
  </YSelectList>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import type {
  IPersonalTaskDateSortProps,
  IPersonalTaskSort
} from './interface/personal-task';

const props = defineProps<IPersonalTaskDateSortProps>();
const emit = defineEmits<{
  change: [sort: IPersonalTaskSort];
  openChange: [open: boolean];
}>();
const trigger = ref<HTMLButtonElement | null>(null);
const optionsId = `personal-date-sort-${useId()}`;
const options = [
  { label: 'От ранних к поздним', descending: false },
  { label: 'От поздних к ранним', descending: true }
];
const isActive = computed(
  (): boolean => props.activeSort.field === props.field
);

/** Возвращает фокус на кнопку после выбора или Escape. */
function closeMenu(): void {
  emit('openChange', false);
  trigger.value?.focus({ preventScroll: true });
}

/** Закрывает открытый список с клавиатуры. */
function handleEscape(event: KeyboardEvent): void {
  if (!props.isOpen) return;

  event.preventDefault();
  closeMenu();
}

/** Обновляет порядок только при выборе нового поля или направления. */
function selectOrder(descending: boolean): void {
  closeMenu();
  if (isActive.value && props.activeSort.descending === descending) return;

  emit('change', { field: props.field, descending });
}
</script>

<style scoped>
.projects-task-date-sort {
  display: flex;
  flex: 0 0 auto;
  width: auto;
}

/* Список использует ширину текста и остаётся в окне у правого края. */
.projects-task-date-sort :deep(.select-list-yui-kit__list) {
  --sort-menu-max-width: min(16rem, calc(100vw - 24px));

  box-sizing: border-box;
  right: clamp(
    12px,
    anchor(right),
    calc(100vw - var(--sort-menu-max-width) - 12px)
  );
  left: auto;
  width: max-content;
  max-width: var(--sort-menu-max-width);
  max-height: calc(100vh - 24px);
  position-try-fallbacks: flip-block;
  border-color: var(--border-table);
}

.projects-task-date-sort__trigger {
  display: flex;
  min-height: 24px;
  align-items: center;
  gap: 4px;
  padding: 0 6px;
  border: 0.5px solid var(--border-table);
  border-radius: 5px;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font: inherit;
  font-size: 12px;
  white-space: nowrap;
}

.projects-task-date-sort__trigger:hover {
  background: var(--action-secondary-hover-bg);
}

.projects-task-date-sort__trigger--selected {
  color: var(--text-primary);
  background: var(--surface-input-secondary);
}

.projects-task-date-sort__options {
  display: grid;
  gap: 5px;
  padding: 5px;
}

.projects-task-date-sort__option {
  justify-content: flex-start;
  gap: 6px;
  width: 100%;
  white-space: normal;
}

.projects-task-date-sort__option[aria-pressed='true'] {
  background: var(--action-secondary-pressed-bg);
}

.projects-task-date-sort__mark {
  display: inline-flex;
  flex: 0 0 14px;
  color: var(--text-link);
}
</style>
