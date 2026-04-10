<template>
  <ModalRight
    v-bind="props"
    class="modal-comment"
    width="600px"
    @close="closeModal"
  >
    <template #title>Комментарии</template>
    <CommentsPanel
      :entity-id="props.entityId"
      :entity-type="props.entityType"
      :active="props.open"
      @unmount-change-first-comment="handleChangeFirstComment"
    />
  </ModalRight>
</template>

<script setup lang="ts">
import {
  IModalCommentsProps,
  IModalDescriptionEmit
} from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import CommentsPanel from '@/components/Comments/CommentsPanel.vue';
import { ModelComment } from '@pksep/zod-shared';

const emits = defineEmits<IModalDescriptionEmit>();
const props = withDefaults(defineProps<IModalCommentsProps>(), {});

const closeModal = () => {
  emits('unmount-close');
};

const handleChangeFirstComment = (comment: ModelComment | null) =>
  emits('unmount-change-first-comment', comment);
</script>
