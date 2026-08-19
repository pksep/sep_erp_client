<template>
  <div
    v-if="visibleDocuments.length"
    class="comment-attachments"
    data-testid="CommentAttachments"
  >
    <div v-if="mediaDocuments.length" class="comment-attachments__media-flex">
      <component
        v-for="document in mediaDocuments"
        :key="getDocumentKey(document)"
        :is="getDocumentKind(document) === 'video' ? 'div' : 'button'"
        class="comment-attachments__media-item"
        :type="getDocumentKind(document) === 'video' ? undefined : 'button'"
        :class="{
          'comment-attachments__media-item--video':
            getDocumentKind(document) === 'video'
        }"
        :style="getMediaStyle(document)"
        @click="handleMediaClick(document)"
      >
        <video
          v-if="getDocumentKind(document) === 'video'"
          class="comment-attachments__media-video"
          preload="metadata"
          controls
          playsinline
          :aria-label="document.original_name || document.name"
          :src="document.path"
          @click.stop
        >
          Ваш браузер не поддерживает просмотр этого видео.
        </video>
        <img
          v-else
          class="comment-attachments__media-image"
          loading="lazy"
          :alt="document.original_name || document.name"
          :src="document.path"
        />
      </component>
    </div>

    <div v-if="fileDocuments.length" class="comment-attachments__files">
      <button
        v-for="document in fileDocuments"
        :key="getDocumentKey(document)"
        class="comment-attachments__file"
        type="button"
        @click="openDocument(document)"
      >
        <div class="comment-attachments__file-icon">
          <YIcon name="file-item" :width="12" />
        </div>
        <div class="comment-attachments__file-body">
          <p class="comment-attachments__file-name">
            {{ getShortName(document.original_name || document.name) }}
          </p>
          <!-- <p class="comment-attachments__file-size">
            {{ getFormatFileSize(document.size || 0) }}
          </p> -->
        </div>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type {
  ICommentDocument,
  TCommentDocumentKind
} from './interfaces/comment-document';

const props = defineProps<{
  documents?: ICommentDocument[] | null;
}>();

const visibleDocuments = computed(() =>
  (props.documents || []).filter(document => !document.ban)
);

const IMAGE_EXTENSIONS = new Set([
  'avif',
  'bmp',
  'gif',
  'heic',
  'heif',
  'jpeg',
  'jpg',
  'png',
  'svg',
  'webp'
]);
const VIDEO_EXTENSIONS = new Set([
  'avi',
  'm4v',
  'mkv',
  'mov',
  'mp4',
  'mpeg',
  'mpg',
  'ogv',
  'webm'
]);

/** Возвращает расширение из исходного имени, сохранённого имени или URL. */
const getDocumentExtension = (document: ICommentDocument): string => {
  // Query-параметры публичной ссылки не относятся к расширению файла.
  const source = document.original_name || document.name || document.path || '';
  const cleanSource = source.split(/[?#]/, 1)[0];
  const lastDot = cleanSource.lastIndexOf('.');

  return lastDot === -1 ? '' : cleanSource.slice(lastDot + 1).toLowerCase();
};

/** Определяет способ отображения вложения с поддержкой старых записей. */
const getDocumentKind = (document: ICommentDocument): TCommentDocumentKind => {
  // В старых комментариях видео могло сохраниться как file, поэтому проверяем имя.
  const extension = getDocumentExtension(document);
  const type = document.type?.toLowerCase() || '';

  if (type.startsWith('video/') || type === 'video') return 'video';
  if (VIDEO_EXTENSIONS.has(extension)) return 'video';
  if (type.startsWith('image/') || type === 'image') return 'image';
  if (type === 'media' || IMAGE_EXTENSIONS.has(extension)) return 'image';

  return 'file';
};

const mediaDocuments = computed(() =>
  visibleDocuments.value.filter(
    document => getDocumentKind(document) !== 'file'
  )
);

const fileDocuments = computed(() =>
  visibleDocuments.value.filter(
    document => getDocumentKind(document) === 'file'
  )
);

/** Формирует стабильный Vue-ключ даже для ещё не зарегистрированного документа. */
const getDocumentKey = (document: ICommentDocument): string =>
  String(document.id ?? document.external_id ?? document.path ?? document.name);

/** Открывает исходный файл в отдельной вкладке. */
const openDocument = (document: ICommentDocument): void => {
  // Без публичного пути переход выполнять нельзя.
  if (!document.path) return;
  window.open(document.path, '_blank', 'noopener,noreferrer');
};

/** Открывает изображение, не перехватывая управление встроенным видеоплеером. */
const handleMediaClick = (document: ICommentDocument): void => {
  // Для видео пользователь взаимодействует с нативными кнопками воспроизведения.
  if (getDocumentKind(document) === 'video') return;
  openDocument(document);
};

// const getFormatFileSize = (bytes?: number): string => {
//   if (!bytes || bytes === 0) return '0 B';

//   const k = 1024;
//   const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];
//   const i = Math.floor(Math.log(bytes) / Math.log(k));

//   return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
// };

/** Сокращает длинное имя файла, сохраняя видимым его расширение. */
const getShortName = (name: string): string => {
  // Пустое имя не требует форматирования.
  if (!name) return '';

  const lastDot = name.lastIndexOf('.');
  if (lastDot === -1) return name;

  const base = name.slice(0, lastDot);
  const ext = name.slice(lastDot);

  if (base.length <= 15) return name;

  return `${base.slice(0, 12)} ... ${ext}`;
};

/** Сохраняет исходные пропорции медиа, если сервер вернул размеры. */
const getMediaStyle = (document: ICommentDocument): Record<string, string> => {
  // Для старых вложений размеры могли не сохраняться.
  if (!document.width || !document.height) {
    return {};
  }

  return {
    aspectRatio: `${document.width} / ${document.height}`
  };
};
</script>

<style scoped>
.comment-attachments {
  display: grid;
  gap: 8px;
  margin-top: 10px;
  min-width: 0;
}

.comment-attachments__media-flex {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.comment-attachments__media-item {
  border: none;
  padding: 0;
  margin: 0;
  background: var(--surface-input-secondary);
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  min-height: 120px;
}

.comment-attachments__media-item--video {
  cursor: default;
}

.comment-attachments__media-image,
.comment-attachments__media-video {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--surface-input-secondary);
}

.comment-attachments__media-image {
  object-fit: cover;
}

.comment-attachments__media-video {
  min-width: 220px;
  min-height: 120px;
  max-height: 360px;
  object-fit: contain;
}

.comment-attachments__files {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.comment-attachments__file {
  display: flex;
  align-items: center;
  gap: 10px;
  width: auto;
  max-width: 100%;
  height: max-content;
  border: none;
  border-radius: 10px;
  padding: 5px;
  background: var(--blue1);
  cursor: pointer;
  text-align: left;
}

.comment-attachments__file-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--surface-overlay);
  color: var(--text-primary);
}

.comment-attachments__file-body {
  min-width: 0;
}

.comment-attachments__file-name,
.comment-attachments__file-size {
  margin: 0;
  color: var(--surface-overlay);
}

.comment-attachments__file-name {
  font-size: 14px;
  line-height: 17px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.comment-attachments__file-size {
  margin-top: 2px;
  font-size: 12px;
  line-height: 15px;
}
</style>
