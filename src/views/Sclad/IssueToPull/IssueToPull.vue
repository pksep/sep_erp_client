<template>
  <div>
    <h3 data-testid="IssueToPull-Title-ShippingTasks">
      Склад: Задачи на отгрузку
    </h3>
    <ShipmentsTableBlock
      data-testid="IssueToPull-ShipmentsTableBlock-ShippingTasks"
      :is-sclad="true"
      :is-show-plus="true"
      :is-show-kit-remnants="true"
      ref="shipmentsTableBlockRef"
      :is-print="state.is_print"
      @unmount_select_shipment="unmount_select_shipment"
    />
    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_70p">
        <button
          data-testid="IssueToPull-Button-Print"
          class="btn-small"
          @click="printPage"
        >
          Печать
        </button>

        <button
          v-if="state.hasAcess"
          data-testid="IssueToPull-Button-Ship"
          class="btn-small btn-add"
          @click="openShipment"
        >
          Отгрузить
        </button>
      </div>
    </div>
    <Loader data-testid="IssueToPull-Loader-Loading" v-if="state.loader" />
    <ModalShComlit
      data-testid="IssueToPull-ModalShComlit-ShipmentModal"
      v-if="state.showShipmentModal && state.selectShipments"
      :key="state.shipmentKey"
      :is_change_komplit="true"
      :shipments_id="state.selectShipments.id"
      @unmount="state.shipmentComplit"
    />
  </div>
</template>

<script setup lang="ts">
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock';
import { computed, reactive, ref } from 'vue';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit';
import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';
import { random } from 'lodash';
const authStore = useAuthStore();
const state = reactive({
  loader: false,
  shipmentKey: random(1, 999),
  selectShipments: null,
  is_print: false,
  showShipmentModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  ),
  shipmentComplit: computed(() => shipmentsTableBlockRef.value?.shipmentComplit)
});
const shipmentsTableBlockRef = ref(null);

const unmount_select_shipment = sh => {
  state.selectShipments = sh;
};

const printPage = () => {
  state.is_print = true;
  setTimeout(() => (state.is_print = false));
};

const openShipment = () => {
  if (!state.selectShipments || !state.selectShipments.id)
    return showMessage('', 'Для начала выберите задачу', 'w');

  state.showShipmentModal = true;
  state.shipmentKey = random(1, 999);
};
</script>

<style scoped>
.komplect_p {
  margin: 0px;
  display: flex;
  justify-content: space-between;
}
.komplect_p span {
  border-bottom: 1px solid #d3d3d3;
  border-left: 1px solid #d3d3d3;
}
.komplect_td {
  padding: 0px !important;
}
.kol {
  width: 30px;
  justify-content: center;
  align-items: center;
  display: flex;
}
.prod_name {
  width: 100px;
  height: fit-content;
  text-align: start;
}
.scroll-table {
  height: 90vh;
  overflow-y: scroll;
  direction: ltr;
  width: 100%;
}
</style>
