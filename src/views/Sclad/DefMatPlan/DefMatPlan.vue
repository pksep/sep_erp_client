<template>
  <div>
    <h3>Дефицит материалов на план (металлообработка)</h3>
    <div style="margin-top: 20px; display: flex; gap: 10px">
      <button
        style="width: 162px; font-size: 11px"
        @click="state.is_show_shipments = !state.is_show_shipments"
      >
        {{ state.is_show_shipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div class="table_block">
      <ShipmentList
        v-if="state.is_show_shipments"
        ref="shipmentListRef"
        :modelsInclude="[IzdType.detal]"
        @unmount_set="toSetOrders"
        @unmount_clear="unmount_clear"
        :byCustomer="['buyer']"
      />

      <div class="scroll-table table_material">
        <TableTypeMaterial />
        <TableMaterial :type_view="'def'" :sortByWorkings="'metall'" />
      </div>
    </div>
    <div class="btn-control">
      <button class="btn-small">Выгрузка в Excel</button>
      <button class="btn-small">Печать отчета</button>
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
  is_show_shipments: false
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
