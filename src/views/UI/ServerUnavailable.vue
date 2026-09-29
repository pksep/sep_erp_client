<template>
  <main aria-live="polite" class="server-unavailable" role="status">
    <img
      alt="Что-то пошло не так. Пожалуйста, подождите: соединение с сервером восстанавливается."
      :src="serverUnavailableImage"
    />
  </main>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import serverUnavailableImage from '../../../production-space/views/deploy/500.svg';
import {
  checkServerReady,
  restoreAfterServerReady
} from '@/utils/api/server-availability';

const HEALTH_CHECK_INTERVAL_MS = 2000;

let isActive = false;
let nextCheckTimer: ReturnType<typeof setTimeout> | null = null;

/** Проверяет готовность и планирует следующую попытку без наложения запросов. */
const checkHealth = async (): Promise<void> => {
  const ready = await checkServerReady();

  if (!isActive) return;

  if (ready) {
    restoreAfterServerReady();
    return;
  }

  nextCheckTimer = setTimeout(() => {
    void checkHealth();
  }, HEALTH_CHECK_INTERVAL_MS);
};

/** Запускает проверки сразу после появления страницы. */
const startHealthChecks = (): void => {
  isActive = true;
  void checkHealth();
};

/** Останавливает очередь проверок при уходе со страницы. */
const stopHealthChecks = (): void => {
  isActive = false;

  if (nextCheckTimer !== null) {
    clearTimeout(nextCheckTimer);
    nextCheckTimer = null;
  }
};

onMounted(startHealthChecks);
onBeforeUnmount(stopHealthChecks);
</script>

<style scoped>
.server-unavailable {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  overflow: hidden;
}

.server-unavailable img {
  display: block;
  width: min(100%, 1500px);
  max-height: 100dvh;
  object-fit: contain;
}
</style>
