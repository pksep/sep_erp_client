import { computed, onMounted, onUnmounted, watch, type ComputedRef } from 'vue';
import {
  BROWSER_LOGIN_ATTEMPTS_KEY,
  browserLoginBlockedUntil,
  syncBrowserLoginBlock
} from '@/utils/api/browser-login-attempts';

/** Синхронизирует кнопки входа между вкладками и снимает блокировку по таймеру. */
export const useBrowserLoginBlock = (): ComputedRef<boolean> => {
  let expiryTimer: ReturnType<typeof setTimeout> | undefined;

  /** Событие storage приходит только из других вкладок того же origin. */
  const onStorage = (event: StorageEvent): void => {
    if (event.key === BROWSER_LOGIN_ATTEMPTS_KEY || event.key === null) {
      syncBrowserLoginBlock();
    }
  };

  const stop = watch(
    browserLoginBlockedUntil,
    until => {
      clearTimeout(expiryTimer);

      if (until > Date.now()) {
        expiryTimer = setTimeout(syncBrowserLoginBlock, until - Date.now());
      }
    },
    { immediate: true }
  );

  onMounted((): void => {
    window.addEventListener('storage', onStorage);
    syncBrowserLoginBlock();
  });

  onUnmounted((): void => {
    window.removeEventListener('storage', onStorage);
    clearTimeout(expiryTimer);
    stop();
  });

  return computed(() => browserLoginBlockedUntil.value > Date.now());
};
