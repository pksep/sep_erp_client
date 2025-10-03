<template>
  <ModalRight
    class="modal-pt-sort"
    v-bind="props"
    :data-testid="props.dataTestid"
    @unmount-close="closeModal"
  >
    <CreateProductionTask
      :production-operation-type="props.productionOperationType"
      :production-task-id="props.productionTaskId"
      @unmount-add-position="unmountAddPosition"
    />
  </ModalRight>
</template>

<script setup lang="ts">
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue';
import { IModalPTSortProps } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import ModalRight from '@/UI/ModalRight.vue';

const props = defineProps<IModalPTSortProps>();
const emits = defineEmits(['unmount-close', 'unmount-add-position']);

const closeModal = () => {
  emits('unmount-close');
};

const unmountAddPosition = () => {
  closeModal();
  emits('unmount-add-position');
};
</script>

<style scoped>
dialog.modal-yui-kit {
  overflow-y: hidden;
}

.modal-pt-sort > :deep(.modal-yui-kit__modal-content) {
  width: 90vw !important;
}
</style>
