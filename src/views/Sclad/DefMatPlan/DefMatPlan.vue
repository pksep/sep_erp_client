<template>
  <div data-testid="DefMatPlan">
    <h3 data-testid="DefMatPlan-Title">
      Дефицит материалов на план (металлообработка)
    </h3>

    <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="DefMatPlan-ShipmentList"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="DefMatPlan-ShipmentList-ShipmentShow"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="DefMatPlan-ShipmentList-ShipmentClear"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div class="table_block" data-testid="DefMatPlan-ShipmentList-TableBlock">
      <ShipmentList
        v-if="state.isShowShipments"
        ref="shipmentListRef"
        :models-include="[IzdType.detal]"
        @unmount_set="toSetOrders"
        @unmount_clear="unmount_clear"
        :byCustomer="['buyer']"
        data-testid="DefMatPlan-ShipmentList-Table"
      />

      <div class="scroll-table table_material" data-testid="DefMatPlan-Scroll">
        <TableTypeMaterial data-testid="DefMatPlan-TableTypeMaterial" />
        <TableMaterial
          :type_view="'def'"
          :sortByWorkings="'metall'"
          data-testid="DefMatPlan-TableMaterial"
        />
      </div>
    </div>
    <div class="btn-control">
      <button class="btn-small" data-testid="DefMatPlan-ExportExcelButton">
        Выгрузка в Excel
      </button>
      <button class="btn-small" data-testid="DefMatPlan-PrintReportButton">
        Печать отчета
      </button>
    </div>
  </div>
</template>
<script setup lang="ts">
import TableMaterial from '@/components/Sclad/DeficitMaterial/TableMaterial';
import TableTypeMaterial from '@/components/Sclad/DeficitMaterial/TableTypeMaterial';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import { reactive, ref } from 'vue';
import { useDeficitStore } from '@/stores/deficit';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { IzdType } from '@sep-erp-server/zod-shared';

const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const deficitStore = useDeficitStore();
const state = reactive({
  loader: false,
  isShowShipments: false
});
const shipmentListRef = ref(null);

const toSetOrders = async shipments => {
  if (!shipments?.id) {
    materialStore.clearSubtypeMaterial();
    return;
  }
  unmount_clear();
  state.loader = true;
  await deficitStore.fetchMaterialToShipments({
    id: shipments.id,
    type: 'detal'
  });
  state.loader = false;
};

const unmount_clear = () => {
  detalStore.reverseMidlevareDetal();
  materialStore.unsetSortMaterial();
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await unmount_clear();
};
</script>

<style scoped>
.table_block {
  gap: 5px;
}
.table_material {
  display: flex;
}
table {
  height: fit-content;
}
</style>
