<template>
  <div>
    <h3>Дефицит материалов на план (сборка)</h3>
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
      <div>
        <ShipmentList
          v-if="state.is_show_shipments"
          ref="shipmentListRef"
          :modelsInclude="[IzdType.cbed, IzdType.product]"
          @unmount_set="toSetOrders"
          @unmount_clear="unmount_clear"
        />
      </div>

      <div class="scroll-table table_material" style="margin-left: 5px">
        <TableTypeMaterial />
        <TableMaterial :type_view="'def'" :sortByWorkings="'ass'" />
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
import { useDeficitStore } from '@/stores/deficit';
import { useMaterialStore } from '@/stores/material';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IzdType } from '@sep-erp-server/zod-shared';
import { reactive, ref } from 'vue';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();
const deficitStore = useDeficitStore();
const toSetOrders = async shipments => {
  unmount_clear();
  if (!shipments) return false;
  await deficitStore.fetchMaterialToShipments({
    id: shipments.id,
    type: 'cbed'
  });
};
const state = reactive({
  is_show_shipments: false
});
const shipmentListRef = ref(null);

const unmount_clear = () => {
  productStore.reverseMidlevareProduct();
  cbedStore.reverseMidlevareCbed();
  materialStore.unsetSortMaterial();
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await unmount_clear();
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
