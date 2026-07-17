<template>
  <div
    class="tiptap-editor"
    :class="{ 'tiptap-editor--readonly': !editable }"
    :data-testid="dataTestid"
    @dragleave="onDragLeave"
    @dragover.prevent="onDragOver"
    @drop.prevent="onDrop"
  >
    <!-- Bubble Menu (появляется при выделении) -->
    <div
      v-if="showBubble"
      ref="bubbleMenuRef"
      class="tiptap-editor__bubble-menu"
      :data-testid="`${dataTestid}-BubbleMenu`"
      :style="bubbleStyle"
    >
      <button
        class="tiptap-editor__bubble-btn"
        :class="{ 'tiptap-editor__bubble-btn--active': isActive('bold') }"
        :data-testid="`${dataTestid}-Bold`"
        @mousedown.prevent="toggleMark('bold')"
      >
        <strong>B</strong>
      </button>
      <button
        class="tiptap-editor__bubble-btn"
        :class="{ 'tiptap-editor__bubble-btn--active': isActive('italic') }"
        :data-testid="`${dataTestid}-Italic`"
        @mousedown.prevent="toggleMark('italic')"
      >
        <em>I</em>
      </button>
      <button
        class="tiptap-editor__bubble-btn"
        :class="{ 'tiptap-editor__bubble-btn--active': isActive('strike') }"
        :data-testid="`${dataTestid}-Strike`"
        @mousedown.prevent="toggleMark('strike')"
      >
        <s>S</s>
      </button>
      <button
        class="tiptap-editor__bubble-btn tiptap-editor__bubble-btn--code"
        :class="{ 'tiptap-editor__bubble-btn--active': isActive('code') }"
        :data-testid="`${dataTestid}-Code`"
        @mousedown.prevent="toggleMark('code')"
      >
        &lt;/&gt;
      </button>
      <span class="tiptap-editor__bubble-divider" />
      <button
        class="tiptap-editor__bubble-btn"
        :class="{ 'tiptap-editor__bubble-btn--active': isActive('bulletList') }"
        :data-testid="`${dataTestid}-BulletList`"
        @mousedown.prevent="toggleList('bulletList')"
      >
        •
      </button>
      <button
        class="tiptap-editor__bubble-btn"
        :class="{
          'tiptap-editor__bubble-btn--active': isActive('orderedList')
        }"
        :data-testid="`${dataTestid}-OrderedList`"
        @mousedown.prevent="toggleList('orderedList')"
      >
        1.
      </button>
    </div>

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
    <div
      v-if="slashMenu.visible"
      class="tiptap-editor__slash-menu"
      :style="slashMenu.style"
    >
      <button
        v-for="(item, i) in filteredSlashItems"
        :key="item.id"
        class="tiptap-editor__slash-item"
        :class="{
          'tiptap-editor__slash-item--active': slashMenu.activeIndex === i
        }"
        @mousedown.prevent="executeSlashItem(item)"
        @mouseenter="slashMenu.activeIndex = i"
      >
        <span v-html="item.icon" class="tiptap-editor__slash-icon" />
        <span class="tiptap-editor__slash-label">{{ item.label }}</span>
      </button>
      <div v-if="!filteredSlashItems.length" class="tiptap-editor__slash-empty">
        Нет результатов
      </div>
    </div>

    <input
      ref="fileInputRef"
      class="tiptap-editor__file-input"
      type="file"
      multiple
      @change="onFileSelected"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';

import Image from '@tiptap/extension-image';
import FileAttachment from './FileAttachmentNode';

defineOptions({ name: 'TiptapEditor' });

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    placeholder?: string;
    editable?: boolean;
    dataTestid?: string;
    /** Функция загрузки файла на сервер. Возвращает URL. Если не передана — используется base64. */
    uploadFn?: (file: File) => Promise<string>;
  }>(),
  {
    modelValue: '',
    placeholder: 'Описание задачи',
    editable: true,
    dataTestid: 'TiptapEditor',
    uploadFn: undefined
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

// === Refs ===
const showBubble = ref(false);
const bubbleStyle = ref({ top: '0px', left: '0px' });
const bubbleMenuRef = ref<HTMLElement | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);
const isDragOver = ref(false);

// ==========================================================================
// Slash-меню — определяется ДО useEditor (используется в onUpdate/handleKeyDown)
// ==========================================================================
interface SlashItem {
  id: string;
  label: string;
  icon: string;
  action: () => void;
}

const slashMenu = reactive({
  visible: false,
  style: { top: '0px', left: '0px' } as Record<string, string>,
  query: '',
  activeIndex: 0,
  slashPos: null as number | null
});

const closeSlashMenu = () => {
  slashMenu.visible = false;
  slashMenu.query = '';
  slashMenu.slashPos = null;
};

// handleSlashKeydown — вызывается из editorProps.handleKeyDown
const handleSlashKeydown = (event: KeyboardEvent): boolean => {
  if (!slashMenu.visible) return false;

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    const items = filteredSlashItems.value;
    if (items.length)
      slashMenu.activeIndex = (slashMenu.activeIndex + 1) % items.length;
    return true;
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    const items = filteredSlashItems.value;
    if (items.length)
      slashMenu.activeIndex =
        (slashMenu.activeIndex - 1 + items.length) % items.length;
    return true;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    const items = filteredSlashItems.value;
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

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const getFileUrl = async (file: File): Promise<string> => {
  if (props.uploadFn) {
    return props.uploadFn(file);
  }
  if (isImageType(file.type)) {
    return fileToBase64(file);
  }
  return URL.createObjectURL(file);
};

const triggerFileInput = () => {
  fileInputRef.value?.click();
};

// handleFiles ссылается на editor — но вызывается лениво (callback),
// editor.value гарантированно доступен к моменту вызова.
const handleFiles = async (files: File[]) => {
  if (!editor.value) return;

  for (const file of files) {
    const url = await getFileUrl(file);

    if (isImageType(file.type)) {
      editor.value.chain().focus().setImage({ src: url, alt: file.name }).run();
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
  }
];

const filteredSlashItems = computed(() => {
  if (!slashMenu.query) return slashItems;
  const q = slashMenu.query.toLowerCase();
  return slashItems.filter(item => item.label.toLowerCase().includes(q));
});

const openSlashMenu = () => {
  if (!editor.value) return;
  const view = editor.value.view;
  const { from } = view.state.selection;
  const coords = view.coordsAtPos(from);
  const editorEl = view.dom.closest('.tiptap-editor');
  if (editorEl) {
    const rect = editorEl.getBoundingClientRect();
    slashMenu.style = {
      top: `${coords.bottom - rect.top + 4}px`,
      left: `${coords.left - rect.left}px`
    };
  }
  slashMenu.visible = true;
  slashMenu.activeIndex = 0;
  slashMenu.slashPos = from - 1;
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

const checkSlashTrigger = () => {
  if (!editor.value) return;
  const { state } = editor.value;
  const { from } = state.selection;
  const textBefore = state.doc.textBetween(Math.max(0, from - 20), from, '\n');

  if (slashMenu.visible && slashMenu.slashPos !== null) {
    const queryStart = slashMenu.slashPos + 1;
    if (from >= queryStart) {
      slashMenu.query = state.doc.textBetween(queryStart, from, '');
    }
    const charAtSlash =
      from > slashMenu.slashPos
        ? state.doc.textBetween(slashMenu.slashPos, slashMenu.slashPos + 1, '')
        : '';
    if (charAtSlash !== '/') {
      closeSlashMenu();
    }
    return;
  }

  if (textBefore.endsWith('/')) {
    const charBeforeSlash =
      textBefore.length > 1 ? textBefore[textBefore.length - 2] : '';
    if (
      !charBeforeSlash ||
      charBeforeSlash === ' ' ||
      charBeforeSlash === '\n'
    ) {
      openSlashMenu();
    }
  }
};

// ==========================================================================
// Editor (все callback-функции определены выше — hoisting OK)
// ==========================================================================
const editor = useEditor({
  content: props.modelValue,
  editable: props.editable,
  extensions: [
    StarterKit.configure({
      // Link входит в StarterKit — настраиваем через configure
    }),
    Placeholder.configure({ placeholder: props.placeholder }),
    Image.configure({ allowBase64: true, inline: false }),
    FileAttachment
  ],
  onUpdate: () => {
    if (editor.value) {
      emit('update:modelValue', editor.value.getHTML());
    }
    checkSlashTrigger();
  },
  onSelectionUpdate: ({ editor: ed }) => {
    const { from, to } = ed.state.selection;
    if (from === to) {
      showBubble.value = false;
      return;
    }
    const view = ed.view;
    const coords = view.coordsAtPos(from);
    const editorEl = view.dom.closest('.tiptap-editor');
    if (editorEl) {
      const editorRect = editorEl.getBoundingClientRect();
      bubbleStyle.value = {
        top: `${coords.top - editorRect.top - 44}px`,
        left: `${coords.left - editorRect.left}px`
      };
    }
    showBubble.value = true;
  },
  onBlur: () => {
    setTimeout(() => {
      showBubble.value = false;
      closeSlashMenu();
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
      return handleSlashKeydown(event);
    }
  }
});

// ==========================================================================
// Bubble menu & toggle helpers (используют editor — он уже определён)
// ==========================================================================
const isActive = (name: string) => editor.value?.isActive(name) ?? false;

const toggleMark = (mark: string) => {
  if (!editor.value) return;
  const cmd =
    mark === 'bold'
      ? 'toggleBold'
      : mark === 'italic'
        ? 'toggleItalic'
        : mark === 'strike'
          ? 'toggleStrike'
          : mark === 'code'
            ? 'toggleCode'
            : null;
  if (cmd) {
    (editor.value.chain().focus() as any)[cmd]().run();
  }
};

const toggleList = (list: string) => {
  if (!editor.value) return;
  const cmd = list === 'bulletList' ? 'toggleBulletList' : 'toggleOrderedList';
  (editor.value.chain().focus() as any)[cmd]().run();
};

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
    if (editor.value && editor.value.getHTML() !== val) {
      editor.value.commands.setContent(val || '');
    }
  }
);

watch(
  () => props.editable,
  val => {
    editor.value?.setEditable(val);
  }
);

onBeforeUnmount(() => {
  editor.value?.destroy();
});
</script>

<style scoped>
/* === Контейнер === */
.tiptap-editor {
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
  color: var(--text-black);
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
  color: #b8b8b8;
}

.tiptap-editor__content :deep(.tiptap code) {
  font-family: 'SFMono-Regular', 'Consolas', 'Liberation Mono', 'Menlo',
    monospace;
  font-size: 0.92em;
  background: var(--primary-background, #d6e4ff);
  color: var(--primary-active, #548cf6);
  border-radius: 6px;
  padding: 2px 6px;
}

.tiptap-editor__content :deep(.tiptap pre) {
  margin: 10px 0;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--background-light-color, #f8f9fd);
  border: 1px solid var(--border-table, #e7e7e7);
  overflow-x: auto;
}

.tiptap-editor__content :deep(.tiptap pre code) {
  display: block;
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: var(--text-black, #333);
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

/* === Bubble Menu === */
.tiptap-editor__bubble-menu {
  position: absolute;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 6px;
  background: var(--surface-overlay, #fff);
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.tiptap-editor__bubble-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: 4px;
  font-size: 14px;
  color: var(--text-black);
  transition:
    background 0.1s,
    color 0.1s;
}

.tiptap-editor__bubble-btn--code {
  font-family: 'SFMono-Regular', 'Consolas', 'Liberation Mono', 'Menlo',
    monospace;
  font-size: 11px;
  font-weight: 700;
}

.tiptap-editor__bubble-btn:hover {
  background: var(--primary-hoverLight, #f2f7ff);
}

.tiptap-editor__bubble-btn--active {
  background: var(--primary-background, #d6e4ff);
  color: var(--primary-color);
}

.tiptap-editor__bubble-divider {
  width: 1px;
  height: 16px;
  background: var(--border-table, #e8e8e8);
  margin: 0 4px;
}

/* === Slash-меню === */
.tiptap-editor__slash-menu {
  position: absolute;
  z-index: 60;
  min-width: 220px;
  max-width: 280px;
  background: var(--surface-overlay, #fff);
  border: 1px solid var(--border-table, #e7e7e7);
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  padding: 4px;
  max-height: 250px;
  overflow-y: auto;
}

.tiptap-editor__slash-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 6px;
  font-size: 13px;
  color: var(--text-black, #333);
  text-align: left;
  transition: background 0.1s;
}

.tiptap-editor__slash-item:hover,
.tiptap-editor__slash-item--active {
  background: var(--primary-hover-light-color, #eef4ff);
}

.tiptap-editor__slash-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: var(--background-light-color, #f8f9fd);
  color: var(--text-neutral-color, #757d8a);
  flex-shrink: 0;
}

.tiptap-editor__slash-label {
  font-weight: 500;
}

.tiptap-editor__slash-empty {
  padding: 12px;
  text-align: center;
  font-size: 12px;
  color: var(--text-neutral-color, #757d8a);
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
  border: 2px dashed var(--primary-active, #548cf6);
  border-radius: 8px;
  pointer-events: none;
}

.tiptap-editor__drop-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: var(--primary-active, #548cf6);
  font-size: 13px;
  font-weight: 600;
}
</style>
