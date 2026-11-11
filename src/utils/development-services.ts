/** Нормализует env-флаг, сохраняя переданное значение для пустой настройки. */
export function parseServiceEnabled(value?: string, fallback = true): boolean {
  // Пустая переменная не должна случайно отключать существующий стенд.
  if (!value?.trim()) return fallback;

  return ['true', '1'].includes(value.trim().toLowerCase());
}

/** Применяет общий и индивидуальный dev-флаги доступности сервиса. */
export function isDevelopmentServiceEnabled(value?: string): boolean {
  // Изолированный стенд собирается Vite в production, но использует локальные сервисы.
  // Обычная production-сборка по-прежнему не зависит от dev-переключателей.
  if (!import.meta.env.DEV && import.meta.env.MODE !== 'scheduler') return true;

  return (
    parseServiceEnabled(import.meta.env.VITE_DEV_EXTERNAL_SERVICES_ENABLED) &&
    parseServiceEnabled(value)
  );
}

export const IS_BOARD_SERVICE_ENABLED = isDevelopmentServiceEnabled(
  import.meta.env.VITE_BOARD_SERVICE_ENABLED
);
export const IS_FILE_SERVICE_ENABLED = isDevelopmentServiceEnabled(
  import.meta.env.VITE_FILE_SERVICE_ENABLED
);
export const IS_CALENDAR_SERVICE_ENABLED = isDevelopmentServiceEnabled(
  import.meta.env.VITE_CALENDAR_SERVICE_ENABLED
);
export const IS_KNOWLEDGE_BASE_SERVICE_ENABLED = isDevelopmentServiceEnabled(
  import.meta.env.VITE_KNOWLEDGE_BASE_SERVICE_ENABLED
);
