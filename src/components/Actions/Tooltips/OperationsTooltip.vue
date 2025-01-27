<template>
  <div
    class="tooltiptext"
    data-testid="OperationsTooltip-tooltiptext-container"
  >
    <table data-testid="OperationsTooltip-table">
      <thead data-testid="OperationsTooltip-thead">
        <tr data-testid="OperationsTooltip-thead-row">
          <th data-testid="OperationsTooltip-thead-row-full_name">
            Тип операции
          </th>
          <th data-testid="OperationsTooltip-thead-row-doneByOperation">
            Выполнено по операции
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="OperationsTooltip-tbody">
        <tr class="td-row" data-testid="OperationsTooltip-tbody-row">
          <td data-testid="OperationsTooltip-tbody-row-full_name">
            {{ state.entity?.full_name }}
          </td>
          <td data-testid="OperationsTooltip-tbody-row-doneByOperation">
            {{ state.entity?.doneByOperation }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="OperationsTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useOperationStore } from '@/stores/operation';
import { moreMinusNum } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const operationStore = useOperationStore();

const state = reactive({
  loader: false,
  entity: null
});

const getOperationInfo = async (
  operationsId: number
): Promise<void | boolean> => {
  if (!operationsId) return false;
  try {
    state.entity = await operationStore.fetchOneOperationById(operationsId);

    state.entity.doneByOperation = state.entity.marks.reduce((sum, mark) => {
      if (!mark.brak) {
        sum += moreMinusNum(mark.kol - mark.quantity_shipped);
        return sum;
      }
    }, 0);
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getOperationInfo(props.entityId);
  state.loader = false;
});
</script>
