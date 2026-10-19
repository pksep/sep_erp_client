<template>
  <NodeViewWrapper class="file-attachment" contenteditable="false">
    <div
      class="file-attachment__card"
      @mousedown.prevent
      @click="downloadAttachment"
    >
      <button
        class="file-attachment__download"
        type="button"
        :disabled="isDownloading"
        :aria-busy="isDownloading"
        @mousedown.prevent
        @click.stop="downloadAttachment"
      >
        <div class="file-attachment__icon">
          <svg fill="none" height="20" viewBox="0 0 24 24" width="20">
            <path
              d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
            />
            <polyline
              points="14,2 14,8 20,8"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
            />
          </svg>
        </div>
        <div class="file-attachment__info">
          <span class="file-attachment__name">
            {{ node.attrs.fileName || 'Файл' }}
          </span>
          <span class="file-attachment__meta">{{
            formatSize(node.attrs.fileSize)
          }}</span>
          <span v-if="isDownloading" role="status">Скачивание…</span>
        </div>
      </button>
      <button
        v-if="editor?.isEditable"
        class="file-attachment__remove"
        title="Удалить"
        @click.stop="deleteNode"
      >
        ✕
      </button>
    </div>
  </NodeViewWrapper>
</template>

<script setup lang="ts">
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3';
import { ref } from 'vue';
import useFile from '@/extensions/file/use-file';
import { showMessage } from '@/utils';

const props = defineProps(nodeViewProps);

const { downloadFile } = useFile();
const isDownloading = ref(false);

/** Скачивает файл по всей площади плашки, не выделяя узел редактора. */
const downloadAttachment = async (): Promise<void> => {
  if (isDownloading.value || !props.node.attrs.src) return;

  isDownloading.value = true;
  try {
    await downloadFile(
      props.node.attrs.src,
      props.node.attrs.fileName || 'Файл'
    );
  } catch {
    showMessage('', 'Не удалось скачать файл. Повторите попытку.', 'e');
  } finally {
    isDownloading.value = false;
  }
};

const formatSize = (bytes: number): string => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const deleteNode = (): void => {
  props.deleteNode();
};
</script>

<style scoped>
.file-attachment {
  margin: 8px 0;
}

.file-attachment__card {
  user-select: none;
  -webkit-user-select: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0;
  background: var(--surface-overlay, #f8f9fd);
  border: 1px solid var(--border-table, #e7e7e7);
  border-radius: 8px;
  transition: background 0.15s;
  max-width: 400px;
}

.file-attachment__download {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
  padding: 10px 14px;
  border: 0;
  border-radius: inherit;
  background: transparent;
  text-align: left;
  font: inherit;
  color: inherit;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
}

.file-attachment__download:disabled {
  cursor: progress;
}

.file-attachment__card:hover {
  background: var(--table-surface-hover, #eef4ff);
}

.file-attachment__icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--surface-input-primary, #d6e4ff);
  border-radius: 6px;
  color: var(--text-brand, #548cf6);
}

.file-attachment__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.file-attachment__name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary, #333);
  text-decoration: none;
  /* Имя документа видно целиком, включая длинные части без пробелов. */
  white-space: normal;
  overflow-wrap: anywhere;
}

.file-attachment__name:hover {
  color: var(--text-brand, #407bff);
  text-decoration: underline;
}

.file-attachment__meta {
  font-size: 11px;
  color: var(--text-secondary, var(--text-secondary));
}

.file-attachment__remove {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: var(--text-secondary, var(--text-secondary));
  cursor: pointer;
  font-size: 12px;
  border-radius: 4px;
  opacity: 0;
  transition: all 0.15s;
}

.file-attachment__card:hover .file-attachment__remove {
  opacity: 1;
}

.file-attachment__remove:hover {
  background: var(--semantic-error-light, #ffe0e0);
  color: var(--semantic-error, #ff6868);
}
</style>
