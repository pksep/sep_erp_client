<template>
    <div v-if="state.messages.length">
      <template v-for="(msg, inx) of state.messages" :key="inx">
      <YPushNotification
        :type="getMessageType(msg.type)"
        :pushKey="msg.id"
        :title="msg.title"
        :description="msg.message"
        @close="destroy(msg.id)"
      />
      </template>
    </div>
</template>

<script setup lang="ts">
import { useNotificationsStore } from '@/stores/notifications';
import { computed, reactive, watch } from 'vue';

const notificationsStore = useNotificationsStore();

const state = reactive({
  messages: [],
  userActionNotified: computed(() => notificationsStore.getUserActionNotified)
})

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
  () => state.userActionNotified,
  newVal => (state.messages = newVal),
  { immediate: true }
);
</script>

<style scoped></style>
