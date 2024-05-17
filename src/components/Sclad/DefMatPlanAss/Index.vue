<template>
  <div>
    <h3>Дефицит материалов на план (сборка)</h3>

    <div class="table_block">
      <div>
        <ShipmentList
          :modelsInclude="['cbed', 'product']"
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
<script setup>
import TableMaterial from '../DeficitMaterial/TableMaterial';
import TableTypeMaterial from '../DeficitMaterial/TableTypeMaterial';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import { useStore } from 'vuex';
import { useDeficitStore } from '@/stores/deficit.ts';
import { useMaterialStore } from '@/stores/material';
import { useCbedStore } from '@/stores/cbed';

const cbedStore = useCbedStore();
const materialStore = useMaterialStore();
const store = useStore();
const deficitStore = useDeficitStore();
const toSetOrders = async shipments => {
  unmount_clear();
  if (!shipments) return false;
  await deficitStore.fetchMaterialToShipments({
    id: shipments.id,
    type: 'cbed'
  });
};

const unmount_clear = () => {
  store.commit('reverseMidlevareProduct');
  cbedStore.reverseMidlevareCbed();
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
