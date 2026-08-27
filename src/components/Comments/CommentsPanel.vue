<template>
  <div
    class="comments-container"
    data-testid="Comments"
    :aria-busy="isSubmitting"
    :class="{ 'comments-container--submitting': isSubmitting }"
  >
    <div class="modal-comment__input">
      <YContentEditor
        :key="rootEditorKey"
        v-model="commentText"
        class="modal-comment__input__editor"
        active-attach-file
        @unmount-attach-file="handleAttachFiles"
        @unmount-send="handleSend"
      />
    </div>

    <div class="modal-comment__content">
      <CommentsContent
        @unmount-change-first-comment="handleChangeFirstComment"
        @unmount-paginate="handleFetchPaginate"
        @unmount-reply="handleSend"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { ActionEntityTypes, ModelComment } from '@pksep/zod-shared';
import CommentsContent from '@/components/Comments/CommentsContent.vue';
import type { ICommentEditorSendPayload } from '@/components/Comments/interfaces/interfaces';
import { getCommentEditorFiles } from '@/components/Comments/utils/comment-files';
import { useCommentEntityStore } from '@/stores/comment-entity';
import useSubmitLock from '@/extensions/actions/use-submit-lock';
import { showMessage } from '@/utils';

interface ICommentsPanelProps {
  entityId: number;
  entityType: ActionEntityTypes;
  active?: boolean;
}

interface ICommentsPanelEmit {
  (e: 'unmount-change-first-comment', comment: ModelComment | null): void;
}

const props = withDefaults(defineProps<ICommentsPanelProps>(), {
  active: true
});
const emits = defineEmits<ICommentsPanelEmit>();

const commentText = ref('');
const rootEditorKey = ref(0);
const commentEntityStore = useCommentEntityStore();
const { isSubmitting, runOnce } = useSubmitLock();

const state = reactive({
  page: 0,
  getCommentEntitiesCount: computed(
    () => commentEntityStore.getCommentEntitiesCount
  )
});

/** Выполняет отправку комментария и показывает пользователю причину сбоя. */
const runCommentSubmission = async (
  action: () => Promise<void>
): Promise<void> => {
  try {
    await runOnce(action);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Не удалось отправить комментарий';
    showMessage('', message, 'e');
  }
};

const resetPanelState = () => {
  state.page = 0;
  commentText.value = '';
  rootEditorKey.value += 1;
  // Фоновая панель не должна очищать список другой активной сущности.
  commentEntityStore.reset({
    entityId: props.entityId,
    entityType: props.entityType
  });
};

/**
 * Отправляет комментарий с вложениями без параллельного повторного запроса.
 * @param files Выбранные пользователем файлы.
 */
const handleAttachFiles = async (files: FileList): Promise<void> => {
  await runCommentSubmission(async () => {
    const documents = await commentEntityStore.uploadCommentDocuments(
      Array.from(files || [])
    );

    await commentEntityStore.createCommentEntity({
      content: commentText.value,
      entityId: props.entityId,
      entityType: props.entityType,
      documents
    });

    commentText.value = '';
    rootEditorKey.value += 1;
  });
};

/**
 * Создаёт корневой комментарий или ответ с single-flight защитой.
 * @param args Содержимое комментария, контекст ответа и вложения.
 */
const handleSend = async (args: ICommentEditorSendPayload): Promise<void> => {
  await runCommentSubmission(async () => {
    // Обычные файлы и фото/видео приходят из редактора отдельными коллекциями.
    const documents = await commentEntityStore.uploadCommentDocuments(
      getCommentEditorFiles(args)
    );

    await commentEntityStore.createCommentEntity({
      content: args.content || '',
      entityId: props.entityId,
      entityType: props.entityType,
      threadId: args.threadId,
      answerCommentId: args.answerCommentId,
      documents
    });

    commentText.value = '';
    rootEditorKey.value += 1;
  });
};

const handleFetchPaginate = async () => {
  if (state.page > 1 && !state.getCommentEntitiesCount) return;

  await commentEntityStore.fetchCommentEntities({
    entityId: props.entityId,
    entityType: props.entityType,
    page: state.page
  });

  state.page++;
};

const initComments = async () => {
  if (!props.active) return;

  resetPanelState();
  await handleFetchPaginate();
};

const handleChangeFirstComment = (comment: ModelComment | null) => {
  emits('unmount-change-first-comment', comment);
};

watch(
  () => [props.active, props.entityId, props.entityType],
  async ([active], [prevActive, prevEntityId, prevEntityType]) => {
    if (!active) {
      resetPanelState();
      return;
    }

    if (
      !prevActive ||
      props.entityId !== prevEntityId ||
      props.entityType !== prevEntityType
    ) {
      await initComments();
    }
  }
);

onMounted(async () => {
  if (props.active) {
    await initComments();
  }
});

onUnmounted(() => {
  // Инвалидируем незавершённые запросы только если панель всё ещё владеет списком.
  commentEntityStore.reset({
    entityId: props.entityId,
    entityType: props.entityType
  });
});
</script>

<style scoped>
.comments-container {
  display: grid;
  grid-template-rows: auto 1fr;
  height: calc(100vh - 100px);
  width: 100%;
  min-width: 0;
  overflow-x: hidden;
}

.comments-container--submitting {
  cursor: wait;
}

.comments-container--submitting :deep(.editor-component) {
  pointer-events: none;
  opacity: 0.7;
}

.modal-comment__content {
  margin-top: 15px;
  overflow-y: auto;
  overflow-x: hidden;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.modal-comment__input {
  width: 100%;
  min-width: 0;
}

.modal-comment__input__editor {
  width: 100%;
  bottom: 0;
  word-break: break-word;
}
</style>
