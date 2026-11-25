<template>
  <div
    v-if="props.isLoading || levelFolders.length"
    class="file-folder-list"
    data-tour-id="BaseFile-Folders"
    :aria-busy="props.isLoading"
    :data-testid="props.dataTestid"
  >
    <div ref="gridElement" class="file-folder-list__items">
      <template v-if="props.isLoading">
        <YSkeleton
          v-for="item in columnCount"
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
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import FileFolderCard from './FileFolderCard.vue';
import { useGridColumnCount } from './extenstions/use-grid-column-count';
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
const gridElement = useTemplateRef<HTMLDivElement>('gridElement');
const columnCount = useGridColumnCount(gridElement);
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
  padding: 15px;
  margin-bottom: 15px;
  border-radius: 15px;
  background: var(--surface-overlay);
}
.file-folder-list__items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(140px, 100%), 1fr));
  gap: 10px;
}

/* Сохраняем размеры карточек и высоту блока до получения списка папок. */
.file-folder-list .file-folder-list__skeleton {
  width: 140px;
  max-width: 100%;
  height: 141px;
}
</style>
