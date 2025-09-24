<template>
  <div class="comment-item">
    <div class="comment-item-content">
      <div class="comment-item-header">
        <img src="/img/avatar.svg" alt="user-image" />
        <p class="comment-item-name">{{ comment.user.login }}</p>
        <p class="comment-item-time">{{ getLocalDate(comment.created_at) }}</p>
      </div>

      <div class="comment-item-html" v-html="comment.content"></div>

      <p class="comment-item-reply" @click="toggleReply">Ответить</p>
    </div>

    <div v-if="isReplying" class="comment-reply-editor">
      <ContentEditor
        ref="editor"
        v-model="commentText"
        @unmount_send="newVal => sendReply(newVal.content, null)"
      />
    </div>

    <div v-if="comment.replies?.length" class="replies">
      <p v-if="comment.replies?.length === 3" class="link">
        Показать следующие комментарии
      </p>
      <div
        v-for="reply in comment.replies"
        :key="reply.id"
        class="comment-item reply-item"
      >
        <CommentItem
          :comment="reply"
          nested-item
          @reply="newVal => sendReply(newVal, reply.id)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ContentEditor from '@/UI/ContentEditor.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';

const props = defineProps<{
  comment: any;
  nestedItem?: boolean;
}>();
const emit = defineEmits(['reply']);
const commentText = ref('');
const editor = ref(null);

const isReplying = ref(false);

const toggleReply = () => {
  commentText.value = '';
  isReplying.value = !isReplying.value;
  if (!props.nestedItem) return;
  setTimeout(() => {
    editor.value?.addSpanLink(props.comment.user.login);
  }, 0);
};

const sendReply = (content: string, repliedId?: string) => {
  emit('reply', content, props.comment.thread_id, repliedId);
  isReplying.value = false;
};
</script>

<style scoped>
/* Сохраняем все оригинальные стили */
.comment-item {
  border-radius: 10px;
  background-color: var(--blue15);

  &:first-child {
    margin-bottom: auto;
  }
}

.comment-item-content {
  padding: 16px;
  background-color: var(--white);
  border-radius: 10px;
  border: 0.5px solid #e7e7e7;
}

.comment-item-header {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 35px;
}

.comment-item-name {
  font-weight: 700;
  font-size: 16px;
  line-height: 100%;
  color: var(--black3);
}

.comment-item-time {
  font-weight: 400;
  color: var(--grey6);
}

.comment-item-html {
  margin-top: 10px;
}
.comment-item-html * {
  margin: 0;
}

.comment-item-reply {
  cursor: pointer;
  margin: 5px 0 0;
  font-weight: 400;
  font-size: 14px;
  line-height: 100%;
  color: var(--grey6);
}
.comment-item-reply:hover {
  text-decoration: underline;
}

.comment-reply-editor {
  padding: 16px;
}

.replies {
  display: flex;
  flex-direction: column-reverse;

  & > .link {
    margin: 0;
    padding: 5px 0 16px 32px;
  }
}

.reply-item {
  & .comment-item-content {
    margin-left: 16px;
    background-color: transparent;
    border: none;
  }
}
</style>
