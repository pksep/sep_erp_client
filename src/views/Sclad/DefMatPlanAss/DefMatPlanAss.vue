<template>
  <div data-testid="DefMatPlanAss">
    <h3 data-testid="DefMatPlanAss-Title-DeficitMaterialsPlanAssembly">
      Дефицит материалов на план (сборка)
    </h3>
    <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="DefMatPlanAss-ShipmentList"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="DefMatPlanAss-ShipmentList-ShipmentShow"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="DefMatPlanAss-ShipmentList-ShipmentClear"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div
      class="table_block"
      data-testid="DefMatPlanAss-ShipmentList-TableBlock"
    >
      <div data-testid="DefMatPlanAss-ShipmentList-TableWrapper">
        <ShipmentList
          v-if="state.isShowShipments"
          ref="shipmentListRef"
          :models-include="[IzdType.cbed, IzdType.product]"
          data-testid="DefMatPlanAss-ShipmentList-Table"
          @unmount_set="toSetOrders"
          @unmount_clear="unmount_clear"
        />
      </div>

      <div class="scroll-table table_material" style="margin-left: 5px">
        <TableTypeMaterial
          data-testid="DefMatPlanAss-TableTypeMaterial-TypeMaterial"
        />
        <TableMaterial
          data-testid="DefMatPlanAss-TableMaterial-DefAss"
          :type_view="'def'"
          :sortByWorkings="'ass'"
        />
      </div>
    </div>
    <div class="btn-control">
      <button
        data-testid="DefMatPlanAss-Button-ExportToExcel"
        class="btn-small"
      >
        Выгрузка в Excel
      </button>
      <button data-testid="DefMatPlanAss-Button-PrintReport" class="btn-small">
        Печать отчета
      </button>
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
  isShowShipments: false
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
