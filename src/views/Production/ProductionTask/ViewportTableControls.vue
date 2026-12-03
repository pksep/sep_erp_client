<template>
  <Teleport to="body">
    <button
      aria-label="Вверх"
      class="viewport-table-controls__up no-print"
      data-testid="ProductionTask-ScrollToTop"
      title="Вверх"
      type="button"
      :aria-hidden="!isScrolled"
      :class="{ 'viewport-table-controls__up_visible': isScrolled }"
      :tabindex="isScrolled ? 0 : -1"
      @click="scrollToTop"
    >
      <YIcon
        aria-hidden="true"
        color="#77A6FF"
        fill="none"
        stroke-width="1.333333"
        :height="30"
        :name="IconNameEnum.arrowUp"
        :width="30"
      />
    </button>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, toRef } from 'vue';
import { Icon as YIcon, IconNameEnum } from '@pksep/yui';
import { useViewportTableResult } from './extensions/use-viewport-table-result';
import type { IViewportTableControlsProps } from './interface/viewport-table-controls';

const props = defineProps<IViewportTableControlsProps>();
const isScrolled = ref(false);
useViewportTableResult(toRef(props, 'container'));

/** Показывает кнопку только после вертикальной прокрутки страницы от её начала. */
const updateVisibility = (): void => {
  // Меняем только состояние видимости, не пересчитывая положение закреплённой кнопки.
  isScrolled.value = window.scrollY > 0;
};

onMounted((): void => {
  // Учитываем восстановленную браузером позицию при открытии страницы.
  updateVisibility();
  window.addEventListener('scroll', updateVisibility, { passive: true });
});

onBeforeUnmount((): void => {
  // Обработчик принадлежит только текущей странице производственных заданий.
  window.removeEventListener('scroll', updateVisibility);
});

/** Возвращает страницу и вложенную прокрутку таблицы наверх без горизонтального сдвига. */
const scrollToTop = (): void => {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'instant'
    : 'smooth';
  let element = props.container?.querySelector<HTMLElement>(
    '.executive-table .scroll-wrapper__slot'
  );

  // Сбрасываем и внутреннюю прокрутку, если высота таблицы ограничена обёрткой.
  while (element && element !== document.scrollingElement) {
    if (element.scrollTop > 0) element.scrollTo({ top: 0, behavior });

    element = element.parentElement;
  }

  window.scrollTo({ top: 0, behavior });
};
</script>

<style scoped>
.viewport-table-controls__up {
  position: fixed;
  right: 35px;
  bottom: 90px;
  z-index: 6;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 50px;
  height: 50px;
  padding: 0;
  border: 0.5px solid var(--border-table);
  border-radius: 50%;
  background: var(--surface-overlay);
  /* box-shadow: 0 0 22px 0 #00000012; */
  cursor: pointer;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity 180ms ease,
    visibility 0s linear 180ms;
}

.viewport-table-controls__up_visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition-delay: 0s;
}

.viewport-table-controls__up:focus-visible {
  outline: 2px solid #77a6ff;
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .viewport-table-controls__up {
    transition: none;
  }
}

@media print {
  .viewport-table-controls__up {
    display: none;
  }
}
</style>
