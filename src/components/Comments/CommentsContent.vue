<template>
  <EmptyCommentsContent v-if="state.comments.length === 0" />

  <div class="comment-content" ref="scroll" @scroll="callPagination">
    <CommentItem
      v-for="comment in state.comments"
      :key="comment.id"
      :comment="comment"
      @unmount-reply="handleReply"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted, nextTick, computed } from 'vue';
import { useCommentEntityStore } from '@/stores/comment-entity';
import EmptyCommentsContent from '@/components/Comments/EmptyCommentsContent.vue';
import CommentItem from './CommentItem.vue';
import { ICommentsContentEmit } from './interfaces/interfaces';

const commentEntityStore = useCommentEntityStore();
const emits = defineEmits<ICommentsContentEmit>();
const scroll = ref(null);

const state = reactive({
  comments: computed(() => commentEntityStore.getCommentEntities)
});

const handleReply = (
  content: string,
  threadId: string,
  answerCommentId?: string
) => {
  emits('unmount-reply', {
    content,
    threadId,
    answerCommentId
  });
};

const callPagination = (): void => {
  if (!scroll.value) return;

  if (
    scroll.value.offsetHeight - scroll.value.scrollHeight >
    scroll.value.scrollTop - 10
  ) {
    emits('unmount-paginate');
  }
};

onMounted(() => {
  nextTick(() => {
    if (scroll.value) scroll.value.scrollTop = scroll.value.scrollHeight;
  });
});
</script>

<style scoped>
.comment-content {
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-start;
  gap: 10px;
  overflow-y: auto;
  height: calc(100vh - 220px);
  width: calc(100% + 5px);
}
</style>
