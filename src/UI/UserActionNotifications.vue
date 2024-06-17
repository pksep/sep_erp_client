<template>
  <div class="main" v-if="state.messages?.length">
    <div v-for="(item, inx) of state.messages" :key="inx">
      <div class="message-folder-block">
        <div class="header">
          <div class="data">
            <small>
              {{ new Date().toLocaleString('ru-RU') }}
            </small>
          </div>
          <div class="tools">
            <span @click="destroyInformFolder(item.id)">
              <unicon name="times" fill="black" width="18px" />
            </span>
            <span @click="reloadPage(item)" style="margin-right: 10px">
              <unicon name="sync" fill="green" width="18px" />
            </span>
          </div>
        </div>

        <div class="body">
          <p class="tooltip">
            {{ item.message }}
            <span class="tooltiptext">{{ item.message }}</span>
          </p>
          <small>Инициатор: {{ item?.login }}</small>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { useNotificationsStore } from '@/stores/notifications';
import { useSSEStore } from '@/stores/sse-notifications';
import { computed, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';

const notificationStore = useNotificationsStore();
const sseStore = useSSEStore();
const router = useRouter();
const state = reactive({
  messages: [],

  userActionNotified: computed(() => sseStore.getSseNotified)
});

watch(
  () => notificationStore.userActionNotified,
  newVal => {
    state.messages = newVal;
    console.log(newVal);
    newVal.forEach(message => {
      setTimeout(() => destroyInformFolder(message), 7000);
    });
  }
);

function destroyInformFolder({ id }) {
  sseStore.removeSseNotified(id);
}

const reloadPage = () => {
  router.go(0);
};
</script>

<style scoped>
.main {
  z-index: 1111111;
  position: fixed;
  bottom: 20px;
  left: 20px;
  width: 18%;
}

.message-folder-block {
  border-radius: 4px;
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  width: 100%;
  background: white;
  padding: 5px;
  box-shadow: -1px -1px 5px -3px black;
}

.tools > span {
  cursor: pointer;
}

.tools {
  display: flex;
  flex-direction: row-reverse;
}

.body > p {
  margin: 0px;
  padding: 0px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}

.body {
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}
</style>
