<template>
  <div
    class="right-menu-modal"
    data-testid="ModalNormTimeOperation-right-menu-modal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalNormTimeOperation-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalNormTimeOperation-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalNormTimeOperation-hiddens">
        <h3 data-testid="ModalNormTimeOperation-title">
          Норма времени по операциям
        </h3>
        <div class="block">
          <table
            v-if="state.operations.length"
            data-testid="ModalNormTimeOperation-table"
          >
            <thead data-testid="ModalNormTimeOperation-thead">
              <tr data-testid="ModalNormTimeOperation-thead-row">
                <th data-testid="ModalNormTimeOperation-thead-th1">Операция</th>
                <th data-testid="ModalNormTimeOperation-thead-th2">
                  Норма времени, ч
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalNormTimeOperation-tbody">
              <tr
                v-for="operation of state.operations"
                :key="operation"
                data-testid="ModalNormTimeOperation-tbody-tr"
              >
                <td data-testid="ModalNormTimeOperation-tbody-td1">
                  {{ operation.full_name }}
                </td>
                <td
                  class="center"
                  data-testid="ModalNormTimeOperation-tbody-td2"
                >
                  {{ oneIzdTime(operation) }}
                </td>
              </tr>
            </tbody>
          </table>
          <span v-else data-testid="ModalNormTimeOperation-no-operations"
            >В технологическом процессе нет операций</span
          >
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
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
import { useTechProcess } from '@/stores/techprocess';
import { IModalNormTimeOperationProps } from '@/components/Sclad/interfaces/interfaces';
import { IzdType, OperationTime } from '@sep-erp-server/zod-shared';

const techProcessesStore = useTechProcess();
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

const oneIzdTime = operation => {
  const ot = new OperationTime(operation);
  return ot?.count || 0;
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
    state.tp = await techProcessesStore.fetchTechProcess(state.tp.id);
    if (state.tp) state.operations = state.tp.operations;
  }
});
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
textarea {
  height: 130px;
}
</style>
