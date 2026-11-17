<template>
  <div
    class="comments-container"
    data-testid="Comments"
    :aria-busy="isSubmitting"
    :class="{ 'comments-container--submitting': isSubmitting }"
  >
    <div v-if="!props.readOnly" class="modal-comment__input">
      <YContentEditor
        :key="rootEditorKey"
        ref="rootEditor"
        v-model="commentText"
        class="modal-comment__input__editor"
        active-attach-file
        :active-select-user="props.mentionParticipants.length > 0"
        :mention-config="mentionConfig"
        :mention-items="mentionItems"
        @mention-change="handleMentionChange"
        @unmount-attach-file="handleAttachFiles"
        @unmount-send="handleSend"
      />
    </div>

    <div class="modal-comment__content">
      <CommentsContent
        :scroll-container-selector="props.scrollContainerSelector"
        @unmount-change-first-comment="handleChangeFirstComment"
        @unmount-paginate="handleFetchPaginate"
        @unmount-reply="handleSend"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  onActivated,
  onMounted,
  onUnmounted,
  provide,
  reactive,
  ref,
  watch
} from 'vue';
import { ModelComment } from '@pksep/zod-shared';
import CommentsContent from '@/components/Comments/CommentsContent.vue';
import type {
  ICommentEditorExposed,
  ICommentEditorSendPayload,
  ICommentsPanelEmit,
  ICommentsPanelProps
} from '@/components/Comments/interfaces/interfaces';
import { getCommentEditorFiles } from '@/components/Comments/utils/comment-files';
import { useCommentEntityStore } from '@/stores/comment-entity';
import useSubmitLock from '@/extensions/actions/use-submit-lock';
import { showMessage } from '@/utils';
import { useEditorMentions } from '@/components/TiptapEditor/composables/useEditorMentions';
import { EDITOR_MENTION_PARTICIPANTS_KEY } from '@/components/TiptapEditor/utils/editor-mentions';
import type { IEditorMentionParticipant } from '@/components/TiptapEditor/interface/editor-mentions';
import '@/components/TiptapEditor/styles/editor-mentions.css';
import './styles/comment-attachment-names.css';
import { COMMENT_READ_ONLY_KEY } from './utils/comment-read-only';

const props = withDefaults(defineProps<ICommentsPanelProps>(), {
  active: true,
  readOnly: false,
  mentionParticipants: () => []
});
const emits = defineEmits<ICommentsPanelEmit>();
provide(
  COMMENT_READ_ONLY_KEY,
  computed((): boolean => props.readOnly)
);

// Ответы и редактирование наследуют только участников этой панели, не глобальный справочник.
provide(
  EDITOR_MENTION_PARTICIPANTS_KEY,
  computed((): IEditorMentionParticipant[] => props.mentionParticipants)
);

const { mentionItems, mentionConfig, handleMentionChange } = useEditorMentions(
  () => props.mentionParticipants
);

const commentText = ref('');
const rootEditorKey = ref(0);
const rootEditor = ref<ICommentEditorExposed | null>(null);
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

const resetPanelState = (): void => {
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
 * Возвращает выбранные на узком экране файлы во внутреннюю очередь редактора.
 * @param files Выбранные пользователем файлы.
 * @param onlyMedia Признак набора, содержащего только фото и видео.
 */
const handleAttachFiles = async (
  files: FileList,
  onlyMedia: boolean
): Promise<void> => {
  // На мобильном редактор отдаёт файлы родителю; повторная постановка открывает штатный предпросмотр.
  await rootEditor.value?.queueAttachFiles(files, onlyMedia);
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

const initComments = async (): Promise<void> => {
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

onActivated(async () => {
  // При возврате из подзадачи KeepAlive не повторяет mount и не меняет active.
  // Загружаем прежнюю сущность, только если общий список уже занят другой панелью.
  const contextKey = `${props.entityType}:${props.entityId}`;

  if (
    props.active &&
    commentEntityStore._commentEntityContextKey !== contextKey
  ) {
    state.page = 0;
    await handleFetchPaginate();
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

.modal-comment__input :deep(.editor-component) {
  border-radius: 10px;
  width: 100%;
  bottom: 0;
  word-break: break-word;
}

.modal-comment__input :deep(.editor-content) {
  border-radius: 10px;
}
</style>
