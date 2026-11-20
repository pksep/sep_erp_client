<template>
  <template v-if="messages.length">
    <template
      v-for="(msg, inx) of messages"
      :key="
        msg.id === 'production-recalculation'
          ? `${msg.id}:${msg.message}`
          : msg.id
      "
    >
      <LoadingNotification
        v-if="msg.loading || msg.reload"
        :class="{
          'push-notification_compact': msg.icon === 'info' || msg.reload
        }"
        :loading="Boolean(msg.loading)"
        :message="
          msg.message ||
          (msg.reload
            ? 'Обновите страницу, чтобы увидеть актуальную информацию'
            : '')
        "
        :style="{ marginTop: style(inx).marginTop }"
        :title="msg.title"
      >
        <template v-if="msg.icon" #icon>
          <YIcon
            aria-hidden="true"
            class="push-notification__info"
            :height="24"
            :name="msg.icon"
            :width="24"
          />
        </template>
        <template v-if="msg.reload" #actions>
          <div class="push-notification__actions">
            <YButton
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
              @click="destroy(msg.id)"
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
        :class="{
          'push-notification_persistent': msg.persistent,
          'push-notification_recalculation':
            msg.id === 'production-recalculation'
        }"
        :description="msg.message"
        :push-key="msg.id"
        :style="style(inx)"
        :timeout="msg.persistent ? 0 : notificationsStore.getTimeout"
        :title="msg.title"
        :type="getMessageType(msg.type)"
        @close="!msg.persistent && destroy(msg.id)"
      />
    </template>
  </template>
</template>

<script setup lang="ts">
import { useNotificationsStore } from '@/stores/notifications';
import { clearPersistedShowMessage } from '@/utils/helpers/show-message';
import { computed, CSSProperties } from 'vue';
import type { IPushNotificationProps } from './interfaces/interfaces';
import LoadingNotification from './LoadingNotification.vue';

const notificationsStore = useNotificationsStore();

const props = withDefaults(defineProps<IPushNotificationProps>(), {});

// YUI сохраняет текст при создании: смена статуса расчётов требует нового экземпляра.
// При одинаковом тексте и для обычных сообщений ключи остаются стабильными.
const messages = computed(() => notificationsStore.getUserActionNotified);

/** Закрывает уведомление с ручным закрытием и очищает его сохранённую копию. */
const destroy = (id: string): void => {
  clearPersistedShowMessage(id);
  notificationsStore.removeUserActionNotified(id);
};

/** Загружает текущую страницу заново вместе с актуальными расчётными данными. */
const reloadPage = (): void => {
  // Полная перезагрузка обновляет все открытые данные и начинает новый опрос.
  window.location.reload();
};

/** Размещает сообщения в существующем стандартном стеке. */
const style = (inx: number): CSSProperties => {
  const headerHeight = props.isNotApp ? 68 : 15;
  const pushNotificationHeight = 75;
  const gap = 5;
  return {
    'max-width': '800px',
    marginTop:
      headerHeight + (inx + 1) * gap + inx * pushNotificationHeight + 'px'
  };
};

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
/* Оба состояния перерасчёта занимают одинаковое место при смене статуса. */
.push-notification_compact {
  box-sizing: border-box;
  width: 605px;
  height: 50px;
  min-height: 50px;
  border-color: var(--action-primary-bg);
  font-size: 14px;
}

.push-notification_compact :deep(.loading-notification__content) {
  box-sizing: border-box;
  height: 100%;
  min-height: 46px;
  padding: 4px 12px;
}

.push-notification_compact :deep(.loading-notification__text) {
  flex: 1;
  line-height: 19px;
}

.push-notification_compact :deep(.loading-notification__loader) {
  /* Библиотечные отступы загрузчика не должны увеличивать область плашки. */
  padding: 0;
}

.push-notification__info {
  flex-shrink: 0;
  color: #77a6ff;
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

@media (max-width: 640px) {
  /* При переносах сохраняем полный текст; на обычной ширине высота ровно 50 px. */
  .push-notification_compact {
    height: auto;
  }
}

/* Синий акцент остаётся у иконки и линии; текст использует основной цвет темы. */
.push-notification-yui-kit.push-notification_recalculation {
  --text-brand: var(--text-link, #2563eb);
  color: var(--text-primary, #181818);
}
</style>
