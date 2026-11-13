<template>
  <div
    v-if="rootFolders.length"
    class="file-folder-list"
    data-tour-id="BaseFile-Folders"
    :data-testid="props.dataTestid"
  >
    <ScrollWrapper class="file-folder-list__scroll">
      <div class="file-folder-list__items">
        <FileFolderCard
          v-for="folder in rootFolders"
          :key="folder.id"
          :can-receive-files="props.canReceiveFiles"
          :data-testid="`${props.dataTestid}-Card${folder.id}`"
          :folder="folder"
          :is-moving-file="props.movingFolderId === folder.id"
          @archive="emit('archive', $event)"
          @edit="emit('edit', $event)"
          @move-file="
            (folder, documentId) => emit('moveFile', folder, documentId)
          "
          @open="emit('open', $event)"
        />
      </div>
    </ScrollWrapper>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ScrollWrapper } from '@pksep/yui';
import FileFolderCard from './FileFolderCard.vue';
import type {
  IFileFolderEmit,
  IFileFolderListProps
} from './interfaces/file-folder';

const props = withDefaults(defineProps<IFileFolderListProps>(), {
  dataTestid: 'FileFolderList'
});
const emit = defineEmits<IFileFolderEmit>();
const rootFolders = computed(() =>
  props.folders.filter(folder => folder.parent_id === null)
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
</style>
