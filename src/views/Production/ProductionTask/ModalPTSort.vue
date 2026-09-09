<template>
  <ModalRight
    class="modal-pt-sort"
    v-bind="props"
    :data-testid="props.dataTestid"
    @unmount-close="closeModal"
    data-tour-id="ModalPTSort-Main"
    @unmount-support="startThisTour"
  >
    <CreateProductionTask
      :decomposition-positions
      :exclude-ids
      :mode
      :production-operation-type
      :production-task-id
      @unmount-add-position="unmountAddPosition"
      @unmount-decomposition="unmountDecomposition"
    />
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalPTSortTour } from './modal-ptsort.tour';
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue';
import { IModalPTSortProps } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import ModalRight from '@/UI/ModalRight.vue';
import type { SplitProductionTaskDtoZodType } from '@pksep/zod-shared';

const props = defineProps<IModalPTSortProps>();
const emits = defineEmits<{
  (e: 'unmount-close'): void;
  (e: 'unmount-add-position'): void;
  (e: 'unmount-decomposition', result: SplitProductionTaskDtoZodType): void;
}>();

/** Закрывает штатное правое модальное окно создания ПЗ. */
const closeModal = (): void => {
  emits('unmount-close');
};

/** Завершает существующий сценарий добавления позиции в ПЗ. */
const unmountAddPosition = (): void => {
  closeModal();
  emits('unmount-add-position');
};

/**
 * Передаёт результат режима декомпозиции владельцу родительского ПЗ.
 * @param result Сформированные штатным мастером позиции и назначения.
 */
const unmountDecomposition = (result: SplitProductionTaskDtoZodType): void => {
  emits('unmount-decomposition', result);
};

const { startThisTour } = useTour('modal-ptsort-tour', modalPTSortTour);
</script>

<style scoped>
dialog.modal-yui-kit {
  overflow-y: hidden;
}

.modal-pt-sort > :deep(.modal-yui-kit__modal-content) {
  width: 90vw !important;
}
</style>
