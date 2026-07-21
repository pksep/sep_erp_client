<template>
  <div class="board-user-filter">
    <YBaseFilter
      v-model="model"
      class="board-user-filter__base"
      is-posible-to-clear
      :data-testid="props.dataTestid"
      :default-option="props.defaultOption"
      :options="props.options"
      :title="props.title"
      @unmount-open="handleOpenChange"
    />

    <ul
      v-if="state.isOpened"
      class="board-user-filter__options"
      :data-testid="`${props.dataTestid}-AvatarOptions`"
      @click.stop
    >
      <li class="board-user-filter__search">
        <YSearch
          v-model="state.search"
          placeholder="Поиск по ФИО, логину или табельному номеру"
          :data-testid="`${props.dataTestid}-Search`"
          :show-history="false"
        />
      </li>

      <li
        v-for="user in filteredUsers"
        :key="user.key"
        class="board-user-filter__option"
      >
        <button
          class="board-user-filter__option-button"
          type="button"
          :aria-pressed="isSelected(user.key)"
          @click.stop="toggleUser(user.key)"
        >
          <BoardUserAvatar :image="user.image" :name="user.value" :size="28" />
          <span class="board-user-filter__option-text">
            <span class="board-user-filter__option-name">{{ user.value }}</span>
            <span
              v-if="user.serviceNumber"
              class="board-user-filter__option-hint"
            >
              {{ user.serviceNumber }}
            </span>
          </span>
          <span aria-hidden="true" class="board-user-filter__option-check">
            <svg
              v-if="isSelected(user.key)"
              height="18"
              viewBox="0 0 18 18"
              width="18"
            >
              <path d="M3.75 9.25 7.25 12.75 14.25 5.75" />
            </svg>
          </span>
        </button>
      </li>

      <li v-if="!filteredUsers.length" class="board-user-filter__empty">
        Пользователи не найдены
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import BoardUserAvatar from './BoardUserAvatar.vue';
import type { IBoardUserFilterProps } from './interface/user-filter';

defineOptions({ name: 'BoardUserFilter' });

const props = withDefaults(defineProps<IBoardUserFilterProps>(), {
  dataTestid: 'BoardUserFilter',
  defaultOption: 'Не выбран',
  options: () => [],
  title: ''
});

const model = defineModel<string[]>({ required: true });

const state = reactive({
  isOpened: false,
  search: ''
});

/**
 * Нормализует ФИО, логин, табельный номер и поисковую строку для сравнения.
 * @param value Исходная строка пользователя или поискового запроса.
 */
const normalizeSearchValue = (value: string): string =>
  value.toLocaleLowerCase('ru-RU').replace(/\s+/g, ' ').trim();

/**
 * Фильтрует пользователей по ФИО, логину и табельному номеру без учета регистра.
 */
const filteredUsers = computed(() => {
  const search = normalizeSearchValue(state.search);

  if (!search) {
    return props.options;
  }

  return props.options.filter(user => {
    const searchIndex = normalizeSearchValue(
      `${user.fullName} ${user.value} ${user.serviceNumber}`
    );
    return searchIndex.includes(search);
  });
});

/**
 * Проверяет, выбран ли пользователь с указанным идентификатором.
 */
const isSelected = (userId: string): boolean => model.value.includes(userId);

/**
 * Добавляет пользователя в выбор или удаляет его без закрытия списка.
 */
const toggleUser = (userId: string): void => {
  model.value = isSelected(userId)
    ? model.value.filter(id => id !== userId)
    : [...model.value, userId];
};

/**
 * Синхронизирует панель с состоянием исходного YBaseFilter.
 */
const handleOpenChange = (isOpened: boolean): void => {
  state.isOpened = isOpened;
};

watch(
  () => state.isOpened,
  isOpened => {
    if (!isOpened) {
      state.search = '';
    }
  }
);
</script>

<style scoped>
.board-user-filter {
  position: relative;
  width: fit-content;
}

/* Заголовок, бейдж, счетчик и очистка остаются исходными из YBaseFilter. */
.board-user-filter__base :deep(.filter__options) {
  display: none !important;
}

.board-user-filter__options {
  position: absolute;
  z-index: 300;
  inset-block-start: calc(100% + 5px);
  inset-inline-start: var(--board-user-filter-options-left, 0);
  inset-inline-end: var(--board-user-filter-options-right, auto);
  display: flex;
  width: min(334px, calc(100dvw - 20px));
  max-height: var(--options-max-height, 390px);
  margin: 0;
  padding: 10px;
  flex-direction: column;
  gap: 5px;
  overflow-y: auto;
  border: 0;
  border-radius: 5px;
  background: var(--white, #fff);
  box-shadow: 0 4px 9.8px 0 #0000000d;
  list-style: none;
}

.board-user-filter__search {
  flex: 0 0 auto;
}

.board-user-filter__search :deep(.search-yui-kit) {
  width: 100%;
}

.board-user-filter__option {
  margin: 0;
  padding: 0;
}

.board-user-filter__option-button {
  display: flex;
  width: 100%;
  min-width: 0;
  min-height: 38px;
  padding: 5px 10px;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-color, #181818);
  font: inherit;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.board-user-filter__option-button:hover,
.board-user-filter__option-button:focus-visible {
  background: var(--primary-pressed-light-color, #eef4ff);
}

.board-user-filter__option-button:focus-visible {
  outline: 2px solid var(--border-primary-color, #9cbeff);
  outline-offset: -2px;
}

.board-user-filter__option-text {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.board-user-filter__option-name,
.board-user-filter__option-hint {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.board-user-filter__option-name {
  line-height: 18px;
}

.board-user-filter__option-hint {
  color: var(--text-grey, #757d8a);
  font-size: 12px;
  line-height: 16px;
}

.board-user-filter__option-check {
  display: inline-flex;
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  align-items: center;
  justify-content: center;
}

.board-user-filter__option-check svg {
  color: var(--text-blue, #407bff);
}

.board-user-filter__option-check path {
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
}

.board-user-filter__empty {
  padding: 12px 10px;
  color: var(--text-grey, #757d8a);
  font-size: 14px;
  text-align: center;
}
</style>
