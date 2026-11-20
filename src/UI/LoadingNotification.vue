<template>
  <div
    ref="notification"
    aria-atomic="true"
    class="push-notification-yui-kit loading-notification"
    popover="manual"
    role="status"
  >
    <div class="loading-notification__content">
      <slot name="icon" />
      <div class="loading-notification__text">
        <span v-if="props.title">{{ props.title }}</span>
        <span>{{ props.message }}</span>
      </div>
      <YLoader
        v-if="props.loading"
        aria-hidden="true"
        class="loading-notification__loader"
        title=""
      />
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { ILoadingNotificationProps } from './interfaces/loading-notification';

const props = withDefaults(defineProps<ILoadingNotificationProps>(), {
  loading: true
});
const notification = ref<HTMLDivElement | null>(null);

/** Открывает сообщение в верхнем слое, сохраняя взаимодействие со страницей. */
onMounted((): void => {
  // Ручной popover не создаёт модальный фон и не переводит доску в inert.
  notification.value?.showPopover();
});
</script>

<style scoped>
.loading-notification {
  --text-brand: var(--text-link);
  position: fixed;
  inset: 0 15px auto auto;
  width: max-content;
  max-width: calc(100vw - 30px);
  margin: 0;
  padding: 0;
  border: 2px solid var(--text-link);
  border-radius: 6px;
  background: var(--surface-overlay);
  color: var(--text-primary);
  box-shadow: 0 4px 12px #0000001a;
}

.loading-notification__content {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
}

.loading-notification__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-size: 14px;
  line-height: 20px;
  overflow-wrap: anywhere;
}

.loading-notification__loader {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  padding: 0;
}

.loading-notification__loader :deep(.loader__area) {
  /* Масштабируем библиотечную область 65 × 65 вместе с анимацией точек. */
  position: absolute;
  top: 0;
  left: 0;
  transform: scale(calc(36 / 65));
  transform-origin: top left;
}

@media (prefers-reduced-motion: reduce) {
  .loading-notification__loader :deep(.loader__circle) {
    animation: none;
  }
}
</style>
