<template>
  <div
    v-if="props.isLoading || levelFolders.length"
    class="file-folder-list"
    data-tour-id="BaseFile-Folders"
    :aria-busy="props.isLoading"
    :data-testid="props.dataTestid"
  >
    <div :id="gridId" ref="gridElement" class="file-folder-list__items">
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
          v-for="folder in displayedFolders"
          :key="folder.id"
          :can-move-folders="props.canMoveFolders"
          :can-receive-files="props.canReceiveFiles"
          :data-testid="`${props.dataTestid}-Card${folder.id}`"
          :dragging-folder-id="draggingFolderId"
          :folder="folder"
          :is-creating="folder.id < 0"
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
    <button
      v-if="hasOverflow && !props.isLoading"
      class="file-folder-list__toggle"
      type="button"
      :aria-controls="gridId"
      :aria-expanded="isExpanded"
      :aria-label="isExpanded ? 'Свернуть папки' : 'Показать все папки'"
      :data-testid="`${props.dataTestid}-Toggle`"
      :title="isExpanded ? 'Свернуть папки' : 'Показать все папки'"
      @click="toggleExpanded"
    >
      <YIcon
        aria-hidden="true"
        class="file-folder-list__toggle-icon"
        :class="{ 'file-folder-list__toggle-icon_expanded': isExpanded }"
        :height="18"
        :name="IconNameEnum.chevronRight"
        :width="18"
      />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId, useTemplateRef, watch } from 'vue';
import { IconNameEnum } from '@pksep/yui';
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
const gridId = useId();
const columnCount = useGridColumnCount(gridElement);
const draggingFolderId = ref<number | null>(null);
const isExpanded = ref(false);

/** Защищает текущий уровень от корневых папок и более глубоких потомков. */
const levelFolders = computed((): IFileFolder[] =>
  props.folders.filter(folder => folder.parent_id === (props.parentId ?? null))
);

/** Кнопка нужна только при наличии папок за пределами первой строки. */
const hasOverflow = computed(
  (): boolean => levelFolders.value.length > columnCount.value
);

/** Скрытые строки не создают карточки, меню и доступные с клавиатуры кнопки. */
const displayedFolders = computed((): IFileFolder[] =>
  isExpanded.value
    ? levelFolders.value
    : levelFolders.value.slice(0, columnCount.value)
);

/** Раскрывает текущий уровень папок или возвращает одну строку. */
const toggleExpanded = (): void => {
  // Оба состояния используют прежние карточки и их действия с папками.
  isExpanded.value = !isExpanded.value;
};

watch(
  [() => props.parentId, hasOverflow],
  ([parentId, overflow], [previousParentId]): void => {
    // Новый уровень и список, целиком помещающийся в строку, начинают со свёрнутого вида.
    if (parentId !== previousParentId || !overflow) isExpanded.value = false;
  }
);
</script>

<style scoped>
.file-folder-list {
  position: relative;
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

.file-folder-list__toggle {
  position: absolute;
  top: 15px;
  right: 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid var(--border-table);
  border-radius: 50%;
  background: var(--surface-overlay);
  color: var(--text-primary);
  cursor: pointer;
}

.file-folder-list__toggle:hover {
  background: var(--action-secondary-hover-bg);
}

.file-folder-list__toggle:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: 2px;
}

.file-folder-list__toggle-icon_expanded {
  transform: rotate(90deg);
}

/* Сохраняем размеры карточек и высоту блока до получения списка папок. */
.file-folder-list .file-folder-list__skeleton {
  width: 140px;
  max-width: 100%;
  height: 141px;
}
</style>
