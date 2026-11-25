<template>
  <div
    v-if="props.isLoading || levelFolders.length"
    class="file-folder-list"
    data-tour-id="BaseFile-Folders"
    :aria-busy="props.isLoading"
    :data-testid="props.dataTestid"
  >
    <ScrollWrapper class="file-folder-list__scroll">
      <div class="file-folder-list__items">
        <template v-if="props.isLoading">
          <YSkeleton
            v-for="item in 6"
            :key="item"
            aria-hidden="true"
            class="file-folder-list__skeleton"
            :data-testid="`${props.dataTestid}-Skeleton`"
          />
        </template>
        <template v-else>
          <FileFolderCard
            v-for="folder in levelFolders"
            :key="folder.id"
            :can-move-folders="props.canMoveFolders"
            :can-receive-files="props.canReceiveFiles"
            :data-testid="`${props.dataTestid}-Card${folder.id}`"
            :dragging-folder-id="draggingFolderId"
            :folder="folder"
            :is-moving-file="props.movingFolderId === folder.id"
            @archive="emit('archive', $event)"
            @drag-folder="draggingFolderId = $event"
            @edit="emit('edit', $event)"
            @move-file="
              (folder, documentId) => emit('moveFile', folder, documentId)
            "
            @move-folder="
              (folder, sourceId) => emit('moveFolder', folder, sourceId)
            "
            @open="emit('open', $event)"
          />
        </template>
      </div>
    </ScrollWrapper>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { ScrollWrapper } from '@pksep/yui';
import FileFolderCard from './FileFolderCard.vue';
import type {
  IFileFolderEmit,
  IFileFolder,
  IFileFolderListProps
} from './interfaces/file-folder';

const props = withDefaults(defineProps<IFileFolderListProps>(), {
  dataTestid: 'FileFolderList',
  isLoading: false,
  canMoveFolders: true
});
const emit = defineEmits<IFileFolderEmit>();
const draggingFolderId = ref<number | null>(null);
/** Защищает текущий уровень от корневых папок и более глубоких потомков. */
const levelFolders = computed((): IFileFolder[] =>
  props.folders.filter(folder => folder.parent_id === (props.parentId ?? null))
);
</script>

<style scoped>
.file-folder-list {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  padding: 15px;
  margin-bottom: 15px;
  border-radius: 15px;
  background: var(--surface-overlay);
}
.file-folder-list .file-folder-list__scroll {
  --scroll-slot-border: transparent;
  --scroll-border-radius: 0;
  --scroll-track-margin-top: 0px;
  max-height: 190px;
  min-width: 0;
}
.file-folder-list__scroll :deep(.scroll-wrapper__horizont-wrapper) {
  min-width: 0;
}

/* Рамка ScrollWrapper не должна уменьшать доступную высоту карточки 190px. */
.file-folder-list__scroll :deep(.scroll-wrapper__slot) {
  border: 0;
}

.file-folder-list__items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(180px, 100%), 1fr));
  gap: 10px;
}

/* Сохраняем размеры карточек и высоту блока до получения списка папок. */
.file-folder-list .file-folder-list__skeleton {
  width: 180px;
  max-width: 100%;
  height: 190px;
}
</style>
