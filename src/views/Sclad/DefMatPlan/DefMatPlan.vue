<template>
  <div>
    <h3 data-testid="DefMatPlan-Title">
      Дефицит материалов на план (металлообработка)
    </h3>

    <div class="table_block">
      <div style="width: 400px">
        <ShipmentList
          :modelsInclude="[IzdType.detal]"
          @unmount_set="toSetOrders"
          @unmount_clear="unmount_clear"
          :byCustomer="['buyer']"
          data-testid="DefMatPlan-ShipmentList"
        />
      </div>

      <div class="scroll-table table_material" style="margin-left: 5px">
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
import { reactive } from 'vue';
import { useDeficitStore } from '@/stores/deficit';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { IzdType } from '@sep-erp-server/zod-shared';

const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const deficitStore = useDeficitStore();
const state = reactive({
  loader: false
});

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
</script>

<style scoped>
.table_material {
  display: flex;
}
table {
  height: fit-content;
}
</style>
