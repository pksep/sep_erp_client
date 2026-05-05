import { useRoute, useRouter } from 'vue-router';
import type { LocationQueryRaw } from 'vue-router';

let pendingQuery: LocationQueryRaw | null = null;

/**
 * composable для общих функций фильтрации
 *
 * - setQueries функция для замены query параметров
 * @returns
 */
const useFilters = () => {
  const route = useRoute();
  const router = useRouter();

  /**
   * Добавляет в текущий путь переданные query параметры с сохранением старых
   * @param queries
   */
  const setQueries = (
    queries: Record<string, string | string[] | null | undefined>
  ): void => {
    const { name, params } = route;

    // Берем уже запланированные query, чтобы быстрые вызовы setQueries не затирали друг друга.
    const query = {
      ...(pendingQuery || route.query),
      ...queries
    };

    // Запоминаем query до завершения router.replace.
    pendingQuery = query;

    void router
      .replace({
        name,
        query,
        params
      })
      .finally(() => {
        // Очищаем pending только если за это время не появился более свежий replace.
        if (pendingQuery === query) pendingQuery = null;
      });
  };

  return {
    setQueries
  };
};

export default useFilters;
