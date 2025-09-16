<template>
  <div>
    <!-- Toolbar -->
    <div class="toolbar">
      <button @click="addLink">Link</button>
      <button @click="showEmojiPicker = !showEmojiPicker">Emoji</button>
      <button @click="attachFile">Attach File</button>

      <button @click="handleSave">save</button>
    </div>

    <!-- Emoji Picker -->
    <emoji-picker v-if="showEmojiPicker" @emoji-click="addEmoji" />

    <!-- Tiptap Editor -->
    <EditorContent :editor="editor" />
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue';
import { EditorContent, useEditor } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import 'emoji-picker-element';

// Show/hide emoji picker
const showEmojiPicker = ref(false);

// Initialize editor
const editor = useEditor({
  extensions: [StarterKit, Link.configure({ openOnClick: false }), Image],
  content:
    '<p><a target="_blank" rel="noopener noreferrer nofollow" href="https://www.youtube.com/">линк тест афшешаеф ашеф шаефеш шеф ешаф</a></p><p>😆🐵</p>'
});

// Add a link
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

// Insert emoji
function addEmoji(event) {
  if (!editor.value) return;

  const emoji = event.detail.unicode;
  editor.value.chain().focus().insertContent(emoji).run();
  showEmojiPicker.value = false;
}

// Attach file
function attachFile() {
  if (!editor.value) return;

  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*'; // only allow images
  input.onchange = () => {
    const file = input.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = e => {
        const src = e.target.result; // base64 image
        editor.value.chain().focus().setImage({ src }).run();
      };
      reader.readAsDataURL(file);
    }
  };
  input.click();
}

// save
function handleSave() {
  console.log(editor.value.getHTML());
}

// Cleanup
onBeforeUnmount(() => {
  editor.value?.destroy();
});
</script>

<style>
.toolbar {
  margin-bottom: 10px;
}

.toolbar button {
  margin-right: 10px;
  padding: 5px 10px;
  cursor: pointer;
}
</style>
