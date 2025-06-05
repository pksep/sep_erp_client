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
      :is-print="state.isPrint"
      @unmount_select_shipment="unmountSelectShipment"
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
          data-testid="IssueToPull-Button-Ship-Complit"
          class="btn-small"
          @click="openShComplit"
        >
          Открыть отгрузки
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
      v-if="state.showShipmentModal && state.selectShipments?.id"
      :shipments-id="state.selectShipments.id"
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlit${state.selectShipments.id}`"
      @unmount="state.showShipmentModal = false"
    />
    <ModalShComplitListNew
      :open="state.showShComplitModal && !!state.selectShipments?.id"
      :shipment-id="state.selectShipments?.id"
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlitList${state.selectShipments?.id}`"
      @close="state.showShComplitModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock';
import { computed, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';
import { random } from 'lodash';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit';
import ModalShComplitListNew from '@/components/Sclad/ModalShComplitListNew.vue';

const authStore = useAuthStore();
const state = reactive({
  loader: false,
  shipmentComplitKey: random(1, 999),
  selectShipments: null,
  isPrint: false,
  showShipmentModal: false,
  showShComplitModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  ),
  shipmentComplit: computed(() => shipmentsTableBlockRef.value?.shipmentComplit)
});
const shipmentsTableBlockRef = ref(null);

const unmountSelectShipment = sh => {
  state.selectShipments = sh;
};

const printPage = () => {
  state.isPrint = true;
  setTimeout(() => (state.isPrint = false));
};

const openShComplit = () => {
  if (!state.selectShipments || !state.selectShipments?.id)
    return showMessage('', 'Для начала выберите задачу', 'w');

  state.showShComplitModal = true;
  state.shipmentComplitKey = random(1, 999);
};

const openShipment = () => {
  if (!state.selectShipments || !state.selectShipments.id)
    return showMessage('', 'Для начала выберите задачу', 'w');

  state.showShipmentModal = true;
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
