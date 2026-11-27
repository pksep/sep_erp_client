<template>
  <article
    class="file-folder-card"
    :aria-busy="props.isCreating || props.isMovingFile || undefined"
    :class="{
      'file-folder-card_drop-target': isDragOver && canReceiveFile,
      'file-folder-card_dragging': isDragging
    }"
    :data-testid="props.dataTestid"
    :draggable="canDragFolder"
    @dragend="endDrag"
    @dragenter="dragOver"
    @dragleave="dragLeave"
    @dragover="dragOver"
    @dragstart="startDrag"
    @drop="dropCard"
  >
    <button
      class="file-folder-card__open"
      type="button"
      :aria-label="`Открыть папку ${props.folder.name}`"
      :data-testid="`${props.dataTestid}-Open`"
      :disabled="props.isCreating"
      @click="emit('open', props.folder)"
    >
      <YIcon :height="90" :name="IconNameEnum.folderLarge" :width="90" />
    </button>
    <span
      ref="nameElement"
      class="file-folder-card__name"
      tabindex="0"
      :data-testid="`${props.dataTestid}-Name`"
      :title="isTruncated ? props.folder.name : undefined"
      @mouseenter="updateOverflow"
      >{{ props.folder.name }}</span
    >
    <div class="file-folder-card__footer">
      <span>{{
        props.isCreating
          ? 'Создание…'
          : props.isMovingFile
            ? 'Перенос…'
            : filesLabel
      }}</span>
      <YPopover :is-show="isMenuOpen" @close="closeMenu">
        <template #trigger>
          <button
            ref="menuButton"
            aria-haspopup="menu"
            aria-label="Действия с папкой"
            class="file-folder-card__menu-button"
            type="button"
            :aria-expanded="isMenuOpen"
            :data-testid="`${props.dataTestid}-MenuButton`"
            :disabled="props.isCreating"
            @click.stop="toggleMenu"
            @keydown.esc.stop.prevent="closeAndFocus"
          >
            <YIcon :height="16" :name="IconNameEnum.moreVertical" :width="16" />
          </button>
        </template>
        <div
          ref="menuElement"
          class="file-folder-card__menu"
          role="menu"
          @keydown.esc.stop.prevent="closeAndFocus"
        >
          <button
            role="menuitem"
            type="button"
            :data-testid="`${props.dataTestid}-Share`"
            @click="share"
          >
            <YIcon
              :height="16"
              :name="IconNameEnum.externalLink"
              :width="16"
            />Поделиться
          </button>
          <button
            v-if="props.folder.can_edit"
            v-permission-disabled="{
              resource: 'files.library',
              action: 'update'
            }"
            role="menuitem"
            type="button"
            :data-testid="`${props.dataTestid}-Edit`"
            @click="handleAction('edit')"
          >
            <YIcon
              :height="16"
              :name="IconNameEnum.editing"
              :width="16"
            />Редактирование
          </button>
          <button
            v-if="props.folder.can_edit"
            v-permission-disabled="{
              resource: 'files.library',
              action: 'archive'
            }"
            role="menuitem"
            type="button"
            :data-testid="`${props.dataTestid}-Archive`"
            @click="handleAction('archive')"
          >
            <YIcon :height="16" :name="IconNameEnum.archive" :width="16" />{{
              props.folder.ban ? 'Вернуть из архива' : 'В архив'
            }}
          </button>
        </div>
      </YPopover>
    </div>
  </article>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  useTemplateRef,
  watch
} from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IconNameEnum } from '@pksep/yui';
import { observeElementResize } from '@/utils/observers/shared-element-observers';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import { useFileCardMenu } from './extenstions/use-file-card-menu';
import {
  FILE_CARD_DRAG_TYPE,
  FOLDER_CARD_DRAG_TYPE,
  readFileDragId,
  readFolderDragId
} from './extenstions/file-drag';
import type {
  IFileFolderEmit,
  IFileFolderProps,
  TFileFolderAction
} from './interfaces/file-folder';

const props = withDefaults(defineProps<IFileFolderProps>(), {
  dataTestid: 'FileFolderCard',
  canMoveFolders: true
});
const emit = defineEmits<IFileFolderEmit>();
const route = useRoute();
const router = useRouter();
const nameElement = useTemplateRef('nameElement');
const menuElement = useTemplateRef('menuElement');
const menuButton = useTemplateRef('menuButton');
const isTruncated = ref(false);
let stopNameResize: (() => void) | undefined;
const { isMenuOpen } = useFileCardMenu();
const isDragOver = ref(false);
const isDragging = ref(false);
const canDragFolder = computed((): boolean =>
  Boolean(
    props.canReceiveFiles &&
      props.canMoveFolders &&
      props.folder.can_edit &&
      !props.folder.ban &&
      !props.isCreating &&
      !props.isMovingFile
  )
);
const canReceiveFile = computed((): boolean =>
  Boolean(
    props.canReceiveFiles &&
      !props.folder.ban &&
      !props.isMovingFile &&
      !props.isCreating
  )
);

/** Доступная папка принимает файлы; перенос папок сохраняет проверку владения. */
const canReceiveCard = (transfer: DataTransfer | null): boolean => {
  if (transfer?.types.includes(FOLDER_CARD_DRAG_TYPE))
    return canDragFolder.value && props.draggingFolderId !== props.folder.id;

  return Boolean(
    transfer?.types.includes(FILE_CARD_DRAG_TYPE) && canReceiveFile.value
  );
};

/** Переносит карточку папки целиком с отдельным от файлов типом данных. */
const startDrag = (event: DragEvent): void => {
  if (!canDragFolder.value || !event.dataTransfer) {
    event.preventDefault();
    return;
  }

  closeMenu();
  event.dataTransfer.clearData();
  event.dataTransfer.setData(FOLDER_CARD_DRAG_TYPE, String(props.folder.id));
  event.dataTransfer.effectAllowed = 'move';
  const card = event.currentTarget;
  if (card instanceof HTMLElement) {
    const bounds = card.getBoundingClientRect();
    event.dataTransfer.setDragImage(
      card,
      event.clientX - bounds.left,
      event.clientY - bounds.top
    );
  }
  isDragging.value = true;
  emit('dragFolder', props.folder.id);
};

/** Отмена и успешное завершение одинаково снимают состояние переноса. */
const endDrag = (): void => {
  isDragging.value = false;
  emit('dragFolder', null);
  clearDropTarget();
};

/** Подсвечивает доступную папку только для внутреннего переноса карточки ERP. */
const dragOver = (event: DragEvent): void => {
  if (
    !event.dataTransfer?.types.some(type =>
      [FILE_CARD_DRAG_TYPE, FOLDER_CARD_DRAG_TYPE].includes(type)
    )
  )
    return;

  event.preventDefault();
  event.stopPropagation();
  const allowed = canReceiveCard(event.dataTransfer);
  event.dataTransfer.dropEffect = allowed ? 'move' : 'none';
  isDragOver.value = allowed;
};

/** Не сбрасывает подсветку при переходе между иконкой и названием внутри папки. */
const dragLeave = (event: DragEvent): void => {
  if (
    event.relatedTarget instanceof Node &&
    event.currentTarget instanceof Node &&
    event.currentTarget.contains(event.relatedTarget)
  )
    return;

  clearDropTarget();
};

/** Снимает подсветку при завершении или отмене переноса. */
const clearDropTarget = (): void => {
  isDragOver.value = false;
};

/** Передаёт валидный ID владельцу списка; файлы с компьютера остаются загрузчику. */
const dropCard = (event: DragEvent): void => {
  clearDropTarget();
  if (!event.dataTransfer || !canReceiveCard(event.dataTransfer)) return;

  event.preventDefault();
  event.stopPropagation();
  if (event.dataTransfer.types.includes(FOLDER_CARD_DRAG_TYPE)) {
    const sourceId = readFolderDragId(event.dataTransfer);
    if (sourceId !== null && sourceId !== props.folder.id)
      emit('moveFolder', props.folder, sourceId);
    return;
  }
  const documentId = readFileDragId(event.dataTransfer);

  if (documentId !== null) emit('moveFile', props.folder, documentId);
};
const filesLabel = computed((): string => {
  const count = props.folder.files_count;
  const last = count % 10;
  const suffix =
    count % 100 >= 11 && count % 100 <= 14
      ? 'файлов'
      : last === 1
        ? 'файл'
        : last >= 2 && last <= 4
          ? 'файла'
          : 'файлов';

  return `${count} ${suffix}`;
});

/** Показывает подсказку только при фактическом обрезании одной строки. */
const updateOverflow = (): void => {
  const element = nameElement.value;
  isTruncated.value = Boolean(
    element && element.scrollWidth > element.clientWidth
  );
};

/** Закрывает меню после выбора действия или клика снаружи. */
const closeMenu = (): void => {
  isMenuOpen.value = false;
};

/** Возвращает фокус на кнопку после Escape. */
const closeAndFocus = (): void => {
  closeMenu();
  menuButton.value?.focus();
};

/** Открывает меню и делает первое действие доступным с клавиатуры. */
const toggleMenu = async (): Promise<void> => {
  isMenuOpen.value = !isMenuOpen.value;
  if (!isMenuOpen.value) return;

  await nextTick();

  // Фокус остаётся у нового меню, если эта карточка уже успела закрыться.
  if (isMenuOpen.value)
    menuElement.value?.querySelector<HTMLButtonElement>('button')?.focus();
};

/** Передаёт изменение владельцу списка, сохраняя карточку презентационной. */
const handleAction = (action: TFileFolderAction): void => {
  closeMenu();
  emit(action, props.folder);
};

/** Копирует ссылку ERP: сервер проверит доступ после входа. */
const share = async (): Promise<void> => {
  closeMenu();
  const location = router.resolve({
    path: route.path,
    query: { folderId: String(props.folder.id) }
  });

  await copyToClipboard(
    new URL(location.href, window.location.origin).href,
    'Ссылка на папку',
    'скопирована',
    { successType: 's' }
  );
};

watch(() => props.folder.name, updateOverflow, { flush: 'post' });
watch(canReceiveFile, clearDropTarget);
onMounted(async (): Promise<void> => {
  window.addEventListener('dragend', clearDropTarget);
  // Папки разделяют наблюдатель размеров с названиями файлов.
  if (nameElement.value)
    stopNameResize = observeElementResize(nameElement.value, updateOverflow);

  await document.fonts?.ready;
  updateOverflow();
});

onUnmounted((): void => {
  if (isDragging.value) emit('dragFolder', null);
  window.removeEventListener('dragend', clearDropTarget);
  stopNameResize?.();
});
</script>

<style scoped>
.file-folder-card[draggable='true'],
.file-folder-card[draggable='true'] .file-folder-card__open {
  cursor: grab;
  user-select: none;
}
.file-folder-card_dragging {
  opacity: 0.5;
}

.file-folder-card {
  box-sizing: border-box;
  width: 140px;
  max-width: 100%;
  min-width: 0;
  height: 141px;
  padding: 4px 5px;
  border-radius: 5px;
  color: var(--text-primary);
  transition: background-color 0.2s ease;
}
.file-folder-card:hover,
.file-folder-card:focus-within {
  background: var(--action-secondary-hover-bg);
}

.file-folder-card_drop-target {
  outline: 2px solid var(--border-hover);
  outline-offset: -2px;
  background: var(--action-secondary-hover-bg);
}
.file-folder-card__open {
  display: flex;
  align-items: center;
  width: 100%;
  height: 90px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #77a6ff;
  cursor: pointer;
}
.file-folder-card__name {
  display: block;
  font-size: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-folder-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--text-secondary);
}
.file-folder-card__footer > span {
  font-size: 12px;
}
.file-folder-card__menu-button {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  width: 20px;
  height: 24px;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.file-folder-card__menu {
  display: grid;
  gap: 2px;
  padding: 5px;
  min-width: 150px;
}
.file-folder-card__menu button {
  display: flex;
  gap: 5px;
  align-items: center;
  padding: 5px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-primary);
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s ease;
}
.file-folder-card__menu button:hover {
  background: var(--action-secondary-hover-bg);
}
.file-folder-card button:focus-visible,
.file-folder-card__name:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: 2px;
}
.file-folder-card__menu button:disabled {
  opacity: 0.5;
  cursor: default;
}

@media (prefers-reduced-motion: reduce) {
  .file-folder-card,
  .file-folder-card__menu button {
    transition: none;
  }
}
</style>
