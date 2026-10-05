<template>
  <div
    class="tiptap-editor"
    :class="{
      'tiptap-editor--readonly': !editable,
      'tiptap-editor--media-slider': props.mediaSlider
    }"
    :data-testid="dataTestid"
    @click="handleEditorMediaClick"
    @dragleave="onDragLeave"
    @dragover.prevent="onDragOver"
    @drop.prevent="onDrop"
  >
    <ContentEditorFormattingToolbar v-if="editable" :editor="editor || null" />

    <EditorContent
      class="tiptap-editor__content"
      :data-testid="`${dataTestid}-Content`"
      :editor="editor"
    />

    <!-- Drag overlay -->
    <div v-if="isDragOver" class="tiptap-editor__drop-overlay">
      <div class="tiptap-editor__drop-text">
        <svg fill="none" height="24" viewBox="0 0 24 24" width="24">
          <path
            d="M21 15V19C21 20.1 20.1 21 19 21H5C3.9 21 3 20.1 3 19V15"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
          />
          <polyline
            points="17,8 12,3 7,8"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
          />
          <line
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
            x1="12"
            x2="12"
            y1="3"
            y2="15"
          />
        </svg>
        <span>Перетащите файл сюда</span>
      </div>
    </div>

    <!-- Slash-меню -->
    <ContentEditorSlashMenu
      v-if="slashMenu.visible"
      v-model:active-index="slashMenu.activeIndex"
      :items="filteredSlashItems"
      :position-style="slashMenu.style"
      @select="executeSlashItemByIndex"
    />

    <div
      v-if="tableToolbar.visible"
      ref="tableToolbarRef"
      aria-label="Управление таблицей"
      class="tiptap-editor__table-toolbar"
      role="group"
      :style="tableToolbar.style"
      @mousedown.prevent
    >
      <template v-for="(action, index) in tableToolbarActions" :key="action.id">
        <div
          v-if="
            index > 0 && tableToolbarActions[index - 1].group !== action.group
          "
          class="tiptap-editor__table-toolbar-divider"
        />
        <button
          class="tiptap-editor__table-toolbar-button"
          data-tour-id="TiptapEditor-Button-Deistvie1-1"
          type="button"
          :aria-label="action.label"
          :title="action.label"
          @click="runTableToolbarAction(action.command)"
        >
          <span v-html="action.icon" aria-hidden="true" />
        </button>
      </template>
    </div>

    <input
      ref="fileInputRef"
      class="tiptap-editor__file-input"
      data-tour-id="TiptapEditor-Field-Pole1-1"
      type="file"
      multiple
      @change="onFileSelected"
    />

    <Teleport to="body">
      <YSliderModal
        v-if="props.mediaSlider && mediaSliderItems.length"
        :data-testid="`${dataTestid}-MediaSlider`"
        :default-index="activeMediaIndex"
        :items="mediaSliderItems"
        :open="isMediaSliderOpen"
        @close="closeMediaSlider"
      />
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  reactive,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount
} from 'vue';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { TableKit } from '@tiptap/extension-table';
import Collaboration from '@tiptap/extension-collaboration';
import CollaborationCaret from '@tiptap/extension-collaboration-caret';
import {
  ContentEditorFormattingToolbar,
  ContentEditorSlashMenu
} from '@pksep/yui';
import type { IContentEditorSlashMenuItem } from '@pksep/yui';

import Image from '@tiptap/extension-image';
import FileAttachment from './FileAttachmentNode';
import type {
  ITiptapEditorProps,
  ITiptapMediaSliderItem
} from './interface/tiptap-editor.interface';

defineOptions({ name: 'TiptapEditor' });

const props = withDefaults(defineProps<ITiptapEditorProps>(), {
  emitModelSync: true,
  modelValue: '',
  placeholder: 'Описание задачи',
  editable: true,
  dataTestid: 'TiptapEditor',
  uploadFn: undefined,
  lazyImages: false,
  collaboration: null,
  mediaSlider: false
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'uploading-change', value: boolean): void;
}>();

// === Refs ===
const fileInputRef = ref<HTMLInputElement | null>(null);
const tableToolbarRef = ref<HTMLDivElement | null>(null);
const isDragOver = ref(false);
const isMediaSliderOpen = ref(false);
const activeMediaIndex = ref(0);
const mediaSliderItems = ref<ITiptapMediaSliderItem[]>([]);
let activeUploadBatches = 0;

/** Возвращает понятное имя изображения для заголовка слайдера. */
const getEditorImageName = (image: HTMLImageElement): string => {
  // Alt содержит исходное имя файла для изображений, загруженных через редактор.
  if (image.alt.trim()) return image.alt.trim();

  try {
    // Для старых изображений восстанавливаем имя из последнего сегмента URL.
    const pathname = new URL(image.currentSrc || image.src).pathname;
    const fileName = pathname.split('/').filter(Boolean).pop();
    return fileName ? decodeURIComponent(fileName) : 'Изображение';
  } catch {
    // Некорректный или относительный URL не должен блокировать просмотр файла.
    return 'Изображение';
  }
};

/** Открывает изображения описания задачи в слайдере sep-yui. */
const handleEditorMediaClick = (event: MouseEvent): void => {
  // В остальных потребителях редактора стандартное поведение клика сохраняется.
  if (!props.mediaSlider) return;

  const clickedImage = event.target;
  // Клики по тексту, таблицам и файловым карточкам не относятся к медиапросмотру.
  if (!(clickedImage instanceof HTMLImageElement)) return;

  const editorRoot = clickedImage.closest('.tiptap');
  // Просматриваем только изображения из текущего экземпляра редактора.
  if (!editorRoot) return;

  const images = Array.from(
    editorRoot.querySelectorAll<HTMLImageElement>('img[src]')
  );
  const selectedIndex = images.indexOf(clickedImage);
  if (selectedIndex === -1) return;

  // Абсолютный src гарантирует корректную загрузку в модальном слайдере.
  mediaSliderItems.value = images.map(image => ({
    path: image.currentSrc || image.src,
    name: getEditorImageName(image)
  }));
  activeMediaIndex.value = selectedIndex;
  isMediaSliderOpen.value = true;
};

/** Закрывает медиаслайдер, не закрывая редактор и модалку задачи. */
const closeMediaSlider = (): void => {
  // Состояние текста и текущего выделения редактора не изменяется.
  isMediaSliderOpen.value = false;
};

type TableToolbarCommand =
  | 'addRowBefore'
  | 'addRowAfter'
  | 'addColumnBefore'
  | 'addColumnAfter'
  | 'deleteRow'
  | 'deleteColumn'
  | 'deleteTable';

interface TableToolbarAction {
  id: string;
  label: string;
  icon: string;
  group: 'row' | 'column' | 'delete';
  command: TableToolbarCommand;
}

/**
 * Оборачивает SVG-команды действия с таблицей в общий контейнер иконки.
 */
const createTableToolbarIcon = (content: string): string =>
  `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;

const tableToolbarAddMarker = '<path d="M15.5 3.75H19M17.25 2V5.5"/>';
const tableToolbarDeleteMarker = '<path d="M15.5 3.75H19"/>';

const tableToolbarActions: TableToolbarAction[] = [
  {
    id: 'row-before',
    label: 'Добавить строку сверху',
    icon: createTableToolbarIcon(
      '<path d="M10 18V2.5M5.75 6.75L10 2.5L14.25 6.75"/>' +
        tableToolbarAddMarker
    ),
    group: 'row',
    command: 'addRowBefore'
  },
  {
    id: 'row-after',
    label: 'Добавить строку снизу',
    icon: createTableToolbarIcon(
      '<path d="M10 2V17.5M5.75 13.25L10 17.5L14.25 13.25"/>' +
        tableToolbarAddMarker
    ),
    group: 'row',
    command: 'addRowAfter'
  },
  {
    id: 'column-before',
    label: 'Добавить колонку слева',
    icon: createTableToolbarIcon(
      '<path d="M18 10H2.5M6.75 5.75L2.5 10L6.75 14.25"/>' +
        tableToolbarAddMarker
    ),
    group: 'column',
    command: 'addColumnBefore'
  },
  {
    id: 'column-after',
    label: 'Добавить колонку справа',
    icon: createTableToolbarIcon(
      '<path d="M2 10H17.5M13.25 5.75L17.5 10L13.25 14.25"/>' +
        tableToolbarAddMarker
    ),
    group: 'column',
    command: 'addColumnAfter'
  },
  {
    id: 'delete-row',
    label: 'Удалить строку',
    icon: createTableToolbarIcon(
      '<path d="M10 17.75V2.25M5.75 6.5L10 2.25L14.25 6.5M5.75 13.5L10 17.75L14.25 13.5"/>' +
        tableToolbarDeleteMarker
    ),
    group: 'delete',
    command: 'deleteRow'
  },
  {
    id: 'delete-column',
    label: 'Удалить колонку',
    icon: createTableToolbarIcon(
      '<path d="M17.75 10H2.25M6.5 5.75L2.25 10L6.5 14.25M13.5 5.75L17.75 10L13.5 14.25"/>' +
        tableToolbarDeleteMarker
    ),
    group: 'delete',
    command: 'deleteColumn'
  },
  {
    id: 'delete-table',
    label: 'Удалить таблицу',
    icon: createTableToolbarIcon(
      '<path d="M2.5 6.5H17.5V17.5H2.5V6.5ZM2.5 10.25H17.5M7.5 6.5V17.5M12.5 6.5V17.5"/>' +
        tableToolbarDeleteMarker
    ),
    group: 'delete',
    command: 'deleteTable'
  }
];

const tableToolbar = reactive({
  visible: false,
  style: {
    top: '0px',
    left: '0px',
    visibility: 'hidden'
  } as Record<string, string>
});

let tableToolbarAnimationFrameId: number | null = null;

// ==========================================================================
// Slash-меню — определяется ДО useEditor (используется в onUpdate/handleKeyDown)
// ==========================================================================
interface SlashItem extends IContentEditorSlashMenuItem {
  action: () => void;
}

const slashMenu = reactive({
  visible: false,
  style: { top: '0px', left: '0px' } as Record<string, string>,
  query: '',
  activeIndex: 0,
  slashPos: null as number | null
});

const SLASH_MENU_MAX_WIDTH_PX = 280;
const SLASH_MENU_VIEWPORT_GAP_PX = 8;
const SLASH_MENU_ITEM_HEIGHT_PX = 36;
const SLASH_MENU_VERTICAL_PADDING_PX = 16;

/** Закрывает меню команд и очищает контекст введённого slash-запроса. */
const closeSlashMenu = (): void => {
  // Сброс позиции исключает перехват Enter после перемещения курсора.
  slashMenu.visible = false;
  slashMenu.query = '';
  slashMenu.slashPos = null;
};

/** Возвращает запрос после `/`, только если курсор всё ещё находится рядом с ним. */
const getActiveSlashQuery = (): string | null => {
  // Без открытого редактора и сохранённой позиции валидировать меню невозможно.
  if (!editor.value || slashMenu.slashPos === null) return null;

  const { doc, selection } = editor.value.state;
  const { $from, empty, from } = selection;

  // Меню относится только к одному курсору внутри текущего текстового блока.
  if (!empty || from <= slashMenu.slashPos) return null;
  if (slashMenu.slashPos < $from.start() || slashMenu.slashPos >= $from.end()) {
    return null;
  }

  const slash = doc.textBetween(
    slashMenu.slashPos,
    slashMenu.slashPos + 1,
    '',
    ''
  );
  if (slash !== '/') return null;

  const query = doc.textBetween(slashMenu.slashPos + 1, from, '\n', '\n');

  // Пробел, новый slash или inline-объект заканчивает ввод команды.
  if (/[\s/\uFFFC]/u.test(query)) return null;

  return query;
};

/** Обрабатывает клавиши только для актуального открытого slash-меню. */
const handleSlashKeydown = (event: KeyboardEvent): boolean => {
  if (!slashMenu.visible) return false;

  // Если курсор ушёл от slash-запроса, возвращаем Enter штатному редактору.
  const query = getActiveSlashQuery();
  if (query === null) {
    closeSlashMenu();
    return false;
  }

  slashMenu.query = query;
  const items = filteredSlashItems.value;
  if (!items.length) {
    closeSlashMenu();
    return false;
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    slashMenu.activeIndex = (slashMenu.activeIndex + 1) % items.length;
    return true;
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    slashMenu.activeIndex =
      (slashMenu.activeIndex - 1 + items.length) % items.length;
    return true;
  }
  if (
    event.key === 'Enter' &&
    !event.shiftKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    event.preventDefault();
    if (items[slashMenu.activeIndex]) {
      executeSlashItem(items[slashMenu.activeIndex]);
    }
    return true;
  }
  if (event.key === 'Escape') {
    event.preventDefault();
    closeSlashMenu();
    return true;
  }
  return false;
};

// ==========================================================================
// Файлы — определяется ДО useEditor (используется в handleDrop/handlePaste)
// ==========================================================================
const isImageType = (type: string) => type.startsWith('image/');

/** Возвращает постоянный URL файла после обязательной загрузки в хранилище. */
const getFileUrl = async (file: File): Promise<string> => {
  if (!props.uploadFn) {
    throw new Error('Загрузка файлов в облачное хранилище не настроена');
  }

  return props.uploadFn(file);
};

const triggerFileInput = () => {
  fileInputRef.value?.click();
};

// handleFiles ссылается на editor — но вызывается лениво (callback),
// editor.value гарантированно доступен к моменту вызова.
const handleFiles = async (files: File[]) => {
  if (!editor.value || !files.length) return;

  activeUploadBatches += 1;
  emit('uploading-change', true);

  try {
    for (const file of files) {
      try {
        const url = await getFileUrl(file);

        if (isImageType(file.type)) {
          editor.value
            .chain()
            .focus()
            .setImage({ src: url, alt: file.name })
            .run();
        } else {
          (editor.value.chain().focus() as any)
            .setFileAttachment({
              src: url,
              fileName: file.name,
              fileSize: file.size,
              mimeType: file.type
            })
            .run();
        }
      } catch {
        // Ошибку показывает владелец uploadFn; временную ссылку в документ не вставляем.
      }
    }
  } finally {
    activeUploadBatches = Math.max(0, activeUploadBatches - 1);
    emit('uploading-change', activeUploadBatches > 0);
  }
};

// Slash-элементы (используют editor и triggerFileInput — оба lazy)
const slashItems: SlashItem[] = [
  {
    id: 'file',
    label: 'Прикрепить файл',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M21.44 11.05L12.25 20.24C11.12 21.37 9.58 22 7.97 22C6.36 22 4.82 21.37 3.69 20.24C2.56 19.11 1.93 17.57 1.93 15.96C1.93 14.35 2.56 12.81 3.69 11.68L12.88 2.49C13.64 1.73 14.67 1.3 15.74 1.3C16.81 1.3 17.84 1.73 18.6 2.49C19.36 3.25 19.79 4.28 19.79 5.35C19.79 6.42 19.36 7.45 18.6 8.21L9.41 17.4C9.03 17.78 8.52 17.99 7.98 17.99C7.44 17.99 6.93 17.78 6.55 17.4C6.17 17.02 5.96 16.51 5.96 15.97C5.96 15.43 6.17 14.92 6.55 14.54L15.74 5.35" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    action: () => triggerFileInput()
  },
  {
    id: 'image',
    label: 'Изображение',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.5"/><circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M21 15L16 10L5 21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    action: () => {
      if (fileInputRef.value) {
        fileInputRef.value.accept = 'image/*';
        fileInputRef.value.click();
        setTimeout(() => {
          if (fileInputRef.value) fileInputRef.value.accept = '';
        }, 500);
      }
    }
  },
  {
    id: 'heading',
    label: 'Заголовок',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 12H20M4 6V18M20 6V18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    action: () => {
      (editor.value?.chain().focus() as any).toggleHeading({ level: 2 }).run();
    }
  },
  {
    id: 'bullet',
    label: 'Список',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><line x1="9" y1="6" x2="20" y2="6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><line x1="9" y1="12" x2="20" y2="12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><line x1="9" y1="18" x2="20" y2="18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="5" cy="6" r="1" fill="currentColor"/><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="5" cy="18" r="1" fill="currentColor"/></svg>',
    action: () => {
      (editor.value?.chain().focus() as any).toggleBulletList().run();
    }
  },
  {
    id: 'ordered',
    label: 'Нумерованный список',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><line x1="10" y1="6" x2="20" y2="6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><line x1="10" y1="12" x2="20" y2="12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><line x1="10" y1="18" x2="20" y2="18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><text x="4" y="8" font-size="8" fill="currentColor" font-weight="600">1</text><text x="4" y="14" font-size="8" fill="currentColor" font-weight="600">2</text><text x="4" y="20" font-size="8" fill="currentColor" font-weight="600">3</text></svg>',
    action: () => {
      (editor.value?.chain().focus() as any).toggleOrderedList().run();
    }
  },
  {
    id: 'code-block',
    label: 'Блок кода',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M8 8L4 12L8 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 8L20 12L16 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 5L10 19" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    action: () => {
      (editor.value?.chain().focus() as any).toggleCodeBlock().run();
    }
  },
  {
    id: 'horizontal-rule',
    label: 'Разделительная линия',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 12H20" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    action: () => {
      editor.value?.chain().focus().setHorizontalRule().run();
    }
  },
  {
    id: 'table',
    label: 'Таблица',
    icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M3 10H21M9 4V20M15 4V20" stroke="currentColor" stroke-width="1.5"/></svg>',
    action: () => {
      editor.value
        ?.chain()
        .focus()
        .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
        .run();
    }
  }
];

const filteredSlashItems = computed(() => {
  if (!slashMenu.query) return slashItems;
  const q = slashMenu.query.toLowerCase();
  return slashItems.filter(item => item.label.toLowerCase().includes(q));
});

/** Открывает меню рядом с курсором и удерживает его внутри viewport. */
const openSlashMenu = (slashPos: number): void => {
  // Координаты Tiptap приходят относительно окна, а меню позиционируется в редакторе.
  if (!editor.value) return;
  const view = editor.value.view;
  const { from } = view.state.selection;
  const coords = view.coordsAtPos(from);
  const editorEl = view.dom.closest('.tiptap-editor');
  if (editorEl) {
    const rect = editorEl.getBoundingClientRect();
    const menuHeight =
      slashItems.length * SLASH_MENU_ITEM_HEIGHT_PX +
      SLASH_MENU_VERTICAL_PADDING_PX;
    const viewportLeft = Math.min(
      Math.max(coords.left, SLASH_MENU_VIEWPORT_GAP_PX),
      Math.max(
        SLASH_MENU_VIEWPORT_GAP_PX,
        window.innerWidth - SLASH_MENU_MAX_WIDTH_PX - SLASH_MENU_VIEWPORT_GAP_PX
      )
    );
    const shouldOpenAbove =
      coords.bottom + menuHeight + SLASH_MENU_VIEWPORT_GAP_PX >
        window.innerHeight &&
      coords.top - menuHeight >= SLASH_MENU_VIEWPORT_GAP_PX;

    slashMenu.style = {
      top: `${
        (shouldOpenAbove ? coords.top - menuHeight : coords.bottom + 4) -
        rect.top
      }px`,
      left: `${viewportLeft - rect.left}px`
    };
  }
  slashMenu.visible = true;
  slashMenu.activeIndex = 0;
  slashMenu.slashPos = slashPos;
};

const deleteSlashQuery = () => {
  if (!editor.value || slashMenu.slashPos === null) return;
  const { from } = editor.value.state.selection;
  editor.value
    .chain()
    .deleteRange({ from: slashMenu.slashPos, to: from })
    .run();
};

const executeSlashItem = (item: SlashItem) => {
  deleteSlashQuery();
  closeSlashMenu();
  item.action();
};

/**
 * Выполняет выбранную команду slash-меню по её текущему индексу.
 */
const executeSlashItemByIndex = (index: number) => {
  const item = filteredSlashItems.value[index];

  if (item) {
    executeSlashItem(item);
  }
};

/** Проверяет текущий текстовый блок и синхронизирует состояние slash-меню. */
const checkSlashTrigger = (): void => {
  // Проверка выполняется после транзакции, когда slash уже находится в документе.
  if (!editor.value) return;
  const { state } = editor.value;
  const { $from, empty, from } = state.selection;

  if (slashMenu.visible && slashMenu.slashPos !== null) {
    const query = getActiveSlashQuery();

    if (query === null) {
      closeSlashMenu();
      return;
    }

    slashMenu.query = query;
    if (!filteredSlashItems.value.length) closeSlashMenu();
    return;
  }

  // Открываем меню только для одиночного курсора внутри редактируемого блока.
  if (!empty) return;
  const textBefore = $from.parent.textBetween(
    0,
    $from.parentOffset,
    '\n',
    '\n'
  );

  if (textBefore.endsWith('/')) {
    const charBeforeSlash =
      textBefore.length > 1 ? textBefore[textBefore.length - 2] : '';

    // Slash-команда доступна в начале строки и после любого пробельного символа.
    if (!charBeforeSlash || /\s/u.test(charBeforeSlash)) {
      openSlashMenu(from - 1);
    }
  }
};

/**
 * Возвращает DOM-ячейку таблицы, содержащую текущее выделение редактора.
 */
const getActiveTableCell = (): HTMLElement | null => {
  if (!editor.value) {
    return null;
  }

  const { node } = editor.value.view.domAtPos(
    editor.value.state.selection.from
  );
  const element = node instanceof Element ? node : node.parentElement;

  return element?.closest<HTMLElement>('td, th') ?? null;
};

/**
 * Размещает панель действий рядом с активной ячейкой в пределах viewport.
 */
const positionTableToolbar = () => {
  const cell = getActiveTableCell();
  const toolbar = tableToolbarRef.value;

  if (!cell || !toolbar) {
    tableToolbar.visible = false;
    return;
  }

  const cellRect = cell.getBoundingClientRect();
  const toolbarRect = toolbar.getBoundingClientRect();
  const viewportPadding = 8;
  const gap = 8;

  if (
    cellRect.bottom < 0 ||
    cellRect.top > window.innerHeight ||
    cellRect.right < 0 ||
    cellRect.left > window.innerWidth
  ) {
    tableToolbar.visible = false;
    return;
  }

  const desiredLeft =
    cellRect.left + cellRect.width / 2 - toolbarRect.width / 2;
  const left = Math.min(
    Math.max(desiredLeft, viewportPadding),
    window.innerWidth - toolbarRect.width - viewportPadding
  );
  const topAbove = cellRect.top - toolbarRect.height - gap;
  const top =
    topAbove >= viewportPadding
      ? topAbove
      : Math.min(
          cellRect.bottom + gap,
          window.innerHeight - toolbarRect.height - viewportPadding
        );

  tableToolbar.style = {
    top: `${Math.max(top, viewportPadding)}px`,
    left: `${Math.max(left, viewportPadding)}px`,
    visibility: 'visible'
  };
};

/**
 * Синхронизирует видимость и позицию панели с состоянием редактора.
 */
const updateTableToolbar = () => {
  const currentEditor = editor.value;

  if (!currentEditor || !props.editable || !currentEditor.isActive('table')) {
    tableToolbar.visible = false;
    return;
  }

  tableToolbar.visible = true;
  tableToolbar.style.visibility = 'hidden';

  void nextTick(() => {
    if (tableToolbarAnimationFrameId !== null) {
      cancelAnimationFrame(tableToolbarAnimationFrameId);
    }

    tableToolbarAnimationFrameId = requestAnimationFrame(() => {
      tableToolbarAnimationFrameId = null;
      positionTableToolbar();
    });
  });
};

/**
 * Выполняет структурную команду таблицы и обновляет плавающую панель.
 */
const runTableToolbarAction = (command: TableToolbarCommand) => {
  const currentEditor = editor.value;

  if (!currentEditor) {
    return;
  }

  const chain = currentEditor.chain().focus();

  switch (command) {
    case 'addRowBefore':
      chain.addRowBefore().run();
      break;
    case 'addRowAfter':
      chain.addRowAfter().run();
      break;
    case 'addColumnBefore':
      chain.addColumnBefore().run();
      break;
    case 'addColumnAfter':
      chain.addColumnAfter().run();
      break;
    case 'deleteRow':
      chain.deleteRow().run();
      break;
    case 'deleteColumn':
      chain.deleteColumn().run();
      break;
    case 'deleteTable':
      chain.deleteTable().run();
      break;
    default:
      break;
  }

  updateTableToolbar();
};

/**
 * Перепозиционирует открытую панель при прокрутке или изменении viewport.
 */
const handleTableToolbarViewportChange = () => {
  if (tableToolbar.visible) {
    updateTableToolbar();
  }
};

const TASK_EDITOR_TAB_SIZE = 4;
const TASK_EDITOR_TAB_INDENT = '\u00A0'.repeat(TASK_EDITOR_TAB_SIZE);

/**
 * Обрабатывает Tab в обычном текстовом блоке, не перехватывая структурные блоки.
 */
const handleTextTab = (event: KeyboardEvent): boolean => {
  // Остальные клавиши и Shift+Tab остаются штатным обработчикам Tiptap и браузера.
  if (event.key !== 'Tab' || event.shiftKey || !editor.value) {
    return false;
  }

  // Списки, таблицы и блоки кода имеют собственную семантику табуляции.
  const usesStructuredTab = ['listItem', 'table', 'codeBlock'].some(nodeName =>
    editor.value?.isActive(nodeName)
  );
  if (usesStructuredTab) {
    return false;
  }

  // Нетекстовые узлы не должны получать пробельный отступ или терять фокус принудительно.
  if (!editor.value.state.selection.$from.parent.isTextblock) {
    return false;
  }

  // Блокируем переход фокуса и вставляем HTML-устойчивый отступ без удаления выделения.
  event.preventDefault();
  return editor.value.commands.command(({ state, tr, dispatch }) => {
    if (dispatch) {
      tr.insertText(TASK_EDITOR_TAB_INDENT, state.selection.from);
    }

    return true;
  });
};

// ==========================================================================
// Editor (все callback-функции определены выше — hoisting OK)
// ==========================================================================
const editor = useEditor({
  // В collaborative-режиме начальное содержимое уже находится внутри Y.Doc.
  content: props.collaboration ? undefined : props.modelValue,
  editable: props.editable,
  extensions: [
    StarterKit.configure({
      // Collaboration ведёт собственную общую историю и не должна дублировать UndoRedo.
      ...(props.collaboration ? { undoRedo: false } : {}),
      // Link входит в StarterKit — настраиваем через configure
      codeBlock: {
        enableTabIndentation: true,
        tabSize: TASK_EDITOR_TAB_SIZE
      }
    }),
    Placeholder.configure({ placeholder: props.placeholder }),
    Image.configure({
      allowBase64: true,
      inline: false,
      // Опциональный режим не меняет существующие экраны, пока владелец редактора явно его не включит.
      HTMLAttributes: props.lazyImages
        ? { loading: 'lazy', decoding: 'async' }
        : {}
    }),
    TableKit,
    FileAttachment,
    ...(props.collaboration
      ? [
          Collaboration.configure({
            document: props.collaboration.document
          }),
          CollaborationCaret.configure({
            provider: props.collaboration.provider,
            user: props.collaboration.user
          })
        ]
      : [])
  ],
  onUpdate: () => {
    if (editor.value) {
      emit('update:modelValue', editor.value.getHTML());
    }
    checkSlashTrigger();
    updateTableToolbar();
  },
  onSelectionUpdate: () => {
    // Перемещение курсора немедленно закрывает меню от старого slash-запроса.
    if (slashMenu.visible) checkSlashTrigger();
    updateTableToolbar();
  },
  onFocus: () => {
    updateTableToolbar();
  },
  onBlur: () => {
    setTimeout(() => {
      closeSlashMenu();

      if (!editor.value?.isFocused) {
        tableToolbar.visible = false;
      }
    }, 200);
  },
  editorProps: {
    handleDrop: (view, event) => {
      if (!event.dataTransfer?.files?.length) return false;
      event.preventDefault();
      handleFiles(Array.from(event.dataTransfer.files));
      isDragOver.value = false;
      return true;
    },
    handlePaste: (view, event) => {
      const files = Array.from(event.clipboardData?.files || []);
      if (!files.length) return false;
      event.preventDefault();
      handleFiles(files);
      return true;
    },
    handleKeyDown: (_view, event) => {
      // Slash-меню получает приоритет, затем Tab обрабатывается по контексту блока.
      return handleSlashKeydown(event) || handleTextTab(event);
    }
  }
});

// ==========================================================================
// Event handlers
// ==========================================================================
const onFileSelected = (event: Event) => {
  const input = event.target as HTMLInputElement;
  if (input.files?.length) {
    handleFiles(Array.from(input.files));
    input.value = '';
  }
};

const onDragOver = (e: DragEvent) => {
  if (!props.editable) return;
  if (e.dataTransfer?.types?.includes('Files')) {
    isDragOver.value = true;
  }
};

const onDragLeave = (e: DragEvent) => {
  const related = e.relatedTarget as HTMLElement | null;
  const current = e.currentTarget as HTMLElement;
  if (related && current.contains(related)) return;
  isDragOver.value = false;
};

const onDrop = () => {
  isDragOver.value = false;
};

// Watches
watch(
  () => props.modelValue,
  val => {
    // Yjs сам применяет удалённые транзакции; setContent здесь создал бы дубликаты.
    if (props.collaboration) return;
    if (editor.value && editor.value.getHTML() !== val) {
      editor.value.commands.setContent(val || '', {
        emitUpdate: props.emitModelSync
      });
    }
  }
);

watch(
  () => props.editable,
  val => {
    editor.value?.setEditable(val);
    updateTableToolbar();
  }
);

onMounted(() => {
  window.addEventListener('resize', handleTableToolbarViewportChange);
  document.addEventListener('scroll', handleTableToolbarViewportChange, true);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleTableToolbarViewportChange);
  document.removeEventListener(
    'scroll',
    handleTableToolbarViewportChange,
    true
  );

  if (tableToolbarAnimationFrameId !== null) {
    cancelAnimationFrame(tableToolbarAnimationFrameId);
  }

  editor.value?.destroy();
});
</script>

<style scoped>
/* === Контейнер === */
.tiptap-editor {
  --collaboration-highlight-bg: #d6e4ff;
  --collaboration-label-bg: var(--tag-blue-bg, #d6e4ff);
  --collaboration-label-color: #181818;
  --collaboration-selection-color: #181818;

  position: relative;
  width: 100%;
  min-height: 120px;
  display: flex;
  flex-direction: column;
}

.tiptap-editor--readonly {
  pointer-events: none;
  opacity: 0.7;
}

/* === Контент === */
.tiptap-editor__content {
  flex: 1;
}

.tiptap-editor__content :deep(.tiptap) {
  outline: none;
  padding: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-primary);
  min-height: 100px;
}

.tiptap-editor__content :deep(.tiptap p) {
  margin: 0;
}

.tiptap-editor__content :deep(.tiptap p.is-editor-empty:first-child::before) {
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
  color: var(--text-disabled);
}

/* Удалённый курсор виден только в явно включённой совместной сессии. */
.tiptap-editor__content :deep(.collaboration-carets__caret) {
  position: relative;
  margin-right: -1px;
  margin-left: -1px;
  border-right: 1px solid currentColor;
  border-left: 1px solid currentColor;
  border-color: var(--collaboration-highlight-bg) !important;
  pointer-events: none;
  word-break: normal;
}

/* Локальное и удалённое выделение используют единый фон вторичных действий. */
.tiptap-editor__content :deep(.tiptap *::selection),
.tiptap-editor__content :deep(.ProseMirror-yjs-selection),
.tiptap-editor__content :deep(.ProseMirror-yjs-selection *) {
  background: var(--collaboration-highlight-bg) !important;
  color: var(--collaboration-selection-color) !important;
}

.tiptap-editor__content :deep(.collaboration-carets__label) {
  position: absolute;
  top: -1.4em;
  left: -1px;
  padding: 2px 5px;
  border-radius: 3px 3px 3px 0;
  background: var(--collaboration-label-bg) !important;
  color: var(--collaboration-label-color) !important;
  font-size: 12px;
  font-style: normal;
  font-weight: 600;
  line-height: 16px;
  user-select: none;
  white-space: nowrap;
}

.tiptap-editor__content :deep(.collaboration-carets__label::selection) {
  background: transparent;
}

.tiptap-editor__content :deep(.tiptap code) {
  font-family: 'SFMono-Regular', 'Consolas', 'Liberation Mono', 'Menlo',
    monospace;
  font-size: 0.92em;
  background: var(--surface-input-primary, #d6e4ff);
  color: var(--text-brand, #548cf6);
  border-radius: 6px;
  padding: 2px 6px;
}

.tiptap-editor__content :deep(.tiptap pre) {
  margin: 10px 0;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--surface-input-secondary, #f8f9fd);
  border: 1px solid var(--border-table, #e7e7e7);
  overflow-x: auto;
}

.tiptap-editor__content :deep(.tiptap pre code) {
  display: block;
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: var(--text-primary, #333);
  font-size: 13px;
  line-height: 1.6;
}

/* Изображения в редакторе */
.tiptap-editor__content :deep(.tiptap img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 8px 0;
  cursor: default;
}

.tiptap-editor--media-slider .tiptap-editor__content :deep(.tiptap img) {
  cursor: pointer;
}

.tiptap-editor__content :deep(.tiptap hr) {
  margin: 16px 0;
  border: none;
  border-top: 1px solid var(--border-table, #e7e7e7);
}

.tiptap-editor__content :deep(.tiptap .tableWrapper) {
  margin: 12px 0;
  overflow-x: auto;
}

.tiptap-editor__content :deep(.tiptap table) {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.tiptap-editor__content :deep(.tiptap th),
.tiptap-editor__content :deep(.tiptap td) {
  position: relative;
  min-width: 80px;
  padding: 8px 10px;
  border: 1px solid var(--border-table, #e7e7e7);
  vertical-align: top;
}

.tiptap-editor__content :deep(.tiptap th) {
  background: var(--blue10, #eef4ff);
  color: var(--text-primary, #333);
  font-weight: 600;
  text-align: left;
}

.tiptap-editor__content :deep(.tiptap .selectedCell::after) {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: rgb(84 140 246 / 12%);
  content: '';
  pointer-events: none;
}

.tiptap-editor__table-toolbar {
  position: fixed;
  z-index: 70;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid var(--border-table, #e7e7e7);
  border-radius: 999px;
  background: var(--white, #fff);
  box-shadow: 0 4px 14px rgb(28 38 53 / 12%);
}

.tiptap-editor__table-toolbar-divider {
  width: 1px;
  height: 18px;
  background: var(--border-table, #e7e7e7);
}

.tiptap-editor__table-toolbar-button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 4px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary, var(--text-secondary));
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.tiptap-editor__table-toolbar-button > span {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
}

.tiptap-editor__table-toolbar-button :deep(svg) {
  display: block;
  width: 20px;
  height: 20px;
}

.tiptap-editor__table-toolbar-button:hover,
.tiptap-editor__table-toolbar-button:focus-visible {
  background: var(--blue10, #eef4ff);
  color: var(--primary-pressed-color, #3d6dcc);
}

.tiptap-editor__table-toolbar-button:focus-visible {
  outline: 2px solid var(--primary-active, #548cf6);
  outline-offset: 2px;
}

.tiptap-editor__file-input {
  display: none;
}

/* === Drag & Drop Overlay === */
.tiptap-editor__drop-overlay {
  position: absolute;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(84, 140, 246, 0.06);
  border: 2px dashed var(--text-brand, #548cf6);
  border-radius: 8px;
  pointer-events: none;
}

.tiptap-editor__drop-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: var(--text-brand, #548cf6);
  font-size: 13px;
  font-weight: 600;
}
</style>

<style>
.theme-dark .tiptap-editor {
  --collaboration-highlight-bg: var(--action-secondary-hover-bg, #767f9d);
}

.theme-dark .tiptap-editor__content .tiptap a {
  color: var(--text-link, #77a6ff);
  text-decoration-color: currentcolor;
}

.theme-dark .tiptap-editor__content .tiptap a:visited {
  color: var(--action-primary-bg, #9cbeff);
}
</style>
