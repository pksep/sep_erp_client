<template>
  <template v-if="state.messages.length">
    <template v-for="(msg, inx) of state.messages" :key="inx">
      <YPushNotification
        :type="getMessageType(msg.type)"
        :pushKey="inx"
        :title="msg.title"
        :timeout="7"
        :description="msg.message"
        @close="destroy(msg.id)"
      />
    </template>
  </template>
</template>

<script setup lang="ts">
import { useNotificationsStore } from '@/stores/notifications';
import { computed, reactive, watch } from 'vue';

const notificationsStore = useNotificationsStore();

const state = reactive({
  messages: [],
  userActionNotified: computed(() => notificationsStore.getUserActionNotified)
});

const destroy = id => {
  notificationsStore.removeUserActionNotified(id);
};

const getMessageType = type => {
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
