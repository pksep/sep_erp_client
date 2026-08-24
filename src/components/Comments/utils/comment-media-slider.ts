import type { InjectionKey } from 'vue';

/** Управляет просмотром медиа-вложений комментариев через слайдер. */
export const COMMENT_MEDIA_SLIDER_ENABLED_KEY: InjectionKey<boolean> = Symbol(
  'comment-media-slider-enabled'
);
