<template>
  <div class="comment-item">
    <div class="comment-item-content">
      <div class="comment-item-header">
        <YAvatar
          class="comment-item__avatar"
          is-icon
          :url="PATH_TO_FILE_CDN + comment.user.image"
          alt="user-image"
        />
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
      <div
        v-for="(reply, i) in comment.replies"
        :key="reply.id"
        class="comment-item reply-item"
      >
        <CommentItem
          :comment="reply"
          nested-item
          @reply="newVal => sendReply(newVal, reply.id)"
        />

        <template v-if="comment.replies_count > 3">
          <p
            v-if="i === 2 && comment.replies.length < comment.replies_count"
            class="link"
            @click="() => toggleShowButton(comment.thread_id)"
          >
            Показать следующие комментарии
          </p>
        </template>
      </div>

      <p
        v-if="isShowedAllReplies"
        class="link"
        @click="() => toggleShowButton(comment.thread_id)"
      >
        Скрыть
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ContentEditor from '@/UI/ContentEditor.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { useCommentEntityStore } from '@/stores/comment-entity';
import { ModelCommentsGet } from '@sep-erp-server/zod-shared';

const commentEntityStore = useCommentEntityStore();

const props = defineProps<{
  comment: ModelCommentsGet;
  nestedItem?: boolean;
}>();
const emit = defineEmits(['reply']);
const commentText = ref('');
const editor = ref(null);

const isReplying = ref(false);
const isShowedAllReplies = ref(false);

const toggleReply = () => {
  commentText.value = '';
  isReplying.value = !isReplying.value;
  if (!props.nestedItem) return;
  setTimeout(() => {
    editor.value?.addSpanLink(props.comment.user.login);
  }, 0);
};

const toggleShowButton = async (threadId: string): Promise<void> => {
  if (isShowedAllReplies.value) {
    commentEntityStore.setLength(threadId, 3);
    isShowedAllReplies.value = false;
    return;
  }

  await commentEntityStore.fetchOneThread(threadId);
  isShowedAllReplies.value = !isShowedAllReplies.value;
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
  flex-direction: column;

  & .link {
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

.comment-item__avatar {
  --size-avatar: 35px;
}
</style>
