<template>
  <div
    class="file-image-list"
    :aria-busy="props.isLoading || props.isPaginating"
    :data-testid="props.dataTestid"
  >
    <ScrollWrapper
      ref="scrollWrapper"
      class="file-image-list__scroll"
      :data-testid="`${props.dataTestid}-ScrollWrapper`"
      @unmount-scroll="handleScroll"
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

        <div v-else-if="props.hasMore" class="file-image-list__pagination">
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
    </ScrollWrapper>
  </div>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { IconNameEnum, ScrollWrapper } from '@pksep/yui';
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
const scrollWrapperRef =
  useTemplateRef<InstanceType<typeof ScrollWrapper>>('scrollWrapper');
const gridRef = useTemplateRef<HTMLDivElement>('grid');
const virtualGrid = useFileImageVirtualGrid({
  files: computed(() => props.files),
  scrollElement: computed(() => scrollWrapperRef.value?.slotRef ?? null),
  gridElement: gridRef
});
const {
  rows,
  gridStyle,
  holdDragRow,
  releaseDragRow,
  holdFocusRow,
  releaseFocusRow
} = virtualGrid;

/** Сохраняет штатную пагинацию независимо от окна видимых карточек. */
const handleScroll = (event: Event): void => {
  virtualGrid.handleScroll();
  emit('scroll', event);
};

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
  overflow: hidden;
  padding: 15px;
  border-radius: 15px;
  background: var(--surface-overlay);
}

.file-image-list .file-image-list__scroll {
  --scroll-slot-border: transparent;
  --scroll-border-radius: 0;
  --scroll-track-margin-top: 0px;
  max-height: var(--file-image-list-max-height, calc(100vh - 380px));
  min-width: 0;
}

.file-image-list__scroll :deep(.scroll-wrapper__horizont-wrapper) {
  min-width: 0;
}

.file-image-list__scroll :deep(.scroll-wrapper__slot) {
  overscroll-behavior: contain;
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
  /* Учитываем рамку ScrollWrapper, чтобы пустое состояние не создавало скролл. */
  min-height: max(
    0px,
    calc(var(--file-image-list-max-height, calc(100vh - 380px)) - 2px)
  );
  color: var(--text-disabled);
  text-align: center;
}
</style>
