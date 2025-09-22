<template>
  <ModalRight v-bind="props" @close="closeModal" class="modal-comment">
    <template #title>Комментарии</template>
    <div data-testid="Comments">
      <div class="modal-comment__content">
        <CommentsContent />
      </div>
      <div class="modal-comment__input">
        <ContentEditor v-model="commentText" @unmount_send="checkText" />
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
import { useThreadsStore } from '@/stores/threads';

const commentText = ref('');
const { fetchGetExpenditures, reset } = useThreadsStore();

const emits = defineEmits<IModalDescriptionEmit>();

const props = withDefaults(defineProps<IModalCommentsProps>(), {});

const closeModal = () => {
  emits('unmount-close');
};

const checkText = () => {
  console.log(commentText.value);
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await fetchGetExpenditures(1);
    } else {
      reset();
    }
  }
);
</script>

<style scoped>
.modal-comment__content {
  height: calc(100vh - 210px);
  overflow: scroll;

  &::-webkit-scrollbar {
    width: 0;
  }
}

.modal-comment__input {
  background-color: var(--white);
  width: 100%;
}
</style>
