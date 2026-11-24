<template>
  <div
    class="file-image-list"
    :aria-busy="props.isLoading || props.isPaginating"
    :data-testid="props.dataTestid"
  >
    <div v-if="props.isLoading" class="file-image-list__grid">
      <YSkeleton
        v-for="item in 8"
        :key="item"
        class="file-image-list__skeleton"
        :data-testid="`${props.dataTestid}-Skeleton`"
      />
    </div>

    <template v-else>
      <div
        v-if="props.files.length"
        ref="grid"
        class="file-image-list__grid file-image-list__grid_virtual"
        :style="gridStyle"
        @dragend.capture="releaseDragRow"
        @focusout="releaseFocusRow"
      >
        <div
          v-for="row in rows"
          :key="row.index"
          class="file-image-list__row"
          :style="row.style"
          @dragstart.capture="holdDragRow(row.index)"
          @focusin="holdFocusRow(row.index)"
        >
          <FileImageCard
            v-for="file in row.files"
            :key="file.id"
            :data-testid="`${props.dataTestid}-Card${file.id}`"
            :draggable="props.canMoveFiles"
            :file="file"
            :model-value="file.id != null && selected.has(file.id)"
            @accessories="emit('action', 'accessories', file)"
            @archive="emit('action', 'archive', file)"
            @assign="emit('action', 'assign', file)"
            @edit="emit('action', 'edit', file)"
            @move="emit('action', 'move', file)"
            @open="emit('action', 'open', file)"
            @remove-from-folder="emit('action', 'removeFromFolder', file)"
            @update:model-value="setSelected(file, $event)"
          />
        </div>
      </div>

      <div
        v-else-if="!props.isErrorFetch"
        class="file-image-list__message"
        role="status"
        :class="{ 'file-image-list__message_empty': !props.isFiltered }"
        :data-testid="`${props.dataTestid}-Empty`"
      >
        <template v-if="!props.isFiltered">
          <YIcon
            aria-hidden="true"
            :data-testid="`${props.dataTestid}-EmptyIcon`"
            :height="35"
            :name="IconNameEnum.file"
            :width="35"
          />
          <span>Нажмите «Создать»<br />и загрузите файл</span>
        </template>
        <template v-else>Файлы не найдены</template>
      </div>

      <div
        v-if="props.isErrorFetch"
        class="file-image-list__message"
        role="alert"
        :data-testid="`${props.dataTestid}-Error`"
      >
        <span>Не удалось загрузить файлы</span>
        <YButton
          size="small"
          :data-testid="`${props.dataTestid}-Refresh`"
          @click="emit('refresh')"
        >
          Повторить
        </YButton>
      </div>

      <div
        v-else-if="props.hasMore"
        ref="paginationSentinel"
        class="file-image-list__pagination"
        :data-testid="`${props.dataTestid}-PaginationSentinel`"
      >
        <YSkeleton class="file-image-list__skeleton" />
        <YSkeleton class="file-image-list__skeleton" />
        <YSkeleton class="file-image-list__skeleton" />
        <YSkeleton class="file-image-list__skeleton" />
        <YSkeleton class="file-image-list__skeleton" /><YSkeleton
          class="file-image-list__skeleton"
        />
        <YSkeleton class="file-image-list__skeleton" />
        <YSkeleton class="file-image-list__skeleton" />
        <YSkeleton class="file-image-list__skeleton" />
        <YSkeleton class="file-image-list__skeleton" /><YSkeleton
          class="file-image-list__skeleton"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, useTemplateRef, watch } from 'vue';
import { IconNameEnum } from '@pksep/yui';
import FileImageCard from './FileImageCard.vue';
import { useFileImageVirtualGrid } from './extenstions/use-file-image-virtual-grid';
import type { IFileImageCardFile } from './interfaces/file-image-card';
import type {
  IFileImageListEmit,
  IFileImageListProps
} from './interfaces/file-image-list';

const props = withDefaults(defineProps<IFileImageListProps>(), {
  dataTestid: 'FileImageList',
  isLoading: false,
  isPaginating: false,
  isErrorFetch: false,
  isFiltered: false,
  hasMore: false
});
const emit = defineEmits<IFileImageListEmit>();
const selected = defineModel<Set<number>>({ required: true });
const gridRef = useTemplateRef<HTMLDivElement>('grid');
const {
  rows,
  gridStyle,
  holdDragRow,
  releaseDragRow,
  holdFocusRow,
  releaseFocusRow
} = useFileImageVirtualGrid({
  files: computed(() => props.files),
  gridElement: gridRef
});

const paginationSentinel = useTemplateRef<HTMLDivElement>('paginationSentinel');
let paginationObserver: IntersectionObserver | null = null;

/** Останавливает автоматическую догрузку на время запроса, после ошибки и в конце списка. */
const canLoadMore = computed(
  (): boolean =>
    props.hasMore &&
    !props.isLoading &&
    !props.isPaginating &&
    !props.isErrorFetch
);

/** Наблюдает за концом сетки в области просмотра всей страницы. */
const observePagination = (): void => {
  paginationObserver?.disconnect();
  paginationObserver = null;

  const element = paginationSentinel.value;

  if (!element || !canLoadMore.value) return;

  const observer = new IntersectionObserver(
    entries => {
      // Уведомления старого наблюдателя не должны повторять уже начатую загрузку.
      if (
        paginationObserver !== observer ||
        !canLoadMore.value ||
        !entries.some(entry => entry.target === element && entry.isIntersecting)
      )
        return;

      observer.disconnect();
      paginationObserver = null;
      emit('loadMore');
    },
    { root: null, rootMargin: '0px 0px 200px 0px' }
  );

  paginationObserver = observer;
  observer.observe(element);
};

watch(
  [paginationSentinel, canLoadMore, () => props.files.length],
  observePagination,
  { flush: 'post' }
);

onUnmounted((): void => {
  // Уход со страницы прекращает наблюдение и автоматические запросы.
  paginationObserver?.disconnect();
  paginationObserver = null;
});

/** Сохраняет выбор по id, чтобы обновление моделей не сбрасывало чекбоксы. */
const setSelected = (file: IFileImageCardFile, value: boolean): void => {
  // Документ без серверного id нельзя включить в набор выбранных файлов.
  if (file.id == null) return;

  const ids = new Set(selected.value);

  if (value) ids.add(file.id);
  else ids.delete(file.id);

  // Новая коллекция синхронизирует выбор с владельцем списка через v-model.
  selected.value = ids;
};
</script>

<style scoped>
.file-image-list {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 15px;
  border-radius: 15px;
  background: var(--surface-overlay);
}

.file-image-list__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(170px, 100%), 1fr));
  gap: 12px 10px;
  align-items: start;
}

.file-image-list__grid_virtual {
  position: relative;
  display: block;
}

.file-image-list__row {
  position: absolute;
  top: 0;
  inset-inline: 0;
  display: grid;
  grid-template-columns: repeat(var(--file-image-grid-columns), minmax(0, 1fr));
  column-gap: 10px;
  align-items: start;
}

.file-image-list :deep(.file-image-card) {
  width: 100%;
  border: 0;
}

.file-image-list :deep(.file-image-card__preview) {
  box-sizing: border-box;
  border: 1px solid var(--border-table);
  border-radius: 5px;
}

.file-image-list :deep(.file-image-card__open) {
  border-radius: 4px;
}

.file-image-list .file-image-list__skeleton {
  width: 100%;
  height: 190px;
  border-radius: 5px;
}

.file-image-list__message,
.file-image-list__pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 20px 0;
  color: var(--text-secondary);
}

.file-image-list__message {
  min-height: 120px;
  flex-direction: column;
}

.file-image-list__message_empty {
  box-sizing: border-box;
  padding: 12px 0;
  color: var(--text-disabled);
  text-align: center;
}
</style>
