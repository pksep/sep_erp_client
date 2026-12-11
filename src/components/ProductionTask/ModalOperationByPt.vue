<template>
  <ModalOperationPath
    v-if="props.entityType === StockOrderType.ass"
    :assemble-id="props.entityId"
    :data-testid="props.dataTestid"
    :open="props.open"
    :operation-id="props.operationId"
    :production-task-id="props.productionTaskId"
    @unmount-change-options="emit('unmount-change-operations', $event)"
    @unmount-close="emit('unmount-close')"
    @unmount-end-animation="emit('unmount-end-animation')"
  />

  <ModalOperationPathMetaloworking
    v-else-if="props.entityType === StockOrderType.metall"
    :data-testid="props.dataTestid"
    :metaloworking-id="props.entityId"
    :open="props.open"
    :operation-id="props.operationId"
    :production-task-id="props.productionTaskId"
    @unmount-change-operations="emit('unmount-change-operations', $event)"
    @unmount-close="emit('unmount-close')"
    @unmount-end-animation="emit('unmount-end-animation')"
  />
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import type {
  IModalOperationByPt,
  IModalOperationByPtEmit
} from '@/components/ProductionTask/interface';
import { StockOrderType } from '@pksep/zod-shared';

const props = defineProps<IModalOperationByPt>();
const emit = defineEmits<IModalOperationByPtEmit>();
</script>
