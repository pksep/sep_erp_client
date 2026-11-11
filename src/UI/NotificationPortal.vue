<template>
  <Teleport :to="target || 'body'">
    <PushNotification v-bind="props" defer-popover />
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, shallowRef } from 'vue';
import PushNotification from './PushNotification.vue';
import type { IPushNotificationProps } from './interfaces/interfaces';

const props = defineProps<IPushNotificationProps>();
const target = shallowRef<HTMLDialogElement | null>(null);
let observer: MutationObserver | undefined;
let mounted = false;
const shownNotifications = new WeakSet<HTMLElement>();

/** Уведомление должно быть внутри активного dialog, иначе браузер считает его inert. */
const updateTarget = async (): Promise<void> => {
  const dialogs = document.querySelectorAll<HTMLDialogElement>('dialog:modal');
  const active = dialogs.item(dialogs.length - 1);
  const moved = target.value !== active;

  // При закрытии dialog сначала переносим уведомления обратно в живой документ.
  if (moved) target.value = active;

  await nextTick();

  // Наблюдатель мог дождаться уже размонтированного layout.
  if (!mounted) return;

  (target.value || document.body)
    .querySelectorAll<HTMLElement>('.push-notification-yui-kit')
    .forEach(notification => {
      // YUI не показывает popover в mounted: при смене dialog элемент ещё отсоединён.
      if (!notification.isConnected) return;

      // Уже скрытое обычное сообщение не открываем заново при изменениях страницы.
      if (!moved && shownNotifications.has(notification)) return;

      if (!notification.matches(':popover-open')) notification.showPopover();
      shownNotifications.add(notification);
    });
};

onMounted((): void => {
  mounted = true;
  void updateTarget();
  observer = new MutationObserver(() => void updateTarget());
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['open']
  });
});
onBeforeUnmount((): void => {
  // Отменяем также продолжение уже начавшегося updateTarget после nextTick.
  mounted = false;
  observer?.disconnect();
});
</script>

<style>
/* Native popover выходит в верхний слой браузера, поэтому правило намеренно не scoped. */
.push-notification-yui-kit .notification-yui-kit__block-title,
.push-notification-yui-kit .notification-yui-kit__block-text {
  cursor: text;
  user-select: text;
  -webkit-user-select: text;
}
</style>
