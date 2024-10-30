<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Тип операции</th>
          <th>Выполнено по операции</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>
            {{ state.entity?.full_name }}
          </td>
          <td>
            {{ state.entity?.doneByOperation }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" />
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
