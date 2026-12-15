<template>
  <div
    class="file-image-list"
    :aria-busy="props.isLoading || props.isPaginating"
    :data-testid="props.dataTestid"
  >
    <div v-if="props.isLoading" ref="gridElement" class="file-image-list__grid">
      <YSkeleton
        v-for="item in columnCount"
        :key="item"
        class="file-image-list__skeleton"
        :data-testid="`${props.dataTestid}-Skeleton`"
      />
    </div>

    <template v-else>
      <div
        v-if="props.files.length"
        ref="gridElement"
        class="file-image-list__grid file-image-list__grid_virtual"
        :style="virtualGridStyle"
      >
        <FileImageCard
          v-for="item in virtualItems"
          :key="item.slot"
          :data-file-virtual-index="item.index"
          :data-testid="`${props.dataTestid}-Card${item.file.id}`"
          :draggable="props.canMoveFiles"
          :file="item.file"
          :model-value="item.file.id != null && selected.has(item.file.id)"
          :style="item.style"
          @accessories="emit('action', 'accessories', item.file)"
          @archive="emit('action', 'archive', item.file)"
          @assign="emit('action', 'assign', item.file)"
          @edit="emit('action', 'edit', item.file)"
          @move="emit('action', 'move', item.file)"
          @open="emit('action', 'open', item.file)"
          @remove-from-folder="emit('action', 'removeFromFolder', item.file)"
          @update:model-value="setSelected(item.file, $event)"
        />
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
        :style="{
          gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`
        }"
      >
        <YSkeleton
          v-for="item in columnCount"
          :key="item"
          class="file-image-list__skeleton"
          :data-testid="`${props.dataTestid}-PaginationSkeleton`"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onUnmounted,
  toRef,
  useTemplateRef,
  watch
} from 'vue';
import { IconNameEnum } from '@pksep/yui';
import FileImageCard from './FileImageCard.vue';
import { useGridColumnCount } from './extenstions/use-grid-column-count';
import { useVirtualFileGrid } from './extenstions/use-virtual-file-grid';
import type { IFileImageCardFile } from './interfaces/file-image-card';
import type {
  IFileGridPaginationAnchor,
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

const gridElement = useTemplateRef<HTMLDivElement>('gridElement');
const columnCount = useGridColumnCount(gridElement);
const {
  items: virtualItems,
  gridStyle: virtualGridStyle,
  visibleRange,
  restoreScrollPosition
} = useVirtualFileGrid(
  toRef(props, 'files'),
  gridElement,
  columnCount,
  computed(() => props.rowOffset ?? 0)
);
const paginationSentinel = useTemplateRef<HTMLDivElement>('paginationSentinel');
let paginationObserver: IntersectionObserver | null = null;
let paginationAnchor: IFileGridPaginationAnchor | null = null;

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

/** Сохраняет положение окна при добавлении файлов, компенсируя только якорь браузера. */
watch(
  [() => props.isPaginating, () => props.isLoading, () => props.isErrorFetch],
  async ([isPaginating, isLoading, isError], _, onCleanup): Promise<void> => {
    // Ошибка и новая выборка не должны переносить старую позицию в другой список.
    if (isLoading || isError) {
      paginationAnchor = null;
      return;
    }

    if (isPaginating) {
      const lastFile = props.files.at(-1);

      if (!paginationAnchor && lastFile)
        paginationAnchor = {
          count: props.files.length,
          lastFileKey: lastFile.id ?? lastFile.path
        };

      return;
    }

    const anchor = paginationAnchor;
    paginationAnchor = null;

    if (!anchor || props.files.length <= anchor.count) return;

    const lastPreviousFile = props.files[anchor.count - 1];

    if ((lastPreviousFile.id ?? lastPreviousFile.path) !== anchor.lastFileKey)
      return;

    // До изменения DOM читаем актуальную позицию, включая прокрутку во время запроса.
    const scrollTop = window.scrollY;
    let cancelled = false;

    onCleanup((): void => {
      cancelled = true;
    });

    await nextTick();

    // Смена выборки или уход со страницы отменяет отложенную коррекцию.
    if (!cancelled) restoreScrollPosition(scrollTop);
  },
  { flush: 'pre' }
);

watch(
  [paginationSentinel, canLoadMore, () => props.files.length],
  observePagination,
  { flush: 'post' }
);

/** Передаёт видимые индексы для подгрузки вытесненных файлов сверху. */
watch(
  visibleRange,
  (range): void => {
    if (props.rowOffset === undefined || props.isLoading || !range.end) return;

    emit('visibleRange', range);
  },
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
  /* Нижний skeleton не должен становиться якорем браузера при росте сетки. */
  overflow-anchor: none;
}

.file-image-list__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(170px, 100%), 1fr));
  gap: 10px;
  align-items: start;
}

.file-image-list__grid_virtual {
  position: relative;
  overflow-anchor: none;
}

.file-image-list__grid_virtual :deep(.file-image-card) {
  position: absolute;
  inset-inline: 0;
  contain: layout paint;
  overflow-clip-margin: 4px;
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

.file-image-list__message {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 20px 0;
  color: var(--text-secondary);
  min-height: 120px;
  flex-direction: column;
}

.file-image-list .file-image-list__pagination {
  display: grid;
  grid-auto-flow: column;
  align-items: start;
  gap: 10px;
  width: 100%;
  padding: 20px 0;
}

.file-image-list__message_empty {
  box-sizing: border-box;
  padding: 12px 0;
  color: var(--text-disabled);
  text-align: center;
}
</style>
