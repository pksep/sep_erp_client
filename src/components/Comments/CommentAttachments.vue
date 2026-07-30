<template>
  <div
    v-if="visibleDocuments.length"
    class="comment-attachments"
    data-testid="CommentAttachments"
  >
    <div v-if="mediaDocuments.length" class="comment-attachments__media-flex">
      <button
        v-for="document in mediaDocuments"
        :key="getDocumentKey(document)"
        class="comment-attachments__media-item"
        type="button"
        :style="getMediaStyle(document)"
        @click="openDocument(document)"
      >
        <img
          class="comment-attachments__media-image"
          loading="lazy"
          :alt="document.original_name || document.name"
          :src="document.path"
        />
      </button>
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
import type { ICommentDocument } from './interfaces/comment-document';

const props = defineProps<{
  documents?: ICommentDocument[] | null;
}>();

const visibleDocuments = computed(() =>
  (props.documents || []).filter(document => !document.ban)
);

const mediaDocuments = computed(() =>
  visibleDocuments.value.filter(document => document.type === 'media')
);

const fileDocuments = computed(() =>
  visibleDocuments.value.filter(document => document.type !== 'media')
);

const getDocumentKey = (document: ICommentDocument): string =>
  String(document.id ?? document.external_id ?? document.path ?? document.name);

const openDocument = (document: ICommentDocument): void => {
  if (!document.path) return;
  window.open(document.path, '_blank', 'noopener,noreferrer');
};

// const getFormatFileSize = (bytes?: number): string => {
//   if (!bytes || bytes === 0) return '0 B';

//   const k = 1024;
//   const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];
//   const i = Math.floor(Math.log(bytes) / Math.log(k));

//   return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
// };

const getShortName = (name: string): string => {
  if (!name) return '';

  const lastDot = name.lastIndexOf('.');
  if (lastDot === -1) return name;

  const base = name.slice(0, lastDot);
  const ext = name.slice(lastDot);

  if (base.length <= 15) return name;

  return `${base.slice(0, 12)} ... ${ext}`;
};

const getMediaStyle = (document: ICommentDocument): Record<string, string> => {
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

.comment-attachments__media-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: var(--surface-input-secondary);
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
