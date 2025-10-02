<template>
  <ModalRight v-bind="props" @close="closeModal" class="modal-comment">
    <template #title>Комментарии</template>
    <div data-testid="Comments">
      <div class="modal-comment__content">
        <CommentsContent
          @unmount-reply="handleSend"
          @unmount-paginate="handleFetchPaginate"
        />
      </div>
      <div class="modal-comment__input">
        <ContentEditor
          class="modal-comment__input__editor"
          v-model="commentText"
          @unmount-send="handleSend"
        />
      </div>
    </div>
  </ModalRight>
</template>
<script setup lang="ts">
import {
  IModalCommentsProps,
  IModalDescriptionEmit
} from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { computed, reactive, ref, watch } from 'vue';
import CommentsContent from '@/components/Comments/CommentsContent.vue';
import ContentEditor from '@/UI/ContentEditor.vue';
import { useCommentEntityStore } from '@/stores/comment-entity';

const commentText = ref('');
const commentEntityStore = useCommentEntityStore();
const emits = defineEmits<IModalDescriptionEmit>();

const props = withDefaults(defineProps<IModalCommentsProps>(), {});

const state = reactive({
  page: 0,
  getCommentEntitiesCount: computed(
    () => commentEntityStore.getCommentEntitiesCount
  ),
  comments: computed(() => commentEntityStore.getCommentEntities)
});

const closeModal = () => {
  emits('unmount-close');
  commentText.value = '';
};

const handleSend = async (args): Promise<void> => {
  await commentEntityStore
    .createCommentEntity({
      content: args.content,
      entityId: props.entityId,
      entityType: props.entityType,
      threadId: args.threadId,
      answerCommentId: args.answerCommentId
    })
    .then(() => {
      commentText.value = '';
      if (!args.threadId) {
        emits('unmount-add', state.comments[0]);
      }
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

watch(
  () => props.open,
  async () => {
    if (props.open) {
      handleFetchPaginate();
    } else {
      state.page = 0;
      commentEntityStore.reset();
    }
  }
);
</script>

<style scoped>
.modal-comment__content {
  height: calc(100vh - 210px);
}

.modal-comment__input {
  position: relative;
  background-color: var(--white);
  width: 100%;
  height: 110px;
}

.modal-comment__input__editor {
  width: 100%;
  position: absolute;
  bottom: 0;
}
</style>
