<template>
  <li class="menu-section" :class="{ 'menu-section--collapsed': collapsed }">
    <button
      v-if="!collapsed"
      class="menu-section__toggle"
      type="button"
      :aria-controls="contentId"
      :aria-expanded="isOpen"
      @click="toggle"
    >
      <span>{{ title }}</span>
      <YIcon
        aria-hidden="true"
        class="menu-section__caret"
        color="#B8B8B8"
        name="chevron-down"
        :class="{ 'menu-section__caret--closed': !isOpen }"
        :height="16"
        :width="16"
      />
    </button>
    <span v-else aria-hidden="true" class="menu-section__marker" />

    <ul
      v-show="isOpen || collapsed"
      :id="contentId"
      class="menu-section__items"
    >
      <slot />
    </ul>
  </li>
</template>

<script setup lang="ts">
import { ref, useId, watch } from 'vue';
import type { IMenuSectionProps } from '@/components/interface/menu-section.interface';

const props = defineProps<IMenuSectionProps>();

const contentId = useId();
const isOpen = ref(true);

/** Строит отдельный ключ для секции и авторизованного пользователя. */
const getStorageKey = (): string => {
  // Ключ секции не зависит от языка заголовка и порядка ссылок.
  return `erp-main-menu-section:${props.userId}:${props.sectionKey}`;
};

/** Восстанавливает сохранённое состояние после входа или смены аккаунта. */
const restore = (): void => {
  // При отсутствии пользователя или записи секция открыта по умолчанию.
  isOpen.value = true;
  if (props.userId === null || typeof window === 'undefined') return;

  try {
    // Только явно закрытая секция восстанавливается закрытой.
    isOpen.value = window.localStorage.getItem(getStorageKey()) !== 'closed';
  } catch {
    // Недоступное хранилище не мешает пользоваться меню.
  }
};

watch(() => [props.userId, props.sectionKey], restore, {
  immediate: true,
  flush: 'sync'
});

/** Переключает видимость ссылок внутри секции меню. */
const toggle = (): void => {
  // Состояние секции сохраняется при сжатии всего бокового меню.
  isOpen.value = !isOpen.value;

  if (props.userId === null || typeof window === 'undefined') return;

  try {
    // Каждый выбор сохраняется только для текущего пользователя и секции.
    window.localStorage.setItem(
      getStorageKey(),
      isOpen.value ? 'open' : 'closed'
    );
  } catch {
    // При запрете localStorage переключение продолжает работать в этой сессии.
  }
};
</script>

<style scoped>
.menu-section,
.menu-section__items {
  display: grid;
  gap: 6px;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.menu-section__items {
  padding-inline-start: 8px;
}

.menu-section__toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 4px 12px;
  border: 0;
  background: transparent;
  color: var(--text-disabled);
  font: inherit;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
  transition: color 0.3s ease;
}

.menu-section__toggle:is(:hover, :focus-visible) {
  color: var(--text-secondary);
}

.menu-section__toggle:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: 2px;
}

.menu-section__caret {
  flex-shrink: 0;
  /* В viewBox 24×24 толщина 1.5 даёт линию 1 px при размере 16×16. */
  stroke-width: 1.5;
  transition: transform 0.3s ease;
}

.menu-section__caret--closed {
  transform: rotate(-90deg);
}

.menu-section__marker {
  width: 6px;
  height: 6px;
  margin-block: 7px;
  border-radius: 50%;
  background-color: var(--text-disabled);
}

.menu-section--collapsed,
.menu-section--collapsed .menu-section__items {
  justify-items: center;
}

.menu-section--collapsed .menu-section__items {
  padding-inline-start: 0;
}
</style>
