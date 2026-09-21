<template>
  <ModalOperationPath
    v-if="props.entityType === StockOrderType.ass"
    :assemble-id="props.entityId"
    :data-testid="props.dataTestid"
    :open="props.open"
    :operation-id="props.operationId"
    :production-task-id="props.productionTaskId"
    @unmount-close="emit('unmount-close')"
  />

  <ModalOperationPathMetaloworking
    v-else-if="props.entityType === StockOrderType.metall"
    :data-testid="props.dataTestid"
    :metaloworking-id="props.entityId"
    :open="props.open"
    :operation-id="props.operationId"
    :production-task-id="props.productionTaskId"
    @unmount-close="emit('unmount-close')"
  />
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { IModalOperationByPt } from '@/components/ProductionTask/interface';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import { StockOrderType } from '@pksep/zod-shared';

const props = defineProps<IModalOperationByPt>();
const emit = defineEmits<IYModalEmit>();
</script>
