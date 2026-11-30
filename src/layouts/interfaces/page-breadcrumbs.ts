import type { InjectionKey, Ref } from 'vue';

/** Область основных крошек для страницы с собственным путём навигации. */
export interface IPageBreadcrumbs {
  target: Ref<HTMLElement | null>;
  isOverridden: Ref<boolean>;
}

export const PAGE_BREADCRUMBS_KEY: InjectionKey<IPageBreadcrumbs> =
  Symbol('page-breadcrumbs');
