<template>
  <main aria-live="polite" class="deploy" role="status">
    <img alt="Сервис обновляется" :src="deployBackground" />
    <span class="deploy__status">Ожидаем восстановления сервера…</span>
  </main>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import deployBackground from '../../../production-space/views/deploy/deploy-bg.svg';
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
.deploy {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background-color: #fff;
  overflow: hidden;
}

.deploy img {
  max-width: 100%;
  max-height: 90vh;
}

.deploy__status {
  color: #5f6b7a;
  font-size: 14px;
}
</style>
