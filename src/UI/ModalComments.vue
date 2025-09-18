<template>
  <ModalRight v-bind="props" @close="closeModal" class="modal-description">
    <template #title>Комментарии</template>
    <div data-testid="Comments" class="comments">
      <CommentsContent />
      <ContentEditor
        v-model="commentText"
        class="comment-input"
        @unmount_send="checkText"
      />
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
.comments {
  position: relative;
  height: calc(100vh - 100px);
}

.comment-input {
  position: absolute;
  bottom: 0;
  width: 100%;
}
</style>
