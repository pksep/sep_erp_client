<template>
  <EmptyCommentsContent v-if="state.comments.length === 0" />

  <div v-else ref="scroll" class="comment-content" @scroll="callPagination">
    <CommentItem
      v-for="comment in state.comments"
      :key="comment.id"
      :comment="comment"
      @unmount-reply="handleReply"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue';
import { useCommentEntityStore } from '@/stores/comment-entity';
import EmptyCommentsContent from '@/components/Comments/EmptyCommentsContent.vue';
import CommentItem from './CommentItem.vue';
import {
  ICommentsContentEmit,
  ICommentsUnmountReplyEmitParams
} from './interfaces/interfaces';

const commentEntityStore = useCommentEntityStore();
const emits = defineEmits<ICommentsContentEmit>();
const scroll = ref(null);

const state = reactive({
  comments: computed(() => commentEntityStore.getCommentEntities)
});

const handleReply = (params: ICommentsUnmountReplyEmitParams) => {
  emits('unmount-reply', params);
};

const callPagination = (): void => {
  if (!scroll.value) return;

  if (
    scroll.value.offsetHeight + scroll.value.scrollTop >
    scroll.value.scrollHeight - 10
  ) {
    emits('unmount-paginate');
  }
};

watch(
  () => state.comments,
  () => {
    emits('unmount-change-first-comment', state.comments[0] || null);
  },
  { deep: true }
);
</script>

<style scoped>
.comment-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: flex-start;
  gap: 10px;
  overflow-y: auto;
  overflow-x: hidden;
  width: 100%;
  min-width: 0;
}

:global(.editor-component .emoji-picker) {
  z-index: 99 !important;
}
</style>
