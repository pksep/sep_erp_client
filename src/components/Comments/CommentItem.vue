<template>
  <div
    class="comment-item"
    :aria-busy="isPinPending"
    :class="{ 'comment-item--pin-pending': isPinPending }"
  >
    <div class="comment-item-content">
      <div class="comment-item-header">
        <Avatar :src="comment.user.image" />
        <p class="comment-item-name">{{ comment.user.login }}</p>
        <p class="comment-item-time">
          {{ getLocalDateAndTime(comment.created_at) }}
        </p>

        <template
          v-if="
            !readOnly &&
            (+authUser?.id === +comment.author_id ||
              +authUser?.id === +props.parentAuthorId)
          "
        >
          <YPopover
            v-if="!isEditing"
            tooltip="Больше действий"
            tooltip-position="top-right"
            :options="[
              {
                value: 'Удалить',
                function: () =>
                  commentEntityStore.deleteCommentEntity(comment.id)
              },
              ...(authUser?.id === +comment.author_id && comment.content
                ? [
                    {
                      value: 'Редактировать',
                      function: () => {
                        isEditing = true;
                        editedText = comment.content;
                      }
                    }
                  ]
                : []),
              {
                value: isPinPending
                  ? 'Сохраняется…'
                  : comment.is_pinned
                    ? 'Открепить'
                    : 'Закрепить',
                function: handleTogglePin,
                style: isPinPending
                  ? { opacity: 0.5, pointerEvents: 'none' }
                  : undefined
              }
            ]"
          />
          <YTooltip v-else hint="Отменить" position="top-right">
            <YIcon
              class="cursor"
              color="var(--status-error)"
              height="20"
              name="exit-circle"
              width="20"
              @click="isEditing = false"
            />
          </YTooltip>
        </template>

        <YIcon
          v-if="!!comment.replies?.length"
          class="cursor"
          color="var(--text-light-color)"
          height="24"
          width="24"
          :name="!isShowedReplies ? 'chevron-up' : 'chevron-down'"
          @click="isShowedReplies = !isShowedReplies"
        />
      </div>

      <template v-if="!isEditing">
        <div v-html="comment.content" class="comment-item-html"></div>
        <CommentAttachments
          v-if="comment.documents?.length"
          class="comment-item-files"
          :documents="comment.documents"
        />
        <div class="comment-item-bottom">
          <p v-if="!readOnly" class="comment-item-reply" @click="toggleReply">
            Ответить
          </p>

          <div v-if="comment.is_pinned && !isEditing" class="comment-item-pin">
            <YIcon name="pin" />
          </div>
        </div>
      </template>

      <div v-else class="comment-item-edit">
        <YContentEditor
          v-model="editedText"
          :active-select-user="mentionParticipants.length > 0"
          :mention-config="mentionConfig"
          :mention-items="editMentionItems"
          @mention-change="handleEditMentionChange"
          @unmount-send="() => handleUpdateComment(editedText)"
        />
      </div>
    </div>

    <div v-if="isReplying" class="comment-reply-editor">
      <YContentEditor
        :key="replyEditorKey"
        ref="editor"
        v-model="commentText"
        active-attach-file
        :active-select-user="mentionParticipants.length > 0"
        :mention-config="mentionConfig"
        :mention-items="replyMentionItems"
        @mention-change="handleReplyMentionChange"
        @unmount-attach-file="handleAttachFiles"
        @unmount-send="handleEditorReply"
      />
    </div>

    <div v-if="!!comment.replies?.length && isShowedReplies" class="replies">
      <p
        v-if="isShowedAllReplies"
        class="link"
        @click="toggleShowButton(comment.thread_id)"
      >
        Скрыть
      </p>
      <div
        v-for="(reply, i) in comment.replies"
        :key="reply.id"
        class="comment-item reply-item"
      >
        <CommentItem
          :comment="reply"
          :parent-author-id="comment.author_id"
          @unmount-reply="
            newVal => sendReply(newVal.content, reply.id, newVal.files)
          "
        />

        <template v-if="comment.replies_count > 3">
          <p
            v-if="i === 0 && comment.replies.length < comment.replies_count"
            class="link"
            @click="toggleShowButton(comment.thread_id)"
          >
            Показать предыдущие комментарии
          </p>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, ref } from 'vue';
import { COMMENT_READ_ONLY_KEY } from './utils/comment-read-only';

import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { useCommentEntityStore } from '@/stores/comment-entity';
import { ModelComment } from '@pksep/zod-shared';
import Avatar from '@/UI/Avatar/Avatar.vue';
import CommentAttachments from '@/components/Comments/CommentAttachments.vue';
import type {
  ICommentEditorExposed,
  ICommentEditorSendPayload,
  ICommentItemEmit
} from './interfaces/interfaces';
import { getCommentEditorFiles } from './utils/comment-files';
import { useAuthStore } from '@/stores/auth';
import useSubmitLock from '@/extensions/actions/use-submit-lock';
import { useEditorMentions } from '@/components/TiptapEditor/composables/useEditorMentions';
import { EDITOR_MENTION_PARTICIPANTS_KEY } from '@/components/TiptapEditor/utils/editor-mentions';
import type { IEditorMentionParticipant } from '@/components/TiptapEditor/interface/editor-mentions';
import '@/components/TiptapEditor/styles/editor-mentions.css';
import './styles/comment-attachment-names.css';

const readOnly = inject(
  COMMENT_READ_ONLY_KEY,
  computed((): boolean => false)
);

const commentEntityStore = useCommentEntityStore();

const mentionParticipants = inject(
  EDITOR_MENTION_PARTICIPANTS_KEY,
  computed((): IEditorMentionParticipant[] => [])
);

const {
  mentionItems: editMentionItems,
  mentionConfig,
  handleMentionChange: handleEditMentionChange
} = useEditorMentions(() => mentionParticipants.value);

const {
  mentionItems: replyMentionItems,
  handleMentionChange: handleReplyMentionChange
} = useEditorMentions(() => mentionParticipants.value);

const props = defineProps<{
  comment: ModelComment;
  parentAuthorId?: string;
}>();

const authStore = useAuthStore();
const authUser = authStore.getAuth;

const emit = defineEmits<ICommentItemEmit>();
const commentText = ref('');
const editedText = ref(props.comment.content);
const editor = ref<ICommentEditorExposed | null>(null);
const replyEditorKey = ref(0);
const { isSubmitting: isPinPending, runOnce: runPinOnce } = useSubmitLock();

const isReplying = ref(false);
const isEditing = ref(false);
const isShowedAllReplies = ref(false);
const isShowedReplies = ref(true);

/**
 * Переключает закрепление комментария без параллельных повторных запросов.
 */
const handleTogglePin = async (): Promise<void> => {
  // Single-flight блокировка устанавливается до первого сетевого await.
  await runPinOnce(() =>
    props.comment.is_pinned
      ? commentEntityStore.unpinCommentEntity(props.comment.id)
      : commentEntityStore.pinCommentEntity(props.comment.id)
  );
};

const toggleReply = (): void => {
  commentText.value = '';
  isReplying.value = !isReplying.value;
  isShowedReplies.value = true;
  if (!props.parentAuthorId) return;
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

/** Возвращает выбранные на узком экране файлы в предпросмотр редактора ответа. */
const handleAttachFiles = async (
  files: FileList,
  onlyMedia: boolean
): Promise<void> => {
  // Ответ отправится только после подтверждения, вместе с оставшимися в очереди файлами.
  await editor.value?.queueAttachFiles(files, onlyMedia);
};

/** Передаёт ответ вместе с обеими группами вложений из редактора. */
const handleEditorReply = (payload: ICommentEditorSendPayload): void => {
  // Фото и видео не должны теряться из-за отдельного поля mediaFiles.
  sendReply(payload.content || '', undefined, getCommentEditorFiles(payload));
};

const sendReply = (
  content: string,
  repliedId?: string,
  files: File[] = []
): void | Promise<void> => {
  emit('unmount-reply', {
    content,
    threadId: props.comment.thread_id,
    answerCommentId: repliedId,
    files
  });

  commentText.value = '';
  replyEditorKey.value += 1;
  isReplying.value = false;
};

const handleUpdateComment = async (content: string): Promise<void> => {
  await commentEntityStore.updateCommentEntity(props.comment.id, {
    content
  });
  isEditing.value = false;
};
</script>

<style scoped>
.comment-item-edit :deep(.editor-component),
.comment-reply-editor :deep(.editor-component),
.comment-item-edit :deep(.editor-content),
.comment-reply-editor :deep(.editor-content) {
  border-radius: 10px;
}

/* Сохраняем все оригинальные стили */
.comment-item {
  border-radius: 10px;
  background-color: var(--surface-input-secondary);
  position: relative;
  min-width: 0;

  &:last-child {
    margin-bottom: auto;
  }
}

.comment-item--pin-pending {
  cursor: wait;
}

.comment-item-content {
  padding: 16px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
  border: 0.5px solid var(--border-table);
  min-width: 0;
  overflow-x: hidden;
}

.comment-item-header {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 35px;
  min-width: 0;
}

.comment-item-name {
  font-weight: 700;
  font-size: 16px;
  line-height: 100%;
  color: var(--text-primary);
  min-width: 0;
  overflow-wrap: anywhere;
}

.comment-item-time {
  font-weight: 400;
  margin-right: auto;
  color: var(--text-secondary);
  min-width: 0;
}

.comment-item-pin {
  display: flex;
  align-items: center;
  color: var(--text-disabled);
}

.comment-item-html {
  margin-top: 10px;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.comment-item-html * {
  margin: 0;
  max-width: 100%;
  box-sizing: border-box;
}

.comment-item-html :deep(pre) {
  max-width: 100%;
  overflow-x: auto;
  white-space: pre-wrap;
}

.comment-item-html :deep(code) {
  white-space: pre-wrap;
}

.comment-item-html :deep(img),
.comment-item-html :deep(video),
.comment-item-html :deep(iframe),
.comment-item-html :deep(table) {
  max-width: 100%;
}

.comment-item-files {
  margin-top: 10px;
}

.comment-item-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 24px;
}

.comment-item-reply {
  cursor: pointer;
  margin: 5px 0 0;
  font-weight: 400;
  font-size: 14px;
  line-height: 100%;
  color: var(--text-secondary);
}

.comment-item-reply:hover {
  text-decoration: underline;
}

.comment-item-edit {
  margin-top: 10px;
}

.comment-reply-editor {
  padding: 16px;
  min-width: 0;
}

.replies {
  display: flex;
  flex-direction: column-reverse;
  min-width: 0;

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
</style>
