<template>
  <div data-testid="OnlineBoard-main" class="main">
    <h3 data-testid="OnlineBoard-title">Онлайн табло</h3>
    <BoardFilters
      data-testid="OnlineBoard-boardFilters"
      @unmount="unmountRefreshFilter"
    />
    <OperationTable
      data-testid="OnlineBoard-operationTable"
      :items="state.getOnlineBoardItems"
      :key="state.keyOperationTable"
      :working-type="state.workingType"
    />

    <div
      data-testid="OnlineBoard-btnControlContainer"
      class="container__out-btn-control"
    >
      <div
        data-testid="OnlineBoard-btnControl"
        class="btn-control out-btn-control wh_70p"
      >
        <button
          data-testid="OnlineBoard-PrintButton"
          class="btn-small btn-add"
          @click="printPage"
        >
          Печать
        </button>
      </div>
    </div>

    <Loader data-testid="OnlineBoard-Loader" v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import print from 'print-js';
import { v4 as uuidv4 } from 'uuid';
import { computed, nextTick, reactive } from 'vue';
import BoardFilters from '@/views/OnlineBoard/BoardFilters';
import OperationTable from '@/views/OnlineBoard/OperationTable';
import { useProductionTaskStore } from '@/stores/production-task';
import { IFilterObject } from './interfaces/interface';
import { StockOrderType } from '@sep-erp-server/zod-shared';

const productionTaskStore = useProductionTaskStore();
const state = reactive({
  keyOperationTable: uuidv4(),
  getOnlineBoardItems: computed(() => productionTaskStore.getOnlineBoardItems),
  workingType: StockOrderType.metall,
  loader: false
});

const unmountRefreshFilter = async (filters: IFilterObject) => {
  state.loader = true;

  state.workingType = filters?.productionWorkType || StockOrderType.metall;

  const parametrs = {
    workingType: state.workingType,
    typeOperationId: filters?.typeOperationId,
    employeId: filters?.employeId,
    searchStr: filters?.searchStr,
    byParents: filters?.byParents,
    byOrder: filters?.byOrder,
    userByProductioinTask: filters?.userByProductioinTask
  };

  await productionTaskStore.fetchOnlineBoardItems(parametrs);

  state.loader = false;
  state.keyOperationTable = uuidv4();
};

const printPage = () => {
  state.loader = true;

  nextTick(() => {
    print({
      printable: 'tablebody',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Онлайн табло',
      ignoreElements: ['checbox_th', 'search_th'],
      font_size: '10pt'
    });

    state.loader = false;
  });
};
</script>

<style scoped>
.main {
  width: 1400px;
}
</style>
