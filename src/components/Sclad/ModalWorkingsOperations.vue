<template>
  <ModalRight
    v-bind="props"
    class="modal-working-operations"
    data-tour-id="ModalWorkingsOperations-Main"
    width="1105px"
    :data-testid="props.dataTestid"
    @unmount-close="handleClose"
  >
    <BaseTitle
      class="modal-working-operations__title"
      data-testid="ModalWorkingsOperations-Title"
      @unmount-support="startThisTour"
    >
      {{ $tt(`modalWorkingOperations.${props.isType}`) }}
      {{ $tt(`modalWorkingOperations.title`) }}
    </BaseTitle>

    <div
      class="modal-working-operations__cards"
      data-testid="ModalWorkingsOperations-OperationBlock"
      data-tour-id="ModalWorkingsOperations-OperationCards"
    >
      <Card
        v-for="oper of state.getTypeOperations"
        :key="oper.id"
        class="modal-working-operations__cards--card"
        :data-testid="`ModalWorkingsOperations-Type-Operation${oper.id}`"
        @click="showOperation(oper)"
      >
        {{ oper.name }}({{ oper.countWorking }})
      </Card>
    </div>
    <Loader v-if="state.loader" data-testid="ModalWorkingsOperations-Loader" />
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalWorkingsOperationsTour } from './modal-workings-operations.tour';
/**
 * [TemplateDiscovery]:
 * Сборка => Сборка по операциям
 * [DiscoveryConditions]:
 * Кликнул на "Сборка по операциям" => "список операций"
 */

import { reactive, onMounted, computed, ComputedRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useOperationStore } from '@/stores/operation';
import { Card } from '@pksep/yui';
import ModalRight from '@/UI/ModalRight.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';

import { ModelTypeOperation, ProductionOperationType } from '@pksep/zod-shared';
import {
  IModalWorkingsOperationsProps,
  IModalWorkingsOperationsEmits
} from '@/components/Sclad/interfaces/interfaces';

const operationStore = useOperationStore();
const router = useRouter();
const route = useRoute();

const props = withDefaults(defineProps<IModalWorkingsOperationsProps>(), {
  workingArr: () => []
});

const emits = defineEmits<IModalWorkingsOperationsEmits>();

const state = reactive<{
  loader: boolean;
  getTypeOperations: ComputedRef<ModelTypeOperation[]>;
}>({
  loader: false,
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const showOperation = (oper: ModelTypeOperation) => {
  if (props.onlySelected) {
    emits('unmount-operations', oper);
    return;
  }

  const isProductionPath = route.matched.some(record =>
    record.children.find(el => el.name === 'production')
  );

  if (props.isType === ProductionOperationType.assembly) {
    const name = isProductionPath
      ? 'production-assembly-operation-assembly'
      : 'assemblysclad-operation-assembly';

    router.replace({
      name,
      params: {
        operationId: oper.id,
        operationName: oper.name
      }
    });
  }
  if (props.isType === ProductionOperationType.metalworking) {
    const name = isProductionPath
      ? 'production-metalloworking-operation-assembly'
      : 'metalloworkingsclad-operation-metall';

    router.push({
      name,
      params: {
        operationId: oper.id,
        operationName: oper.name
      }
    });
  }
};

const handleClose = (): void => {
  emits('unmount-close');
};

onMounted(async () => {
  state.loader = true;

  await operationStore.getAllTypeOperationsStatic({
    forWorking: props.isType
  });

  state.loader = false;
});

const { startThisTour } = useTour(
  'modal-workings-operations-tour',
  modalWorkingsOperationsTour
);
</script>

<style scoped>
.modal-working-operations__title {
  --base-title-font-size: 20px;

  :deep(.base-title__title) {
    font-weight: bold;
    line-height: normal;
  }
}

.modal-working-operations__cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  row-gap: 10px;
  column-gap: 15px;
}

.modal-working-operations__cards--card {
  width: 250px;
  height: 75px;
  text-align: center;
  color: var(--text-primary);
  font-size: 14px;
}
</style>
