<template>
  <div>
    <h3>Дефицит материалов на план (сборка)</h3>

    <div class="table_block">
      <div>
        <ShipmentList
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

const unmount_clear = () => {
  productStore.reverseMidlevareProduct();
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
