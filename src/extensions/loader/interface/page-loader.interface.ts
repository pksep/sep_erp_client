import type { Ref } from 'vue';

/** Загрузка одного маршрута, независимая от запоздавших ответов других страниц. */
export interface IPageLoad {
  path: string;
  pendingRequests: number;
  isNavigating: boolean;
  startedAt: number;
}

/** Общее состояние блокирующего Loader и завершающей анимации полосы. */
export interface IPageLoader {
  isLoading: Readonly<Ref<boolean>>;
  isLoaded: Readonly<Ref<boolean>>;
}
