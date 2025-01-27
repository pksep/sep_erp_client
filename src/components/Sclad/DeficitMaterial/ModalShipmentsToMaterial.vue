<template>
  <div
    class="right-menu-modal"
    data-testid="ModalShipmentsToMaterial-right-menu-modal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalShipmentsToMaterial-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalShipmentsToMaterial-destroyModalRight"
    >
      <div :style="hiddens">
        <h3 data-testid="ModalShipmentsToMaterial-title">Список заказов1</h3>
        <p v-if="props.izd">
          Для
          <strong>Материала:</strong>
          <span npo-copy data-testid="ModalShipmentsToMaterial-material-name">
            {{ izd?.name }}
          </span>
        </p>
        <br /><span
          class="title_block"
          data-testid="ModalShipmentsToMaterial-title-block"
          >Заказы покупателей:</span
        >
        <div class="block">
          <table
            v-if="shipments.length"
            data-testid="ModalShipmentsToMaterial-table"
          >
            <thead data-testid="ModalShipmentsToMaterial-thead">
              <tr data-testid="ModalShipmentsToMaterial-tr">
                <th data-testid="ModalShipmentsToMaterial-th-order-number">
                  № Заказа
                </th>
                <th data-testid="ModalShipmentsToMaterial-th-order-date">
                  Дата Заказа
                </th>
                <th data-testid="ModalShipmentsToMaterial-th-shipment-date">
                  Дата план. отгрузки
                </th>
                <th data-testid="ModalShipmentsToMaterial-th-quantity">
                  Кол-во Изделий на Заказ
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalShipmentsToMaterial-tbody">
              <tr
                v-for="shipment of state.shipmentsList"
                :key="shipment"
                class="td-row"
                @click="openShipments(shipment.id)"
                data-testid="ModalShipmentsToMaterial-tr-shipment"
              >
                <td data-testid="ModalShipmentsToMaterial-td-order-number">
                  {{ shipment.number_order }}
                </td>
                <td
                  class="center"
                  data-testid="ModalShipmentsToMaterial-td-order-date"
                >
                  {{ shipment.date_order }}
                </td>
                <td
                  class="center"
                  data-testid="ModalShipmentsToMaterial-td-shipment-date"
                >
                  {{ dateToFormat(shipment?.date_shipments) }}
                </td>
                <td
                  class="center"
                  data-testid="ModalShipmentsToMaterial-td-quantity"
                >
                  {{ shipment.quantity }}
                </td>
              </tr>
            </tbody>
          </table>
          <span v-else data-testid="ModalShipmentsToMaterial-no-orders"
            >Заказов нет
          </span>
        </div>
        <div style="margin: 10px" data-testid="ModalShipmentsToMaterial-total">
          <strong data-testid="ModalShipmentsToMaterial-total-value"
            >Итого: {{ state.allKolvo }}</strong
          >
        </div>
      </div>
    </div>
  </div>
  <ModalShipments
    :key="state.key_modal_shipments"
    v-if="state.shipments_id"
    :id_shipments="state.shipments_id"
    data-testid="ModalShipmentsToMaterial-ModalShipments"
  />
  <ModalWorker
    :select-stock-order-id="state.select_worker_id"
    v-if="state.select_worker_id"
    :key="state.key_worker"
    :acess="state.hasAcess"
    data-testid="ModalShipmentsToMaterial-ModalWorker"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalWorker from '@/components/Sclad/ModalWorker';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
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
  key_modal_shipments: random(1, 999),
  shipments_id: null,

  select_worker_id: null,
  key_worker: random(1, 999),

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
  state.key_modal_shipments = random(1, 999);
  state.shipments_id = id;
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
