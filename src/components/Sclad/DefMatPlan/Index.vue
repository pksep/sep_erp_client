<template>
  <div>
    <h3>Дефицит материалов на план (металлообработка)</h3>

    <div class="table_block">
      <div style="width: 400px">
        <ShipmentList
          :modelsInclude="['detal']"
          @unmount_set="toSetOrders"
          @unmount_clear="unmount_clear"
          :isShowWorkers="false"
        />
      </div>

      <div class="scroll-table table_material" style="margin-left: 5px">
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
<script>
import { mapActions, mapGetters, mapMutations } from 'vuex';
import TableMaterial from '../DeficitMaterial/TableMaterial';
import TableTypeMaterial from '../DeficitMaterial/TableTypeMaterial';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';

export default {
  components: {
    TableTypeMaterial,
    TableMaterial,
    ShipmentList
  },
  computed: mapGetters(['clearSubtypeMaterial']),
  methods: {
    ...mapActions(['fetchMaterialToShipments']),
    ...mapMutations(['reverseMidlevareDetal', 'unsetSortMaterial']),
    async toSetOrders(shipments) {
      if (!shipments?.id) {
        this.clearSubtypeMaterial();
        return;
      }
      this.unmount_clear();
      this.loader = true;
      await this.fetchMaterialToShipments({ id: shipments.id, type: 'detal' });
      this.loader = false;
    },
    unmount_clear() {
      this.reverseMidlevareDetal();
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
