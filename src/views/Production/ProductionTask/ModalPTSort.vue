<template>
  <ModalRight
    class="modal-pt-sort"
    :animate-type="props.animateType"
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalPTSort-Main' : undefined"
    :display-close-btn="props.displayCloseBtn"
    :height="props.height"
    :is-error="props.isError"
    :is-reset-focus="props.isResetFocus"
    :on-unmount-support="props.onUnmountSupport"
    :open="props.open"
    :position="props.position"
    :width="props.width"
    @unmount-close="closeModal"
  >
    <CreateProductionTask
      ref="production-task"
      :decomposition-positions
      :exclude-ids
      :mode
      :production-operation-type
      :production-task-id
      :submitting="props.submitting"
      @unmount-add-position="unmountAddPosition"
      @unmount-decomposition="unmountDecomposition"
      @unmount-support="startThisTour"
    />
  </ModalRight>
</template>

<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { useTour } from '@/extensions/use-tour';
import { getModalPTSortTour } from './modal-ptsort.tour';
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue';
import { CreateProductionTaskMode } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import type { IModalPTSortProps } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import ModalRight from '@/UI/ModalRight.vue';
import type { SplitProductionTaskDtoZodType } from '@pksep/zod-shared';

const props = defineProps<IModalPTSortProps>();

const productionTask =
  useTemplateRef<InstanceType<typeof CreateProductionTask>>('production-task');

const emits = defineEmits<{
  (e: 'unmount-close'): void;
  (e: 'unmount-add-position', positionIds: number[]): void;
  (e: 'unmount-decomposition', result: SplitProductionTaskDtoZodType): void;
}>();

/** Закрывает штатное правое модальное окно создания ПЗ. */
const closeModal = (): void => {
  emits('unmount-close');
};

/** Завершает существующий сценарий добавления позиции в ПЗ. */
const unmountAddPosition = (positionIds: number[]): void => {
  closeModal();
  emits('unmount-add-position', positionIds);
};

/**
 * Передаёт результат режима разделения владельцу родительского ПЗ.
 * @param result Сформированные штатным мастером позиции и назначения.
 */
const unmountDecomposition = (result: SplitProductionTaskDtoZodType): void => {
  emits('unmount-decomposition', result);
};

const { startThisTour } = useTour('modal-ptsort-tour', () =>
  getModalPTSortTour(
    productionTask.value?.visibleTour ?? [],
    props.mode === CreateProductionTaskMode.decomposition
  )
);
</script>

<style scoped>
dialog.modal-yui-kit {
  overflow-y: hidden;
}

.modal-pt-sort > :deep(.modal-yui-kit__modal-content) {
  width: 90vw !important;
}
</style>
