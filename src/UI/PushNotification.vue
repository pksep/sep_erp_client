<template>
  <div ref="notificationsRoot" class="push-notifications">
    <template
      v-for="msg of messages"
      :key="
        msg.id === 'production-recalculation'
          ? `${msg.id}:${msg.message}`
          : msg.id
      "
    >
      <LoadingNotification
        v-if="msg.loading || msg.reload"
        class="push-notification"
        :loading="Boolean(msg.loading)"
        :message="
          msg.message ||
          (msg.reload
            ? 'Обновите страницу, чтобы увидеть актуальную информацию'
            : '')
        "
        :title="msg.title"
      >
        <template #icon>
          <YIcon
            aria-hidden="true"
            class="push-notification__info"
            :height="24"
            :name="msg.icon || 'info'"
            :width="24"
          />
        </template>
        <template v-if="msg.reload || msg.onDismiss" #actions>
          <div class="push-notification__actions">
            <YButton
              v-if="msg.reload"
              class="push-notification__reload"
              size="little"
              @click="reloadPage"
            >
              Обновить
            </YButton>
            <button
              aria-label="Закрыть уведомление"
              class="push-notification__close"
              type="button"
              @click="destroy(msg)"
            >
              <YIcon
                aria-hidden="true"
                name="cross-large"
                :height="16"
                :width="16"
              />
            </button>
          </div>
        </template>
      </LoadingNotification>
      <YPushNotification
        v-else
        class="push-notification"
        :class="{
          'push-notification_persistent': msg.persistent,
          'push-notification_brief':
            Boolean(msg.message) &&
            (!msg.title ||
              defaultTitles.includes(msg.title) ||
              msg.title === msg.message)
        }"
        :description="msg.message"
        :push-key="msg.id"
        :timeout="msg.persistent ? 0 : notificationsStore.getTimeout"
        :title="msg.title"
        :type="getMessageType(msg.type)"
        @close="!msg.persistent && destroy(msg)"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { useNotificationsStore } from '@/stores/notifications';
import type { AddUserActionNotifiedDto } from '@/stores/dto/notifications/notifications.dto';
import { clearPersistedShowMessage } from '@/utils/helpers/show-message';
import { computed, onBeforeUnmount, onMounted, onUpdated, ref } from 'vue';
import type { IPushNotificationProps } from './interfaces/interfaces';
import LoadingNotification from './LoadingNotification.vue';

const notificationsStore = useNotificationsStore();

const props = withDefaults(defineProps<IPushNotificationProps>(), {});

const defaultTitles = ['Уведомление', 'Успешно', 'Предупреждение', 'Ошибка'];
const notificationsRoot = ref<HTMLDivElement | null>(null);
let resizeObserver: ResizeObserver | undefined;

// YUI сохраняет текст при создании: смена статуса расчётов требует нового экземпляра.
// При одинаковом тексте и для обычных сообщений ключи остаются стабильными.
const messages = computed(() => notificationsStore.getUserActionNotified);

/** Закрывает уведомление с ручным закрытием и очищает его сохранённую копию. */
const destroy = (message: AddUserActionNotifiedDto): void => {
  message.onDismiss?.();
  notificationsStore.removeUserActionNotified(message.id);
  clearPersistedShowMessage(message.id);
};

/** Загружает текущую страницу заново вместе с актуальными расчётными данными. */
const reloadPage = (): void => {
  // Полная перезагрузка обновляет все открытые данные и начинает новый опрос.
  window.location.reload();
};

/** Размещает плашки с учётом переносов текста и фактической высоты каждой. */
const updatePositions = (): void => {
  let top = props.isNotApp ? 73 : 20;

  // Popover находится в верхнем слое; отступы считаем по исходному порядку DOM.
  notificationsRoot.value
    ?.querySelectorAll<HTMLElement>('.push-notification-yui-kit')
    .forEach(notification => {
      notification.style.marginTop = `${top}px`;
      top += notification.getBoundingClientRect().height + 25;
    });
};

/** Следит за размерами актуальных уведомлений после добавления или удаления. */
const observeNotifications = (): void => {
  // Старые элементы больше не должны участвовать в перерасчёте стека.
  resizeObserver?.disconnect();
  notificationsRoot.value
    ?.querySelectorAll<HTMLElement>('.push-notification-yui-kit')
    .forEach(notification => resizeObserver?.observe(notification));
  updatePositions();
};

onMounted((): void => {
  // Изменение ширины окна или шрифта также может перенести текст на новую строку.
  resizeObserver = new ResizeObserver(updatePositions);
  observeNotifications();
});

onUpdated(observeNotifications);
onBeforeUnmount((): void => resizeObserver?.disconnect());

/** Преобразует тип showMessage в тип компонента дизайн-системы. */
const getMessageType = (type: string): string => {
  switch (type) {
    case 'w':
      return 'warning';
    case 'e':
      return 'error';
    case 's':
      return 'success';
    default:
      return 'info';
  }
};
</script>

<style scoped>
.push-notifications {
  display: contents;
}

/* Единая геометрия для обычных сообщений, загрузки и предложения обновить данные. */
.push-notification-yui-kit.push-notification {
  --notification-accent: var(--action-primary-bg, #77a6ff);
  --text-brand: var(--notification-accent);
  box-sizing: border-box;
  position: fixed;
  inset: 0 15px auto auto;
  width: max-content;
  min-width: min(320px, calc(100vw - 30px));
  max-width: min(605px, calc(100vw - 30px));
  min-height: 50px;
  margin: 20px 0 0;
  padding: 0;
  border: 2px solid var(--notification-accent);
  border-radius: 5px;
  background: var(--surface-overlay);
  color: var(--text-primary);
  box-shadow: 0 4px 8px #00000014;
  font-family: var(--font-family);
  font-size: 14px;
}

.push-notification-yui-kit_success.push-notification {
  --notification-accent: var(--status-success);
}

.push-notification-yui-kit_warning.push-notification {
  --notification-accent: var(--status-warning);
}

.push-notification-yui-kit_error.push-notification {
  --notification-accent: var(--status-error);
}

.push-notification-yui-kit.push-notification :deep(.notification-yui-kit),
.push-notification-yui-kit.push-notification
  :deep(.loading-notification__content) {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 46px;
  padding: 10px 10px 10px 14px;
  box-shadow: none;
}

.push-notification-yui-kit.push-notification
  :deep(.notification-yui-kit__block) {
  flex: 1;
  grid-template-columns: 24px minmax(0, 1fr);
  row-gap: 5px;
  column-gap: 8px;
  min-width: 0;
  margin: 0;
}

.push-notification-yui-kit.push-notification
  :deep(.notification-yui-kit__block-icon) {
  width: 24px;
  height: 24px;
  color: var(--notification-accent);
}

/* Контурная галочка сохраняет штатную иконку успеха и соответствует образцу. */
.push-notification-yui-kit_success :deep(.notification-yui-kit__block-icon) {
  padding: 2px;
  box-sizing: border-box;
  /* Обводка круга выходит за viewBox на половину толщины линии. */
  overflow: visible;
}

.push-notification-yui-kit_success
  :deep(.notification-yui-kit__block-icon path:first-child) {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
}

.push-notification-yui-kit_success
  :deep(.notification-yui-kit__block-icon path:last-child) {
  stroke: currentColor;
}

.push-notification-yui-kit.push-notification
  :deep(.notification-yui-kit__block .notification-yui-kit__block-title),
.push-notification-yui-kit.push-notification
  :deep(.notification-yui-kit__block .notification-yui-kit__block-text) {
  min-width: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 19px;
  overflow-wrap: anywhere;
}

.push-notification_brief :deep(.notification-yui-kit__block) {
  grid-template-areas: 'a c';
}

.push-notification_brief :deep(.notification-yui-kit__block-title) {
  display: none;
}

.push-notification-yui-kit.push-notification
  :deep(.notification-yui-kit__exit) {
  flex-shrink: 0;
  align-self: center;
  justify-content: center;
  width: 20px;
  height: 24px;
  min-height: 0;
  padding: 2px;
}

.push-notification-yui-kit.push-notification
  :deep(.notification-yui-kit__exit .icon-yui-kit) {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
}

.push-notification-yui-kit.push-notification
  :deep(.loading-notification__text) {
  flex: 1;
  row-gap: 5px;
  line-height: 19px;
}

.push-notification-yui-kit.push-notification
  :deep(.loading-notification__loader) {
  /* Библиотечные отступы не должны увеличивать высоту компактной плашки. */
  padding: 0;
}

.push-notification__info {
  flex-shrink: 0;
  color: var(--notification-accent);
}

.push-notification__actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
}

.push-notification__reload {
  white-space: nowrap;
}

.push-notification__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
}

.push-notification__close:hover {
  background: var(--action-secondary-hover-bg);
}

.push-notification__reload:focus-visible,
.push-notification__close:focus-visible {
  outline: 2px solid var(--text-link);
  outline-offset: 2px;
}
</style>
