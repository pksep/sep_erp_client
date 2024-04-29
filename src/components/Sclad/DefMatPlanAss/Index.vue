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
<script>
import { mapActions, mapMutations } from 'vuex';
import TableMaterial from '../DeficitMaterial/TableMaterial';
import TableTypeMaterial from '../DeficitMaterial/TableTypeMaterial';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';

export default {
  components: {
    TableTypeMaterial,
    TableMaterial,
    ShipmentList
  },
  methods: {
    ...mapActions(['fetchAllShipmentsNoStatus', 'fetchMaterialToShipments']),
    ...mapMutations([
      'reverseMidlevareProduct',
      'reverseMidlevareCbed',
      'unsetSortMaterial'
    ]),
    async toSetOrders(shipments) {
      this.unmount_clear();
      if (!shipments) return false;
      await this.fetchMaterialToShipments({ id: shipments.id, type: 'cbed' });
    },
    unmount_clear() {
      this.reverseMidlevareProduct();
      this.reverseMidlevareCbed();
      this.unsetSortMaterial();
    }
  }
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
