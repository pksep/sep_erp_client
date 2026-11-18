<template>
  <YBaseFilter
    class="projects-task-date-sort"
    default-option=""
    title=""
    is-use-anchor
    :data-testid="`${dataTestid}Menu`"
    :is-opened="isOpen"
    :model-value="direction"
    :options="options"
    @change="selectOrder"
    @click.stop.prevent
    @keydown.stop="handleMenuKeydown"
    @unmount-open="emit('openChange', $event)"
  >
    <template #body="{ closeOpenList }">
      <button
        ref="trigger"
        class="projects-task-date-sort__trigger"
        type="button"
        :aria-expanded="isOpen"
        :aria-label="title"
        :data-testid="dataTestid"
        :data-tour-id="dataTestid"
        @click.prevent="closeOpenList"
      >
        {{ label }}
        <YIcon
          class="projects-task-date-sort__icon"
          :class="{ 'projects-task-date-sort__icon_active': direction }"
          :height="16"
          :name="direction || 'reset'"
          :width="16"
        />
      </button>
    </template>
  </YBaseFilter>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { OptionsObject } from '@pksep/yui';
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
const direction = computed((): 'asc' | 'desc' | '' => {
  if (props.activeSort.field !== props.field) return '';

  return props.activeSort.descending ? 'desc' : 'asc';
});
const options = computed((): OptionsObject[] => [
  { key: 'asc', value: 'От ранних к поздним', used: direction.value === 'asc' },
  {
    key: 'desc',
    value: 'От поздних к ранним',
    used: direction.value === 'desc'
  }
]);

/** Возвращает фокус на кнопку после выбора или Escape. */
function closeMenu(): void {
  emit('openChange', false);
  trigger.value?.focus({ preventScroll: true });
}

/** Оставляет стандартные пункты доступными при навигации клавишей Tab. */
watch(
  () => props.isOpen,
  open => {
    if (!open) return;

    const menu = trigger.value?.closest('.projects-task-date-sort');
    menu
      ?.querySelectorAll<HTMLElement>('.filter__options-option')
      .forEach(option => {
        option.tabIndex = 0;
        option.setAttribute('role', 'button');
      });
  },
  { flush: 'post' }
);

/** Сохраняет выбор клавишами и закрытие через Escape. */
function handleMenuKeydown(event: KeyboardEvent): void {
  if (!props.isOpen) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeMenu();
  } else if (
    (event.key === 'Enter' || event.key === ' ') &&
    event.target instanceof HTMLElement &&
    event.target.classList.contains('filter__options-option')
  ) {
    event.preventDefault();
    event.target.click();
  }
}

/** Обновляет порядок только при выборе нового поля или направления. */
function selectOrder(value: string | string[]): void {
  if (value !== 'asc' && value !== 'desc') return;

  closeMenu();
  if (direction.value === value) return;

  emit('change', { field: props.field, descending: value === 'desc' });
}
</script>

<style scoped>
.projects-task-date-sort {
  display: flex;
  flex: 0 0 auto;
  width: auto;
}

/* Список использует ширину текста и остаётся в окне у правого края. */
.projects-task-date-sort :deep(.filter__options) {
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

.projects-task-date-sort__icon {
  flex-shrink: 0;
  color: var(--text-light-color);
}

.projects-task-date-sort__icon_active {
  color: var(--text-brand);
}
</style>
