import { readonly, ref } from 'vue';

const HIDE_WARNING_STORAGE_KEY = 'hideUnstableConnectionWarning';
const visible = ref(false);
let shownOnce = false;

export const isUnstableConnectionWarningVisible = readonly(visible);

/** Показывает предупреждение только при первом сигнале в текущей вкладке. */
export const showUnstableConnectionWarningOnce = (): void => {
  // Состояние модуля сбрасывается при перезагрузке страницы или в новой вкладке.
  if (shownOnce) return;

  try {
    // Флаг можно установить из консоли; только строка 'true' отключает плашку.
    if (localStorage.getItem(HIDE_WARNING_STORAGE_KEY) === 'true') return;
  } catch {
    // При недоступном хранилище сохраняем обычный показ предупреждения.
  }

  shownOnce = true;
  visible.value = true;
};

/** Скрывает уже показанное предупреждение до перезагрузки страницы. */
export const hideUnstableConnectionWarning = (): void => {
  visible.value = false;
};

/** Сбрасывает общий флаг между независимыми тестами. */
export const resetUnstableConnectionWarningForTests = (): void => {
  shownOnce = false;
  visible.value = false;
};
