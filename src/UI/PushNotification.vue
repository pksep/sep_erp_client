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
      <YPushNotification
        :class="{
          'push-notification_document': !props.inModal,
          'push-notification_persistent': msg.persistent,
          'push-notification_recalculation':
            msg.id === 'production-recalculation'
        }"
        :description="msg.message"
        :push-key="msg.id"
        :show-popover="props.inModal ?? false"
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

const notificationsStore = useNotificationsStore();

const props = withDefaults(defineProps<IPushNotificationProps>(), {});

// YUI сохраняет текст при создании: смена статуса расчётов требует нового экземпляра.
// При одинаковом тексте и для обычных сообщений ключи остаются стабильными.
const messages = computed(() => notificationsStore.getUserActionNotified);

/** Закрывает обычное уведомление и очищает его сохранённую копию. */
const destroy = (id: string): void => {
  clearPersistedShowMessage(id);
  notificationsStore.removeUserActionNotified(id);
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
/* На странице уведомления ниже шапки (z-index: 10), включая её выпадающее меню. */
.push-notification-yui-kit.push-notification_document {
  display: block;
  position: fixed;
  inset: 0;
  width: fit-content;
  height: fit-content;
  z-index: 9;
}

/* Синий акцент остаётся у иконки и линии; текст использует основной цвет темы. */
.push-notification-yui-kit.push-notification_recalculation {
  --text-brand: var(--text-link, #2563eb);
  color: var(--text-primary, #181818);
}

/* Статус расчётов и просьба обновить данные остаются до перезагрузки или выхода. */
.push-notification_persistent :deep(.notification-yui-kit__exit) {
  display: none;
}
</style>
