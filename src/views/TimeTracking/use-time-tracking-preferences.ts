import { ref, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import useCalendar from '@/extensions/use-calendar';
import { getTimeMonthRange, timeDateKey } from './time-tracking';
import type { ITimeTrackingPreferences } from './interface/time-tracking-preferences';

export const sourceModes = ['Все записи', 'Задачи', 'Результаты работ'];

export const viewModes = ['Таблица', 'Аналитика'];

/** Восстанавливает календарный день без преобразования в часовой пояс UTC. */
function restoreTimeDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return null;

  const date = new Date(`${value}T00:00:00`);

  // Невозможные даты, например 30 февраля, не становятся другим днём месяца.
  return timeDateKey(date) === value ? date : null;
}

/** Запоминает только настройки отчёта, не его данные или права доступа. */
export function useTimeTrackingPreferences(): ITimeTrackingPreferences {
  const auth = useAuthStore();
  const { range, handleChange } = useCalendar({
    defaultRange: getTimeMonthRange()
  });
  const sourceMode = ref('Все записи');
  const viewMode = ref('Аналитика');
  let restoring = false;

  /** Общий браузер не смешивает настройки разных учётных записей. */
  function storageKey(): string {
    return `time-tracking-preferences:${auth.getAuth?.id}`;
  }

  /** Некорректный период не заменяет стандартный текущий месяц. */
  function restoreRange(value: unknown): void {
    if (
      !value ||
      typeof value !== 'object' ||
      !('start' in value) ||
      !('end' in value)
    )
      return;

    const start = restoreTimeDate(value.start);
    const end = restoreTimeDate(value.end);

    // Очистка одной или обеих границ тоже является сохранённым выбором.
    if (!start && value.start !== null) return;
    if (!end && value.end !== null) return;
    if (start && end && end < start) return;

    range.value = { start, end };
  }

  watch(
    () => [auth.getAuth?.id, auth._sessionRevision],
    () => {
      restoring = true;

      try {
        // Значения нового аккаунта устанавливаются до запуска чтения отчёта.
        range.value = getTimeMonthRange();
        sourceMode.value = 'Все записи';
        viewMode.value = 'Аналитика';
        if (!auth.getAuth?.id) return;

        const stored: unknown = JSON.parse(
          localStorage.getItem(storageKey()) ?? 'null'
        );
        if (!stored || typeof stored !== 'object') return;

        if (
          'sourceMode' in stored &&
          typeof stored.sourceMode === 'string' &&
          sourceModes.includes(stored.sourceMode)
        )
          sourceMode.value = stored.sourceMode;

        if (
          'viewMode' in stored &&
          typeof stored.viewMode === 'string' &&
          viewModes.includes(stored.viewMode)
        )
          viewMode.value = stored.viewMode;

        if ('range' in stored) restoreRange(stored.range);
      } catch {
        // Повреждённое или закрытое хранилище не мешает пользоваться отчётом.
      } finally {
        restoring = false;
      }
    },
    { immediate: true, flush: 'sync' }
  );

  watch(
    [range, sourceMode, viewMode],
    () => {
      if (restoring || !auth.getAuth?.id) return;

      try {
        // Сохраняются календарные дни; очистка фильтра не возвращает старую дату.
        localStorage.setItem(
          storageKey(),
          JSON.stringify({
            range: {
              start: range.value.start ? timeDateKey(range.value.start) : null,
              end: range.value.end ? timeDateKey(range.value.end) : null
            },
            sourceMode: sourceMode.value,
            viewMode: viewMode.value
          })
        );
      } catch {
        // Текущий выбор продолжает работать, даже если его нельзя запомнить.
      }
    },
    { deep: true, flush: 'sync' }
  );

  return { range, handleChange, sourceMode, viewMode };
}
