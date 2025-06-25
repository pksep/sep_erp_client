<template>
  <div data-testid="OnlineBoard-main" class="main" id="online-tablo">
    <h3 data-testid="OnlineBoard-title">Онлайн табло</h3>
    <div class="header-block">
      <BoardFilters
        data-testid="OnlineBoard-boardFilters"
        :type="OnlineBoardEnum.onlineBoard"
        @unmount="unmountRefreshFilter"
      />
      <InformationBlocks
        v-if="
          state.historySearch?.byOrder?.orderId &&
          state.historySearch?.byOrder?.customer === OrderTypeEnum.buyer
        "
        :shipment-ids="state.historySearch.byOrder.orderId"
      />
    </div>
    <OperationTable
      data-testid="OnlineBoard-operationTable"
      :items="state.getOnlineBoardItems"
      :key="state.keyOperationTable"
      :working-type="state.workingType"
    />

    <div
      data-testid="OnlineBoard-btnControlContainer"
      class="container__out-btn-control"
      id="btn-container"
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
  </div>
  <Loader data-testid="OnlineBoard-Loader" v-if="state.loader" />
</template>

<script setup lang="ts">
import print from 'print-js';
import { OrderTypeEnum } from '@sep-erp-server/zod-shared';
import { v4 as uuidv4 } from 'uuid';
import { computed, nextTick, reactive } from 'vue';
import BoardFilters from '@/components/OnlineBoard/BoardFilters';
import OperationTable from '@/components/OnlineBoard/OperationTable';
import { useProductionTaskStore } from '@/stores/production-task';
import { StockOrderType } from '@sep-erp-server/zod-shared';
import InformationBlocks from '@/views/Production/ProductionTask/CreateProductionTask/InformationBlocks';
import { OnlineBoardEnum } from '@/utils/enums';
import { IFilterObject } from '@/components/OnlineBoard/interfaces/interface';

const productionTaskStore = useProductionTaskStore();
const state = reactive({
  keyOperationTable: uuidv4(),
  getOnlineBoardItems: computed(() => productionTaskStore.getOnlineBoardItems),
  workingType: StockOrderType.metall,
  historySearch: null,
  loader: false
});

const unmountRefreshFilter = async (filters: IFilterObject) => {
  state.loader = true;
  state.historySearch = null;

  state.workingType = filters?.productionWorkType || StockOrderType.metall;

  const parametrs = {
    workingType: state.workingType,
    typeOperationId: filters?.typeOperationId,
    employeId: filters?.employeId,
    range: filters.range,
    searchStr: filters?.searchStr,
    byParents: filters?.byParents,
    byOrder: filters?.byOrder,
    childrenByProductionTaskIds: filters?.childrenByProductionTaskIds || [],
    userByProductioinTask: filters?.userByProductioinTask
  };

  if (filters?.byOrder?.orderId) {
    state.historySearch = {
      byOrder: {
        orderId: (filters?.byOrder.orderId as any)?.length
          ? filters?.byOrder.orderId
          : [filters?.byOrder.orderId],
        customer: filters.byOrder.customer
      }
    };
  }

  await productionTaskStore.fetchOnlineBoardItems(parametrs);

  state.loader = false;
  state.keyOperationTable = uuidv4();
};

const printPage = () => {
  state.loader = true;

  nextTick(() => {
    print({
      printable: 'online-tablo',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Онлайн табло',
      ignoreElements: ['checbox_th', 'search_th', 'btn-container'],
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
.header-block {
  display: flex;
  justify-content: space-between;
}

.header-block > div:first-child {
  flex: 1;
  margin-right: 10px;
}
</style>
