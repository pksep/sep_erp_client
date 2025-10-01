<template>
  <div class="editor-component">
    <EditorContent class="editor-content" :editor="editor" />

    <div class="toolbar">
      <YButton
        type="ghost"
        class="toolbar-button attach-file-button"
        size="small"
        @click="addLink"
        disabled
        ><YIcon name="paper-clip" width="16" height="16"
      /></YButton>

      <YButton
        type="ghost"
        class="toolbar-button"
        size="small"
        @click="attachFile"
        disabled
      >
        <YIcon name="at-sign" />
      </YButton>

      <YButton
        type="ghost"
        class="toolbar-button"
        size="small"
        @click="showEmojiPicker = !showEmojiPicker"
        disabled
      >
        <YIcon name="smile" width="16" height="16" />
        <div @click.stop class="emoji-picker" v-if="showEmojiPicker">
          <EmojiPicker :native="true" @select="addEmoji" />
        </div>
      </YButton>

      <YButton
        :disabled="editor?.isEmpty"
        class="toolbar-button right"
        size="small"
        @click="handleSave"
      >
        <YIcon name="plane-right" width="16" height="16" />
      </YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount, watch } from 'vue';
import { EditorContent, useEditor } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import EmojiPicker from 'vue3-emoji-picker';
import 'vue3-emoji-picker/css';
import { Node, mergeAttributes } from '@tiptap/core';
import { IContentEditorEmit } from './interfaces/content-editor';

// v-model binding
const modelValue = defineModel({ type: String, default: '' });
const showEmojiPicker = ref(false);
const emits = defineEmits<IContentEditorEmit>();

/* ------------------ Custom Span Node ------------------ */
const SpanNode = Node.create({
  name: 'spanNode',
  inline: true,
  group: 'inline',
  atom: true, // treated as a single undeletable unit
  selectable: false,
  addAttributes() {
    return {
      class: { default: 'link' },
      content: { default: '' }
    };
  },
  parseHTML() {
    return [{ tag: 'span[data-span]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-span': '',
        contenteditable: 'false',
        class: node.attrs.class
      }),
      node.attrs.content
    ];
  }
});

/* ------------------ Editor ------------------ */
const editor = useEditor({
  extensions: [
    StarterKit,
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        class: 'link'
      }
    }),
    Image,
    Placeholder.configure({
      placeholder: 'Начните печатать...',
      emptyEditorClass: 'is-editor-empty'
    }),
    SpanNode
  ],
  content: modelValue.value,
  onUpdate: ({ editor }) => {
    modelValue.value = editor.getHTML();
  }
});

// Watch for external model changes
watch(modelValue, newVal => {
  if (editor.value && newVal !== editor.value.getHTML()) {
    editor.value.commands.setContent(newVal, false);
  }
});

/* ------------------ Toolbar actions ------------------ */
function addLink() {
  if (!editor.value) return;
  const url = prompt('Enter URL:');
  if (url) {
    editor.value
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href: url })
      .run();
  }
}

function addEmoji(emoji) {
  if (!editor.value) return;
  editor.value.chain().focus().insertContent(emoji.i).run();
  showEmojiPicker.value = false;
}

function attachFile() {
  if (!editor.value) return;
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = () => {
    const file = input.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = e => {
        editor.value.chain().focus().setImage({ src: e.target.result }).run();
      };
      reader.readAsDataURL(file);
    }
  };
  input.click();
}

function handleSave() {
  emits('unmount-send', { content: editor.value.getHTML() });
}

/* ------------------ Insert undeletable span ------------------ */
function addSpanLink(content) {
  if (!editor.value) return;
  editor.value
    .chain()
    .focus()
    .insertContent({
      type: 'spanNode',
      attrs: {
        content: content + ',',
        class: 'link'
      }
    })
    .run();
}

/* ------------------ Cleanup ------------------ */
onBeforeUnmount(() => {
  editor.value?.destroy();
});

defineExpose({
  addSpanLink
});
</script>

<style>
.editor-component {
  background-color: var(--white);
  border: 0.5px solid #e7e7e7;
  border-radius: 10px;
  min-height: 105px;

  & .tiptap {
    padding: 20px 16px;
    outline: none;

    & * {
      margin: 0;
    }
  }
}
.toolbar {
  display: flex;
  gap: 8px;
  height: 30px;
  margin: 0 16px 16px;

  .toolbar-button {
    min-height: 30px !important;
    position: relative;

    & .emoji-picker {
      position: absolute;
      bottom: 50px;
      left: 0;
    }

    &.right {
      margin-left: auto;
    }
  }

  .primary-yui-kit,
  .ghost-yui-kit {
    padding: 7px 8px !important;
    width: 32px;
    color: var(--grey5);
    &:not(.right) path {
      stroke-width: 1.5px;
    }
    &:disabled {
      background-color: var(--grey1) !important;
      color: var(--grey7) !important;
    }
  }

  .ghost-yui-kit {
    &:not(:disabled) {
      background-color: var(--blue15) !important;
      &:hover {
        background-color: var(--blue10) !important;
      }
    }
  }
}

.is-editor-empty::before {
  content: attr(data-placeholder);
  color: var(--grey6);
  font-size: 16px;
  pointer-events: none;
  float: left;
  height: 0;
}
</style>
