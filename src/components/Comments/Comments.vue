<template>
  <div data-testid="Comments" class="comments">
    <CommentsContent />
    <ContentEditor
      v-model="commentText"
      class="comment-input"
      @unmount_send="checkText"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CommentsContent from '@/components/Comments/CommentsContent.vue';
import ContentEditor from '@/UI/ContentEditor.vue';

const commentText = ref('<p>Initial content</p>');

const checkText = () => {
  console.log(commentText.value);
};
</script>

<style scoped>
.comments {
  position: relative;
  height: calc(100vh - 100px);
}

.comment-input {
  position: absolute;
  bottom: 0;
  width: 100%;
}
</style>
