<template>
  <EmptyCommentsContent v-if="state.comments.length === 0" />

  <div
    v-else
    data-testid="CommentsContent"
    class="comment-content"
    ref="scroll"
  >
    <div
      v-for="(comment, index) in state.comments"
      :key="index"
      class="comment-item"
    >
      <div class="comment-item-content">
        <div class="comment-item-header">
          <img src="/img/avatar.svg" alt="user-image" />
          <p class="comment-item-name">Zakk Wylde</p>
          <p class="comment-item-time">15.01.25; 12:35</p>
        </div>

        <div class="comment-item-html" v-html="comment.content"></div>

        <p
          class="comment-item-reply"
          @click="
            state.replyCommentId =
              state.replyCommentId === comment.id ? null : comment.id
          "
        >
          Ответить
        </p>
      </div>

      <div
        class="comment-reply-editor"
        v-if="state.replyCommentId === comment.id"
      >
        <ContentEditor
          @unmount_send="newVal => handleReply(newVal, comment.id)"
        />
      </div>

      <div
        v-for="(replyedComment, index) in comment.replies"
        :key="index"
        style="margin: 16px"
        class="comment-item"
      >
        <div class="comment-item-content">
          <div class="comment-item-header">
            <img src="/img/avatar.svg" alt="user-image" />
            <p class="comment-item-name">Zakk Wylde</p>
            <p class="comment-item-time">15.01.25; 12:35</p>
          </div>

          <div class="comment-item-html" v-html="replyedComment.content"></div>

          <p
            class="comment-item-reply"
            @click="
              state.replyCommentId =
                state.replyCommentId === replyedComment.id
                  ? null
                  : replyedComment.id
            "
          >
            Ответить
          </p>
        </div>

        <div
          class="comment-reply-editor"
          v-if="state.replyCommentId === replyedComment.id"
        >
          <ContentEditor
            @unmount_send="
              newVal => handleReply(newVal, comment.id, replyedComment.id)
            "
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useCommentEntityStore } from '@/stores/comment-entity';
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import EmptyCommentsContent from '@/components/Comments/EmptyCommentsContent.vue';
import ContentEditor from '@/UI/ContentEditor.vue';

const commentEntityStore = useCommentEntityStore();

const emit = defineEmits(['reply']);
const scroll = ref(null);

const state = reactive({
  comments: computed(() => commentEntityStore.getCommentEntities),
  replyCommentId: null
});

const handleReply = (
  content: string,
  parentCommentId: number,
  answerCommentId?: number
) => {
  emit('reply', {
    content,
    parentCommentId,
    answerCommentId
  });
};

onMounted(() => {
  nextTick(() => {
    if (scroll.value) {
      scroll.value.scrollTop = scroll.value.scrollHeight;
    }
  });
});
</script>

<style scoped>
.comment-content {
  display: flex;
  flex-direction: column-reverse;
  gap: 10px;
  overflow-y: auto;
  height: calc(100vh - 220px);
  padding-right: -5px;
  width: calc(100% + 5px);

  & .comment-item {
    border-radius: 10px;
    background-color: var(--blue15);

    & .comment-item-content {
      padding: 16px;
      background-color: var(--white);
      border-radius: 10px;
      border: 0.5px solid #e7e7e7;

      & .comment-item-header {
        display: flex;
        align-items: center;
        gap: 10px;
        height: 35px;

        & p {
          font-weight: 700;
          font-size: 16px;
          line-height: 100%;
          color: var(--black3);
        }

        & .comment-item-time {
          font-weight: 400;
          color: var(--grey6);
        }
      }

      & .comment-item-html {
        margin-top: 10px;
        & * {
          margin: 0;
        }
      }

      & .comment-item-reply {
        cursor: pointer;
        margin: 5px 0 0;
        font-weight: 400;
        font-size: 14px;
        line-height: 100%;
        color: var(--grey6);

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  & .comment-reply-editor {
    padding: 16px;
  }
}
</style>
