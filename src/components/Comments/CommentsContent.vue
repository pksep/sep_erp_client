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
  ICommentsContentProps,
  ICommentsContentEmit,
  ICommentsUnmountReplyEmitParams
} from './interfaces/interfaces';

const commentEntityStore = useCommentEntityStore();
const props = defineProps<ICommentsContentProps>();
const emits = defineEmits<ICommentsContentEmit>();
const scroll = ref<HTMLElement | null>(null);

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

// При смене режима окно становится областью прокрутки вместо самого списка.
watch(
  [scroll, () => props.scrollContainerSelector],
  ([content, selector], _previous, onCleanup): void => {
    const container = selector ? content?.closest<HTMLElement>(selector) : null;
    if (!content || !container) return;

    /** Догружает прежнюю следующую страницу при достижении конца списка в окне. */
    const handleContainerScroll = (): void => {
      // KeepAlive оставляет скрытую вкладку в памяти; она не должна запрашивать страницы.
      if (!content.isConnected || commentEntityStore.getLoading) return;

      // Сохраняем постраничную выдачу и прекращаем догрузку после серверного total.
      if (state.comments.length >= commentEntityStore.getCommentEntitiesCount)
        return;

      if (
        content.getBoundingClientRect().bottom <=
        container.getBoundingClientRect().bottom + 10
      ) {
        emits('unmount-paginate');
      }
    };

    container.addEventListener('scroll', handleContainerScroll);
    onCleanup((): void => {
      // Переключение режима и закрытие окна удаляют прежний обработчик.
      container.removeEventListener('scroll', handleContainerScroll);
    });
  },
  { flush: 'post' }
);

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
