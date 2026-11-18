import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import type { LocationQueryRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import useCalendar from '@/extensions/use-calendar';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryString,
  getQueryStringArray,
  setQueryStringArray
} from '@/extensions/filters/query-filter-utils';
import { getTimeMonthRange, timeDateKey } from './time-tracking';
import type { ITimeTrackingPreferences } from './interface/time-tracking-preferences';

export const sourceModes = ['Все записи', 'Задачи', 'Результаты работ'];

export const viewModes = ['Таблица', 'Аналитика'];

const sourceQueryValues = ['all', 'task', 'work'];

const viewQueryValues = ['table', 'analytics'];

const filterQueryKeys = [
  'startDate',
  'endDate',
  'employeeKeys',
  'source',
  'view'
];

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
  const route = useRoute();
  const { setQueries } = useFilters();
  const { range, handleChange } = useCalendar({
    defaultRange: getTimeMonthRange()
  });
  const sourceMode = ref('Все записи');
  const viewMode = ref('Аналитика');
  const selectedEmployeeKeys = ref<string[]>([]);
  let restoring = false;
  let initialized = false;
  let hasAuthenticated = false;
  let latestQuery = '';
  const pendingQueries = new Set<string>();

  /** Сравнивает только фильтры, не реагируя на открытие и закрытие задачи. */
  function querySignature(query: LocationQueryRaw): string {
    return JSON.stringify(
      filterQueryKeys.map(key => {
        const value = query[key];
        if (key === 'employeeKeys') {
          return (Array.isArray(value) ? value : [value])
            .filter(Boolean)
            .map(String);
        }

        return String((Array.isArray(value) ? value[0] : value) ?? '');
      })
    );
  }

  /** Полный снимок делает ссылку независимой от настроек её получателя. */
  function getFilterQuery(): Record<string, string | string[] | undefined> {
    return {
      startDate: range.value.start ? timeDateKey(range.value.start) : '',
      endDate: range.value.end ? timeDateKey(range.value.end) : '',
      employeeKeys: setQueryStringArray(selectedEmployeeKeys.value),
      source: sourceQueryValues[sourceModes.indexOf(sourceMode.value)] ?? 'all',
      view: viewQueryValues[viewModes.indexOf(viewMode.value)] ?? 'analytics'
    };
  }

  /** Ссылка задаёт отдельный от личных предпочтений набор фильтров. */
  function restoreQuery(): void {
    selectedEmployeeKeys.value = [];
    if (!filterQueryKeys.some(key => key in route.query)) return;

    range.value = getTimeMonthRange();
    sourceMode.value =
      sourceModes[
        sourceQueryValues.indexOf(getQueryString(route.query.source))
      ] ?? 'Все записи';
    viewMode.value =
      viewModes[viewQueryValues.indexOf(getQueryString(route.query.view))] ??
      'Аналитика';
    selectedEmployeeKeys.value = [
      ...new Set(
        getQueryStringArray(route.query.employeeKeys).filter(
          key => /^(erp|board):[1-9]\d*$/.test(key) || key === 'work:unassigned'
        )
      )
    ];

    if ('startDate' in route.query || 'endDate' in route.query) {
      restoreRange({
        start: normalizeQueryDate(getQueryString(route.query.startDate)),
        end: normalizeQueryDate(getQueryString(route.query.endDate))
      });
    }
  }

  /** Принимает короткие даты и прежние ссылки со строкой Date.toString(). */
  function normalizeQueryDate(value: string): string | null {
    if (!value) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(value);

    return Number.isFinite(date.getTime()) ? timeDateKey(date) : value;
  }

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
    (current, previous) => {
      // Обновление профиля или токена того же аккаунта не сбрасывает открытую ссылку.
      if (
        initialized &&
        String(current[0] ?? '') === String(previous?.[0] ?? '')
      )
        return;

      restoring = true;

      try {
        // Значения нового аккаунта устанавливаются до запуска чтения отчёта.
        range.value = getTimeMonthRange();
        sourceMode.value = 'Все записи';
        viewMode.value = 'Аналитика';
        selectedEmployeeKeys.value = [];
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
        // При первом входе параметры ссылки важнее настроек этого аккаунта.
        if (!initialized || (!hasAuthenticated && auth.getAuth?.id))
          restoreQuery();
        initialized = true;
        if (auth.getAuth?.id) hasAuthenticated = true;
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

  watch(
    () => querySignature(route.query),
    signature => {
      if (
        pendingQueries.has(signature) ||
        signature === querySignature(getFilterQuery())
      ) {
        pendingQueries.delete(signature);
        if (signature === latestQuery) pendingQueries.clear();

        return;
      }

      // Внешняя навигация, в том числе «Назад», восстанавливает фильтры из URL.
      pendingQueries.clear();
      restoreQuery();
    },
    { flush: 'sync' }
  );

  watch(
    [range, sourceMode, viewMode, selectedEmployeeKeys],
    () => {
      const query = getFilterQuery();
      const signature = querySignature(query);
      if (signature === querySignature(route.query)) return;

      // Общий механизм объединяет быстрые изменения и сохраняет чужие query-поля.
      latestQuery = signature;
      pendingQueries.add(signature);
      setQueries(query);
    },
    { deep: true, immediate: true }
  );

  return {
    range,
    handleChange,
    sourceMode,
    viewMode,
    selectedEmployeeKeys,
    getFilterQuery
  };
}
