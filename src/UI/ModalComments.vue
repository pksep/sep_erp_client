<template>
  <ModalRight v-bind="props" @close="closeModal" class="modal-description">
    <template #title>Комментарии</template>
    <Comments />
  </ModalRight>
</template>
<script setup lang="ts">
import {
  IModalCommentsProps,
  IModalDescriptionEmit
} from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import Comments from '@/components/Comments/Comments.vue';

const emits = defineEmits<IModalDescriptionEmit>();

const props = withDefaults(defineProps<IModalCommentsProps>(), {});

const closeModal = () => {
  emits('unmount-close');
};
</script>

<style scoped></style>
