import {
  computed,
  onUnmounted,
  ref,
  toValue,
  watch,
  type MaybeRefOrGetter
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import { getImageSource } from '@/utils/image-source';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { loadTableImageThumbnail } from './table-image-thumbnails';
import type { ITableImageSource } from './interface/table-image';

/** Выбирает миниатюру таблицы, сохраняя оригинал как резервный источник. */
export function useTableImageSource(
  originalPath: MaybeRefOrGetter<string | null | undefined>,
  thumbnailPath?: MaybeRefOrGetter<string | null | undefined>
): ITableImageSource {
  const authStore = useAuthStore();
  const source = ref<string | null>(null);
  const sessionKey = computed((): string =>
    JSON.stringify([authStore.getAuth?.id, authStore._sessionRevision])
  );
  let requestId = 0;

  /** Отбрасывает запоздавшие ответы после смены строки или учётной записи. */
  const updateSource = async (): Promise<void> => {
    const request = ++requestId;
    const original = toValue(originalPath) || null;
    const thumbnail = toValue(thumbnailPath);
    const imageUrl = getImageSource(original);
    const readRoot = PATH_TO_FILE_CDN.includes('/api/s3/')
      ? `${PATH_TO_FILE_CDN.split('/api/s3/')[0]}/api/s3/`
      : PATH_TO_FILE_CDN;

    // Готовые ссылки из ответа таблицы не требуют дополнительного запроса.
    if (thumbnail !== undefined) {
      source.value = thumbnail || original;
      return;
    }

    // Локальные превью, внешние картинки и готовые миниатюры читаются как прежде.
    if (
      !original ||
      !imageUrl?.startsWith(readRoot) ||
      /(?:^|\/)thumbnails\/(?:webp-480-v1|pdf-first-page-webp-480-v1)\//.test(
        original
      ) ||
      !authStore.getAuth?.id
    ) {
      source.value = original;
      return;
    }

    // Стандартная заглушка сохраняет размеры ячейки до выбора источника.
    source.value = null;
    const resolved = await loadTableImageThumbnail(original, sessionKey.value);

    if (request !== requestId) return;

    source.value = resolved || original;
  };

  /** При недоступной миниатюре повторяет показ с оригинальным изображением. */
  const handleError = (): void => {
    const original = toValue(originalPath) || null;

    // Ошибка самого оригинала остаётся штатной заглушкой BaseImage без цикла.
    if (source.value !== original) source.value = original;
  };

  watch(
    [() => toValue(originalPath), () => toValue(thumbnailPath), sessionKey],
    updateSource,
    { immediate: true }
  );

  onUnmounted((): void => {
    // Удалённая ячейка не должна применять завершившийся сетевой запрос.
    requestId++;
  });

  return { source, handleError };
}
