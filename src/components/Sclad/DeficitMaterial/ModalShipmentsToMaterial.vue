<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Список заказов1</h3>
        <p v-if="props.izd">
          Для
          <strong>Материала:</strong>
          <span npo-copy>
            {{ izd?.name }}
          </span>
        </p>
        <br /><span class="title_block">Заказы покупателей:</span>
        <div class="block">
          <table v-if="shipments.length">
            <thead>
              <tr>
                <th>№ Заказа</th>
                <th>Дата Заказа</th>
                <th>Планируемая дата отгрузки</th>
                <th>Кол-во Изделий на Заказ</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="shipment of state.shipments_arr"
                :key="shipment"
                class="td-row"
                @click="openShipments(shipment.id)"
              >
                <td>{{ shipment.number_order }}</td>
                <td class="center">{{ shipment.date_order }}</td>
                <td class="center">
                  {{ dateToFormat(shipment?.date_shipments) }}
                </td>
                <td class="center">{{ shipment.quantity }}</td>
              </tr>
            </tbody>
          </table>
          <span v-else>Заказов нет </span>
        </div>
        <div style="margin: 10px">
          <strong>Итого: {{ state.allKolvo }}</strong>
        </div>
      </div>
    </div>
  </div>
  <ModalShipments
    :key="state.key_modal_shipments"
    v-if="state.shipments_id"
    :id_shipments="state.shipments_id"
  />
  <ModalWorker
    :select-stock-order-id="state.select_worker_id"
    v-if="state.select_worker_id"
    :key="state.key_worker"
    :acess="state.hasAcess"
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

  shipments_arr: [],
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
    state.shipments_arr = props.shipments;
    state.shipments_arr.map(el =>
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
