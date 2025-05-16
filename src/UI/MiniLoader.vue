<template>
  <YLoader />
</template>

<script setup lang="ts">
import { showMessage } from '@/utils/';
import { checlMinusTd } from '@/workers';
import { onBeforeUnmount, onMounted, onUnmounted, reactive, watch } from 'vue';

const state = reactive({
  time: 0,
  intervalId: null
});

watch(
  () => state.time,
  newVal => {
    if (newVal > 15) {
      showMessage(
        '',
        `
          Загрузка данных превысило: <strong>${newVal} сек</strong>.
          Вы можете подождать либо уйти со страницы
        `,
        'w',
        'mini-loader'
      );
    }
  }
);

onBeforeUnmount(() => {
  if (state.intervalId) clearInterval(state.intervalId);
});

onUnmounted(() => setTimeout(() => checlMinusTd(), 1000));

onMounted(() => {
  state.intervalId = setInterval(() => state.time++, 1000);
});
</script>
