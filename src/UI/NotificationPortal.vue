<template>
  <Teleport :to="target || 'body'">
    <PushNotification v-bind="props" :in-modal="Boolean(target)" />
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, shallowRef } from 'vue';
import PushNotification from './PushNotification.vue';
import type { IPushNotificationProps } from './interfaces/interfaces';

const props = defineProps<IPushNotificationProps>();
const target = shallowRef<HTMLDialogElement | null>(null);
let observer: MutationObserver | undefined;

/** Уведомление должно быть внутри активного dialog, иначе браузер считает его inert. */
const updateTarget = async (): Promise<void> => {
  const dialogs = document.querySelectorAll<HTMLDialogElement>('dialog:modal');
  const active = dialogs.item(dialogs.length - 1);
  if (target.value === active) return;

  target.value = active;
  await nextTick();
  // В dialog восстанавливаем top layer; на странице возвращаем обычный CSS-слой.
  (active || document.body)
    .querySelectorAll<HTMLElement>('.push-notification-yui-kit')
    .forEach(notification => {
      const isOpen = notification.matches(':popover-open');

      if (active && !isOpen) notification.showPopover();
      if (!active && isOpen) notification.hidePopover();
    });
};

onMounted(() => {
  void updateTarget();
  observer = new MutationObserver(() => void updateTarget());
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['open']
  });
});
onBeforeUnmount(() => observer?.disconnect());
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
