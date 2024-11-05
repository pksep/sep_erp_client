<template>
  <template v-if="state.messages.length">
    <template v-for="(msg, inx) of state.messages" :key="inx">
      <YPushNotification
        :type="getMessageType(msg.type)"
        :pushKey="inx"
        :style="style(inx)"
        :title="msg.title"
        :timeout="0"
        :description="msg.message"
        @close="destroy(msg.id, inx)"
      />
    </template>
  </template>
</template>

<script setup lang="ts">
import { useNotificationsStore } from '@/stores/notifications';
import { computed, reactive, watch, CSSProperties } from 'vue';

const notificationsStore = useNotificationsStore();

const state = reactive({
  messages: [],
  userActionNotified: computed(() => notificationsStore.getUserActionNotified)
});

const destroy = (id: string): void => {
  notificationsStore.removeUserActionNotified(id);
};

const style = (inx: number): CSSProperties => {
  return {
    marginTop:  68 + (inx + 1) * 20 + inx * 75 + 'px'
  };
};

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

watch(
  () => state.userActionNotified.length,
  () => (state.messages = state.userActionNotified),
  { immediate: true }
);
</script>

<style scoped></style>
