<template>
  <ModalRight v-bind="props" @close="closeModal" class="modal-comment">
    <template #title>Комментарии</template>
    <div data-testid="Comments">
      <div class="modal-comment__content">
        <CommentsContent @reply="handleSend" />
      </div>
      <div class="modal-comment__input">
        <ContentEditor
          class="modal-comment__input__editor"
          v-model="commentText"
          @unmount_send="handleSend"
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
import { ref, watch } from 'vue';
import CommentsContent from '@/components/Comments/CommentsContent.vue';
import ContentEditor from '@/UI/ContentEditor.vue';
import { useCommentEntityStore } from '@/stores/comment-entity';

const commentText = ref('');
const { fetchCommentEntities, createCommentEntity, reset } =
  useCommentEntityStore();

const emits = defineEmits<IModalDescriptionEmit>();

const props = withDefaults(defineProps<IModalCommentsProps>(), {});

const closeModal = () => {
  emits('unmount-close');
};

const handleSend = async (args): Promise<void> => {
  await createCommentEntity({
    content: args.content,
    entity_id: props.entityId,
    entity_type: props.entityType,
    parent_comment_id: args.parentCommentId,
    answer_comment_id: args.answerCommentId
  }).then(() => {
    commentText.value = '';
  });
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await fetchCommentEntities({
        entityId: props.entityId,
        entityType: props.entityType,
        page: 0
      });
    } else {
      reset();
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
