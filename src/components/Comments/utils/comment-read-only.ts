import type { ComputedRef, InjectionKey } from 'vue';

/** Панель передаёт режим просмотра также вложенным ответам. */
export const COMMENT_READ_ONLY_KEY: InjectionKey<ComputedRef<boolean>> =
  Symbol('comment-read-only');
