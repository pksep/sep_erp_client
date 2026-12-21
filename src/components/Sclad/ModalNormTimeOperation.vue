<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      data-testid="ModalNormTimeOperation-DestroyModalLeft"
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
    ></div>
    <div
      data-testid="ModalNormTimeOperation-DestroyModalRight"
      data-tour-id="ModalNormTimeOperation-Main"
      :class="destroyModalRight"
    >
      <div data-testid="ModalNormTimeOperation-Hiddens" :style="hiddens">
        <BaseTitle
          data-testid="ModalNormTimeOperation-Title"
          @unmount-support="startThisTour"
        >
          Норма времени по операциям
        </BaseTitle>
        <div class="block" data-testid="ModalNormTimeOperation-Block">
          <table
            v-if="state.operations.length"
            data-testid="ModalNormTimeOperation-Table"
            data-tour-id="ModalNormTimeOperation-OperationsTable"
          >
            <thead data-testid="ModalNormTimeOperation-Thead">
              <tr data-testid="ModalNormTimeOperation-Thead-TableRow">
                <th
                  data-testid="ModalNormTimeOperation-Thead-Operation"
                  data-tour-id="ModalNormTimeOperation-Column-Operaciya-1"
                >
                  Операция
                </th>
                <th
                  data-testid="ModalNormTimeOperation-Thead-NormTime"
                  data-tour-id="ModalNormTimeOperation-Column-NormaVremeniCh-2"
                >
                  Норма времени, чч:мм
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalNormTimeOperation-Tbody">
              <tr
                v-for="operation of state.operations"
                :key="operation.id"
                :data-testid="`ModalNormTimeOperation-Tbody-TableRow${operation.id}`"
              >
                <td data-testid="ModalNormTimeOperation-Tbody-TableData1">
                  {{ operation.full_name }}
                </td>
                <td
                  class="center"
                  data-testid="ModalNormTimeOperation-Tbody-TableData2"
                >
                  {{ oneIzdTime(operation) }}
                </td>
              </tr>
            </tbody>
          </table>
          <span v-else data-testid="ModalNormTimeOperation-NoOperations"
            >В технологическом процессе нет операций</span
          >
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalNormTimeOperationTour } from './modal-norm-time-operation.tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на "Норма времени по операциям"
 */

import { onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import useTechProcess from '@/api/tech-process';
import { IModalNormTimeOperationProps } from '@/components/Sclad/interfaces/interfaces';
import { IzdType, OperationTime } from '@pksep/zod-shared';
import { getDurationFromMinutes } from '@/utils/time';

const { fetchGetTechProcess } = useTechProcess();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const props = withDefaults(defineProps<IModalNormTimeOperationProps>(), {});
const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  tp: null,
  operations: []
});

/** Показывает рассчитанную норму операции в общем формате длительности. */
const oneIzdTime = (
  operation: ConstructorParameters<typeof OperationTime>[0]
): string => {
  // Формулу нормы и единицу исходных данных задаёт OperationTime.
  const ot = new OperationTime(operation);

  return getDurationFromMinutes(ot?.count || 0);
};

onMounted(async () => {
  const { type } = props;

  if (type == IzdType.cbed) {
    const { techProcesses } = await cbedStore.getOneCbedTechProcess(
      props.izdelie.id
    );
    state.tp = techProcesses;
  } else if (type == 'det') {
    const { techProcesses } = await detalStore.getOneDetalTechProcess(
      props.izdelie.id
    );
    state.tp = techProcesses;
  } else if (type == IzdType.product) {
    const { techProcesses } = await productStore.getOneProductTechProcess(
      props.izdelie.id
    );
    state.tp = techProcesses;
  } else return destroyModalF();

  if (state.tp && state.tp?.id) {
    state.tp = await fetchGetTechProcess(state.tp.id);
    if (state.tp) state.operations = state.tp.operations;
  }
});

const { startThisTour } = useTour(
  'modal-norm-time-operation-tour',
  modalNormTimeOperationTour
);
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block input {
  width: 50px;
}
.block * {
  margin: 3px;
}
.block {
  display: flex;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
</style>
