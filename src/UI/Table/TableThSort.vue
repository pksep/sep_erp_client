<template>
  <YTableTh
    class="table-th-sort"
    :aria-disabled="interactiveHeader && disabled ? true : undefined"
    :class="{ 'table-th-sort--interactive': interactiveHeader && !disabled }"
    :data-testid
    :tabindex="interactiveHeader && !disabled ? 0 : undefined"
    @click="handleHeaderClick"
    @keydown="handleHeaderKeydown"
  >
    <div class="table-th-sort__container">
      <div class="table-th-sort__content">
        <slot></slot>
      </div>

      <template v-if="sortDesc === false">
        <YTooltip
          class="table-th-sort__tooltip"
          hint="Сортировка по возрастанию"
          position="top-center"
        >
          <YIcon
            class="table-th-sort__icon"
            height="16"
            name="asc"
            width="16"
            :class="classIcon"
            @click="handleIconClick"
          />
        </YTooltip>
      </template>

      <template v-else-if="sortDesc === true">
        <YTooltip
          class="table-th-sort__tooltip"
          hint="Сортировка по убыванию"
          position="top-center"
        >
          <YIcon
            class="table-th-sort__icon"
            height="16"
            name="desc"
            width="16"
            :class="classIcon"
            @click="handleIconClick"
          />
        </YTooltip>
      </template>

      <template v-else-if="sortDesc === undefined">
        <YTooltip
          class="table-th-sort__tooltip"
          hint="Сортировка по умолчанию"
          position="top-center"
        >
          <YIcon
            class="table-th-sort__icon"
            height="16"
            name="reset"
            width="16"
            :class="classIcon"
            @click="handleIconClick"
          />
        </YTooltip>
      </template>
    </div>
  </YTableTh>
</template>

<script setup lang="ts">
import { ITableThSortEmits, ITableThSortProps } from '@/UI/Table/interface';
import { computed } from 'vue';

defineOptions({
  name: 'TableThSort'
});

const props = withDefaults(defineProps<ITableThSortProps>(), {
  disabled: false
});

const emits = defineEmits<ITableThSortEmits>();

const classIcon = computed(() => [
  {
    'table-th-sort__icon_disabled': props.disabled
  }
]);

const sortDesc = defineModel<boolean | undefined>({
  default: undefined
});

/** Переключает направление в той же последовательности для значка и заголовка. */
const handleClickSort = (): void => {
  if (props.disabled) return;

  if (sortDesc.value === undefined) {
    sortDesc.value = true;
  } else if (sortDesc.value === true) {
    sortDesc.value = false;
  } else if (sortDesc.value === false) {
    sortDesc.value = undefined;
  }

  emits('unmount-change', sortDesc.value);
};

/** При активном заголовке значок не должен переключать сортировку второй раз. */
function handleIconClick(event: MouseEvent): void {
  if (props.interactiveHeader) event.stopPropagation();
  handleClickSort();
}

/** Сохраняет исходное управление в таблицах, где нажимается только значок. */
function handleHeaderClick(): void {
  if (props.interactiveHeader) handleClickSort();
}

/** Заголовок с сортировкой можно переключить с клавиатуры. */
function handleHeaderKeydown(event: KeyboardEvent): void {
  if (
    !props.interactiveHeader ||
    props.disabled ||
    event.target !== event.currentTarget
  )
    return;
  if (event.key !== 'Enter' && event.key !== ' ') return;

  event.preventDefault();
  handleClickSort();
}
</script>

<style scoped>
table th.table-th-sort {
  position: relative;
  padding-top: 7px;
  --th-vertical-padding: 18px;
}

.table-th-sort--interactive {
  cursor: pointer;
}
.table-th-sort__container {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.table-th-sort__content {
  width: 100%;
  text-align: center;
  flex-grow: 1;
  overflow: hidden;
  hyphens: auto;
}

.table-th-sort .table-th-sort__tooltip {
  position: absolute;
  align-self: flex-end;

  display: flex;
  align-items: center;

  bottom: 1px;
  right: 1px;
}

.table-th-sort__icon {
  color: var(--text-brand);
  transition: color 0.2s ease;

  cursor: pointer;
}

.table-th-sort__icon_disabled {
  color: var(--text-light-color);
}
</style>
