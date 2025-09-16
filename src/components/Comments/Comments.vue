<template>
  <div data-testid="Comments" class="comments">
    <CommentsContent />
    <CommentsEditor />
    <CommentsInput class="comment-input" />
  </div>
</template>
<script setup lang="ts">
import CommentsContent from '@/components/Comments/CommentsContent.vue';
import CommentsInput from '@/components/Comments/CommentsInput.vue';
import CommentsEditor from '@/components/Comments/CommentsEditor.vue';
</script>

<style scoped>
.comments {
  position: relative;
  height: calc(100vh - 100px);
}

.comment-input {
  position: absolute;
  bottom: 0;
}
</style>
