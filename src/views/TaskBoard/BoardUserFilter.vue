<template>
  <YSelectList
    class="board-user-filter"
    is-use-anchor
    :data-testid="props.dataTestid"
    :is-opened="state.isOpened"
    @change="handleOpenChange"
  >
    <template #header>
      <span v-if="props.title" class="board-user-filter__title">
        {{ props.title }}
      </span>

      <span
        class="board-user-filter__selection"
        :class="{ 'board-user-filter__selection--empty': !firstSelectedUser }"
      >
        <BoardUserAvatar
          v-if="firstSelectedUser"
          :image="firstSelectedUser.image"
          :name="firstSelectedUser.value"
          :size="24"
        />
        <span class="board-user-filter__selection-name">
          {{ firstSelectedUser?.value || props.defaultOption }}
        </span>
      </span>

      <span v-if="selectedUsers.length > 1" class="board-user-filter__count">
        +{{ selectedUsers.length - 1 }}
      </span>

      <button
        v-if="selectedUsers.length"
        aria-label="Очистить выбранных пользователей"
        class="board-user-filter__clear"
        type="button"
        @click.stop="clearSelection"
      >
        <YIcon height="14" name="cross-large" width="14" />
      </button>

      <YIcon
        class="board-user-filter__chevron"
        :name="state.isOpened ? 'chevron-up' : 'chevron-down'"
        :width="16"
      />
    </template>

    <template #options>
      <li class="board-user-filter__search" @click.stop>
        <YSearch
          v-model="state.search"
          placeholder="Поиск по ФИО или логину"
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
              v-if="user.hint && user.hint !== user.value"
              class="board-user-filter__option-hint"
            >
              {{ user.hint }}
            </span>
          </span>
          <span aria-hidden="true" class="board-user-filter__option-check">
            <YIcon
              v-if="isSelected(user.key)"
              color="#407BFF"
              height="18"
              name="check"
              width="18"
            />
          </span>
        </button>
      </li>

      <li v-if="!filteredUsers.length" class="board-user-filter__empty">
        Пользователи не найдены
      </li>
    </template>
  </YSelectList>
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
 * Возвращает выбранных пользователей в порядке исходного списка.
 */
const selectedUsers = computed(() =>
  props.options.filter(user => model.value.includes(user.key))
);

/**
 * Возвращает первого пользователя для компактного заголовка фильтра.
 */
const firstSelectedUser = computed(() => selectedUsers.value[0] || null);

/**
 * Нормализует ФИО, логин и поисковую строку для стабильного сравнения.
 * @param value Исходная строка пользователя или поискового запроса.
 */
const normalizeSearchValue = (value: string): string => {
  // Регистр и повторяющиеся пробелы не должны влиять на результаты поиска.
  return value.toLocaleLowerCase('ru-RU').replace(/\s+/g, ' ').trim();
};

/**
 * Фильтрует пользователей одновременно по ФИО и логину без учета регистра.
 */
const filteredUsers = computed(() => {
  // Нормализуем запрос один раз для всех строк списка.
  const search = normalizeSearchValue(state.search);

  // Пустой запрос должен показывать полный список.
  if (!search) {
    return props.options;
  }

  // value содержит ФИО, hint — логин; оба поля входят в поисковый индекс.
  return props.options.filter(user => {
    const searchIndex = normalizeSearchValue(`${user.value} ${user.hint}`);
    return searchIndex.includes(search);
  });
});

/**
 * Проверяет, выбран ли пользователь с указанным идентификатором.
 */
const isSelected = (userId: string): boolean => {
  // Модель хранит строковые идентификаторы пользователей.
  return model.value.includes(userId);
};

/**
 * Добавляет пользователя в выбор или удаляет его без закрытия списка.
 */
const toggleUser = (userId: string): void => {
  // Повторный клик снимает выбор только с указанного пользователя.
  model.value = isSelected(userId)
    ? model.value.filter(id => id !== userId)
    : [...model.value, userId];
};

/**
 * Полностью очищает выбранных пользователей.
 */
const clearSelection = (): void => {
  // Создаем новый массив, чтобы Vue гарантированно обновил потребителей модели.
  model.value = [];
};

/**
 * Синхронизирует локальное состояние с YSelectList.
 */
const handleOpenChange = (isOpened: boolean): void => {
  // Компонент YSelectList закрывает меню по клику за его пределами.
  state.isOpened = isOpened;
};

watch(
  () => state.isOpened,
  isOpened => {
    // Новый сеанс выбора всегда начинается с полного списка.
    if (!isOpened) {
      state.search = '';
    }
  }
);
</script>

<style scoped>
.board-user-filter {
  width: var(--board-user-filter-width, 100%);
  min-width: 0;
}

.board-user-filter :deep(.select-list-yui-kit__current) {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 40px;
  padding: 6px 10px;
  gap: 8px;
  border: 1px solid var(--border-color, #e7e7e7);
  border-radius: 10px;
  background: var(--white, #fff);
  cursor: pointer;
}

.board-user-filter :deep(.select-list-yui-kit__current:hover),
.board-user-filter :deep(.select-list-yui-kit__current.active-yui-kit) {
  border-color: var(--border-primary-color, #9cbeff);
  background: var(--primary-hover-light-color, #f2f7ff);
}

.board-user-filter :deep(.select-list-yui-kit__list) {
  z-index: 300;
  width: min(334px, calc(100dvw - 20px));
  max-height: var(--options-max-height, 280px);
  margin: 6px 0 0;
  padding: 8px;
  overflow-y: auto;
  border: 1px solid var(--border-color, #e7e7e7);
  border-radius: 10px;
  background: var(--white, #fff);
  box-shadow: 0 8px 24px rgba(38, 42, 56, 0.12);
  list-style: none;
}

.board-user-filter__title {
  flex: 0 0 auto;
  margin-right: 2px;
  color: var(--text-neutral-color, #757d8a);
  font-size: 14px;
  font-weight: 700;
}

.board-user-filter__selection {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  align-items: center;
  gap: 8px;
  color: var(--text-color, #181818);
}

.board-user-filter__selection--empty {
  padding: 2px 6px 3px;
  border-radius: 5px;
  background: var(--background-light-color, #f8f9fd);
  color: var(--text-neutral-color, #757d8a);
  font-size: 12px;
  font-weight: 700;
}

.board-user-filter__selection-name {
  overflow: hidden;
  max-width: var(--board-user-filter-name-width, 150px);
  font-size: 12px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.board-user-filter__count {
  flex: 0 0 auto;
  color: var(--link-color, #407bff);
  font-size: 12px;
  font-weight: 700;
}

.board-user-filter__clear {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text-neutral-color, #757d8a);
  cursor: pointer;
}

.board-user-filter__clear:hover,
.board-user-filter__clear:focus-visible {
  outline: none;
  background: var(--background-primary-color, #d6e4ff);
  color: var(--link-color, #407bff);
}

.board-user-filter__chevron {
  flex: 0 0 auto;
  margin-left: auto;
  color: var(--text-neutral-color, #757d8a);
}

.board-user-filter__search {
  padding: 0 0 8px;
}

.board-user-filter__search :deep(.search-yui-kit) {
  width: 100%;
}

.board-user-filter__search :deep(fieldset.input-yui-kit) {
  height: 38px;
}

.board-user-filter__option {
  margin: 0;
  padding: 0;
}

.board-user-filter__option + .board-user-filter__option {
  margin-top: 2px;
}

.board-user-filter__option-button {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 46px;
  padding: 8px 10px;
  gap: 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--text-color, #181818);
  text-align: left;
  cursor: pointer;
}

.board-user-filter__option-button:hover,
.board-user-filter__option-button:focus-visible {
  background: var(--primary-hover-light-color, #f2f7ff);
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
  font-size: 13px;
  font-weight: 600;
  line-height: 18px;
}

.board-user-filter__option-hint {
  margin-top: 1px;
  color: var(--text-neutral-color, #757d8a);
  font-size: 11px;
  line-height: 16px;
}

.board-user-filter__option-check {
  display: inline-flex;
  flex: 0 0 20px;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
}

.board-user-filter__empty {
  padding: 18px 8px;
  color: var(--text-neutral-color, #757d8a);
  font-size: 13px;
  text-align: center;
}
</style>
