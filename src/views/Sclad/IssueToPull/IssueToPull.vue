<template>
  <BasePage data-testid="IssueToPull">
    <template #title> Склад: Задачи на отгрузку </template>
    <ShipmentsTableBlock
      data-testid="IssueToPull-ShipmentsTableBlock-ShippingTasks"
      :is-sclad="true"
      :is-show-plus="true"
      :is-show-kit-remnants="true"
      ref="shipmentsTableBlockRef"
      :is-print="state.isPrint"
      @unmount-select-shipment="unmountSelectShipment"
    />
    <div class="action-btns" data-testid="IssueToPull-ActionsButtons">
      <YButton
        :disabled="!state.selectShipments?.id"
        type="primary"
        @click="openShComplit"
        data-testid="IssueToPull-Button-Ship-Complit"
      >
        Открыть отгрузки
      </YButton>

      <YButton
        v-if="state.hasAccess"
        :disabled="!state.selectShipments?.id"
        type="primary"
        @click="openShipment"
        data-testid="IssueToPull-Button-Ship"
      >
        Отгрузить
      </YButton>

      <YButton
        type="primary"
        @click="printPage"
        data-testid="IssueToPull-Button-Print"
      >
        <template v-slot:left-icon>
          <YIcon :width="16" :height="16" name="printer" />
        </template>
        Печать
      </YButton>
    </div>
    <Loader data-testid="IssueToPull-Loader-Loading" v-if="state.loader" />
    <ModalShComlitNew
      v-if="!!state.selectShipments?.id"
      :open="state.showShipmentModal && state.selectShipments.id"
      @close="state.showShipmentModal = false"
      :shipments-id="state.selectShipments.id"
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlit${state.selectShipments.id}`"
    />
    <ModalShComplitListNew
      :open="state.showShComplitModal && !!state.selectShipments?.id"
      :shipment-id="state.selectShipments?.id"
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlitList${state.selectShipments?.id}`"
      @close="state.showShComplitModal = false"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import ModalShComplitListNew from '@/components/Sclad/ModalShComplitListNew.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock.vue';
import { ModelShipments } from '@sep-erp-server/zod-shared';
import ModalShComlitNew from '@/components/Sclad/IssueToPull/ModalShComlitNew.vue';

const authStore = useAuthStore();
const state = reactive({
  loader: false,
  selectShipments: null,
  isPrint: false,
  showShipmentModal: false,
  showShComplitModal: false,
  hasAccess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'shippingTasks', true)
  ),
  shipmentComplit: computed(() => shipmentsTableBlockRef.value?.shipmentComplit)
});
const shipmentsTableBlockRef = ref(null);

const unmountSelectShipment = (shipment: ModelShipments): void => {
  state.selectShipments = shipment;
};

const printPage = () => {
  state.isPrint = true;
  setTimeout(() => (state.isPrint = false));
};

const openShComplit = () => {
  state.showShComplitModal = true;
};

const openShipment = () => {
  state.showShipmentModal = true;
};
</script>

<style scoped>
.komplect_p span {
  border-bottom: 1px solid #d3d3d3;
  border-left: 1px solid #d3d3d3;
}

.action-btns {
  margin-top: 10px;
  display: flex;
  justify-content: end;
  gap: 10px;
  height: 40px;
}

:deep(.action-btns__btn svg) {
  display: flex;
}
</style>
