<template>
  <div class="workload-body" data-tour-id="WorkloadBody" :data-testid>
    <YSwitch
      class="workload-body__switch"
      data-tour-id="Workload-Switch"
      theme="contrast"
      :data-testid="`${dataTestid}-Switch`"
      :disabled="state.loader"
      :items="types"
      @change="handleSwitch"
    />

    <WorkloadTable
      v-if="!state.loader"
      class="workload-body__table"
      :data-testid="`${dataTestid}-WorkloadTable`"
      :items="stateTable.items"
      :type="state.type"
    />

    <YLoader v-else class="workload-body__loader" />
  </div>
</template>

<script setup lang="ts">
import useWorkloadTable from '@/components/ProductionTask/Workload/extension/use-workload-table';
import WorkloadTable from '@/components/ProductionTask/Workload/WorkloadTable.vue';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import useSwitch from '@/extensions/use-switch';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType } from '@pksep/zod-shared';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'WorkloadBody'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'WorkloadBody'
});

const { fetchWorkload, state: stateTable } = useWorkloadTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const { types, handleSwitch: getType } = useSwitch([
  {
    label: 'По оборудованию',
    value: StockOrderType.metall
  },

  {
    label: 'По исполнителю',
    value: StockOrderType.ass
  }
]);

const state = reactive<{
  type: StockOrderType;
  loader: boolean;
}>({ type: StockOrderType.metall, loader: true });

const handleSwitch = (value: ISwitchEmitItem<StockOrderType>) => {
  state.type = getType(value);
};

watch(
  () => state.type,
  () => {
    fetchWorkload(state.type);
  }
);

const init = async (): Promise<void> => {
  fetchWorkload(state.type);
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.workload-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.workload-body__switch {
  align-self: flex-start;
}

.workload-body__table {
}
</style>
