<template>
  <div data-testid="CommentsInput" class="comments-input">
    <textarea
      ref="textareaRef"
      class="comments-input-textarea"
      placeholder="Начните печатать..."
      v-model="state.text"
      @input="autoResize"
      style="overflow: hidden; resize: none"
    />

    <button type="primary" class="comments-input-send-btn">→</button>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue';

const textareaRef = ref(null);
const state = reactive({
  text: ''
});

const autoResize = () => {
  nextTick(() => {
    const textarea = textareaRef.value?.$el || textareaRef.value;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    }
  });
};

// Optionally resize on mount if there’s pre-filled text
onMounted(() => {
  autoResize();
});
</script>

<style scoped>
.comments-input {
  width: 100%;
  border: 0.5px solid #e7e7e7;
  border-radius: 10px;
  padding: 16px;
  min-height: 105px;
}
.comments-input-textarea {
  width: 100%;
  min-height: 40px;
  font: inherit;
  border: none;
  resize: none;
  outline: none;
}
.comments-input-send-btn {
  background: #77a6ff;
  width: 32px;
  height: 30px;
  border: none;
  float: right;
}
</style>
