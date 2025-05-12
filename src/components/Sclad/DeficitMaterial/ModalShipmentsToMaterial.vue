<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalShipmentsToMaterial-DestroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalShipmentsToMaterial-DestroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalShipmentsToMaterial-Hiddens">
        <h3 data-testid="ModalShipmentsToMaterial-Title">Список заказов</h3>
        <p v-if="props.izd">
          Для
          <strong>Материала:</strong>
          <span npo-copy data-testid="ModalShipmentsToMaterial-Material-Name">
            {{ izd?.name }}
          </span>
        </p>
        <br /><span
          class="title_block"
          data-testid="ModalShipmentsToMaterial-Title-Block"
          >Заказы покупателей:</span
        >
        <div class="block">
          <table
            v-if="shipments.length"
            data-testid="ModalShipmentsToMaterial-Table"
          >
            <thead data-testid="ModalShipmentsToMaterial-TableHead">
              <tr data-testid="ModalShipmentsToMaterial-TableRow">
                <th
                  data-testid="ModalShipmentsToMaterial-TableHeadOrder-Number"
                >
                  № Заказа
                </th>
                <th data-testid="ModalShipmentsToMaterial-TableHeadOrder-Date">
                  Дата Заказа
                </th>
                <th
                  data-testid="ModalShipmentsToMaterial-TableHead-Shipment-DateShipments"
                >
                  Дата план. отгрузки
                </th>
                <th data-testid="ModalShipmentsToMaterial-TableHead-Quantity">
                  Кол-во Изделий на Заказ
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalShipmentsToMaterial-Tbody">
              <tr
                v-for="shipment of state.shipmentsList"
                :key="shipment.id"
                class="td-row"
                @click="openShipments(shipment.id)"
                :data-testid="`ModalShipmentsToMaterial-TableRowShipment${shipment.id}`"
              >
                <td
                  data-testid="ModalShipmentsToMaterial-TableDataOrder-Number"
                >
                  {{ shipment.number_order }}
                </td>
                <td
                  class="center"
                  data-testid="ModalShipmentsToMaterial-TableDataOrder-Date"
                >
                  {{ shipment.date_order }}
                </td>
                <td
                  class="center"
                  data-testid="ModalShipmentsToMaterial-TableDataShipment-DateShipments"
                >
                  {{ dateToFormat(shipment?.date_shipments) }}
                </td>
                <td
                  class="center"
                  data-testid="ModalShipmentsToMaterial-TableDataQuantity"
                >
                  {{ shipment.quantity }}
                </td>
              </tr>
            </tbody>
          </table>
          <span v-else data-testid="ModalShipmentsToMaterial-NoOrders"
            >Заказов нет
          </span>
        </div>
        <div style="margin: 10px" data-testid="ModalShipmentsToMaterial-Total">
          <strong data-testid="ModalShipmentsToMaterial-TotalValue"
            >Итого: {{ state.allKolvo }}</strong
          >
        </div>
      </div>
    </div>
  </div>
  <ModalShipments
    :open="state.isShowShipmentModal"
    :id_shipments="state.shipmentsId"
    :data-testid="`ModalShipmentsToMaterial-ModalShipments${state.shipmentsId}`"
    @unmount-close="unmountCloseShipmentModal"
  />
  <ModalWorker
    :select-stock-order-id="state.select_worker_id"
    :open="state.isShowWorkerModal"
    :acess="state.hasAcess"
    :data-testid="`ModalShipmentsToMaterial-ModalWorker${state.select_worker_id}`"
    @unmount-close="unmountCloseWorkerModal"
  />
</template>
<script setup lang="ts">
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import { useModal } from '@/extensions/use-modal';
import { reactive, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalShipmentsToMaterialProps } from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import { dateToFormat } from '@sep-erp-server/zod-shared';

const emits = defineEmits(['unmount']);
const authStore = useAuthStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const props = withDefaults(defineProps<IModalShipmentsToMaterialProps>(), {});

const state = reactive({
  isShowShipmentModal: false,
  shipmentsId: null,

  select_worker_id: null,
  isShowWorkerModal: false,

  shipmentsList: [],
  allKolvo: 0,
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'deficitMaterial',
      true
    )
  )
});

const openShipments = id => {
  state.isShowShipmentModal = true;
  state.shipmentsId = id;
};

const unmountCloseShipmentModal = (): void => {
  state.isShowShipmentModal = false;
};

const unmountCloseWorkerModal = (): void => {
  state.isShowWorkerModal = false;
};

onMounted(async () => {
  if (props.shipments.length) {
    state.shipmentsList = props.shipments;
    state.shipmentsList.map(el =>
      isNaN(Number(el?.quantity)) ? 0 : (state.allKolvo += Number(el?.quantity))
    );
  }
});
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block input {
  width: 50px;
}
.block * {
  margin: 3px;
}
.block {
  display: flex;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
textarea {
  height: 130px;
}
.title_block {
  margin-top: 10px;
  margin-bottom: 10px;
}
</style>
