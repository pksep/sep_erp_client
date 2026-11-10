<template>
  <div
    v-if="visibleDocuments.length"
    class="comment-attachments"
    :data-testid="props.dataTestid"
  >
    <div v-if="mediaDocuments.length" class="comment-attachments__media-flex">
      <component
        :is="getDocumentKind(document) === 'video' ? 'div' : 'button'"
        v-for="document in mediaDocuments"
        :key="getDocumentKey(document)"
        class="comment-attachments__media-item"
        :class="{
          'comment-attachments__media-item--video':
            getDocumentKind(document) === 'video'
        }"
        :style="getMediaStyle(document)"
        :type="getDocumentKind(document) === 'video' ? undefined : 'button'"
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
        <button
          v-if="
            getDocumentKind(document) === 'video' &&
            isMediaSliderEnabled &&
            document.path
          "
          class="comment-attachments__media-preview"
          title="Открыть в слайдере"
          type="button"
          :aria-label="`Открыть ${document.original_name || document.name} в слайдере`"
          @click.stop="openMediaSlider(document)"
        >
          <YIcon name="external-link" :height="16" :width="16" />
        </button>
        <img
          v-if="getDocumentKind(document) !== 'video'"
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
        :aria-busy="downloadingFiles.has(document.path || '')"
        :disabled="downloadingFiles.has(document.path || '')"
        @click.stop="downloadDocument(document)"
        @mousedown.prevent
      >
        <div class="comment-attachments__file-icon">
          <YIcon name="file-item" :width="12" />
        </div>
        <div class="comment-attachments__file-body">
          <p class="comment-attachments__file-name">
            {{ document.original_name || document.name }}
          </p>
          <span v-if="downloadingFiles.has(document.path || '')" role="status"
            >Скачивание…</span
          >
        </div>
      </button>
    </div>

    <Teleport to="body">
      <YSliderModal
        v-if="isMediaSliderEnabled && mediaSliderItems.length"
        :data-testid="`${props.dataTestid}-MediaSlider`"
        :default-index="activeMediaIndex"
        :items="mediaSliderItems"
        :open="isMediaSliderOpen"
        @close="closeMediaSlider"
        @file-copied="showMessage('', 'Файл успешно скопирован', 's')"
      />
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, ref } from 'vue';
import useFile from '@/extensions/file/use-file';
import { showMessage } from '@/utils';
import type {
  ICommentAttachmentsProps,
  ICommentDocument,
  ICommentMediaSliderItem,
  TCommentDocumentKind
} from './interfaces/comment-document';
import { COMMENT_MEDIA_SLIDER_ENABLED_KEY } from './utils/comment-media-slider';

const props = withDefaults(defineProps<ICommentAttachmentsProps>(), {
  documents: null,
  dataTestid: 'CommentAttachments'
});

const { downloadFile } = useFile();
const downloadingFiles = ref(new Set<string>());

/** Загружает вложение с исходным именем и показывает состояние медленного скачивания. */
const downloadDocument = async (document: ICommentDocument): Promise<void> => {
  if (!document.path || downloadingFiles.value.has(document.path)) return;

  downloadingFiles.value.add(document.path);
  try {
    await downloadFile(document.path, document.original_name || document.name);
  } catch {
    showMessage('', 'Не удалось скачать файл. Повторите попытку.', 'e');
  } finally {
    downloadingFiles.value.delete(document.path);
  }
};

const isMediaSliderEnabled = inject(COMMENT_MEDIA_SLIDER_ENABLED_KEY, false);
const isMediaSliderOpen = ref(false);
const activeMediaIndex = ref(0);
const mediaSliderItems = ref<ICommentMediaSliderItem[]>([]);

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

/** Формирует список доступных медиа в формате YSliderModal. */
const availableMediaSliderItems = computed<ICommentMediaSliderItem[]>(() => {
  // Файлы без публичного URL нельзя открыть во встроенном просмотрщике.
  return mediaDocuments.value
    .filter(document => Boolean(document.path))
    .map(document => ({
      path: document.path,
      name: document.original_name || document.name
    }));
});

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

/** Открывает слайдер на выбранном медиа-вложении. */
const openMediaSlider = (document: ICommentDocument): void => {
  // Без публичного URL слайдер не сможет загрузить выбранный файл.
  if (!document.path) return;

  // Фиксируем порядок на время просмотра, чтобы обновление комментария не сбросило текущий слайд.
  const sliderItems = [...availableMediaSliderItems.value];
  const mediaIndex = sliderItems.findIndex(item => item.path === document.path);
  if (mediaIndex === -1) return;

  // Сначала задаём слайд, затем открываем модальное окно sep-yui.
  mediaSliderItems.value = sliderItems;
  activeMediaIndex.value = mediaIndex;
  isMediaSliderOpen.value = true;
};

/** Открывает изображение, не перехватывая управление встроенным видеоплеером. */
const handleMediaClick = (document: ICommentDocument): void => {
  // В задаче изображение открывается внутри общего списка медиа-вложений.
  if (isMediaSliderEnabled) {
    openMediaSlider(document);
    return;
  }

  // Для видео пользователь взаимодействует с нативными кнопками воспроизведения.
  if (getDocumentKind(document) === 'video') return;
  openDocument(document);
};

/** Закрывает просмотр медиа и сохраняет исходную модалку задачи открытой. */
const closeMediaSlider = (): void => {
  // Меняется только состояние вложенного слайдера.
  isMediaSliderOpen.value = false;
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
  position: relative;
}

.comment-attachments__media-preview {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: none;
  border-radius: 8px;
  color: var(--surface-overlay);
  background: var(--background-color-80);
  cursor: pointer;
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
  user-select: none;
  -webkit-user-select: none;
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

.comment-attachments__file:disabled {
  cursor: progress;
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
  flex: 1;
  min-width: 0;
}

.comment-attachments__file-name {
  margin: 0;
  color: var(--surface-overlay);
  font-size: 14px;
  line-height: 17px;
  /* Полное исходное имя переносится, а не сокращается в тексте или стилях. */
  white-space: normal;
  overflow-wrap: anywhere;
  max-width: 100%;
}
</style>
