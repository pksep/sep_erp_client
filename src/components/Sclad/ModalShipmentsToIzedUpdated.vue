<template>
  <Loader v-if="state.loader" />
  <div v-else class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Список заказов</h3>
        <p v-if="state.izdels">
          Для
          <strong v-if="props?.type === EntityTypes.product">Изделия:</strong>
          {{ state.izdels?.name }}
        </p>
        Обозначение: <strong>{{ state.izdels?.designation }}</strong>
        <br /><span class="title_block">Заказы покупателей:</span>

        <div class="block">
          <table v-if="state.shipments_arr.length">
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
                :key="shipment?.id"
                class="td-row"
                @click="openShipments(shipment.id)"
              >
                <td>{{ shipment.number_order }}</td>
                <td class="center">{{ dateToFormat(shipment.date_order) }}</td>
                <td class="center">
                  {{ dateToFormat(shipment?.date_shipments) }}
                </td>
                <td class="center">{{ shipment.kolvoIzd || shipment.kol }}</td>
              </tr>
            </tbody>
          </table>
          <span v-else>Заказов нет </span>
        </div>
        <div style="margin: 10px">
          <strong>Всего: {{ state.allKolvo }}</strong>
        </div>
      </div>
    </div>
  </div>
  <ModalShipments
    :key="state.key_modal_shipments"
    v-if="state.shipments_id"
    :id_shipments="state.shipments_id"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных Единиц => колонка заказы => список заказов
 * [DiscoveryConditions]:
 * Кликнул на "добавить заказ" => "список заказов"
 */

import { random } from 'lodash';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import { reactive, onBeforeMount } from 'vue';
import { useProductStore } from '@/stores/product';
import { useModal } from '@/extensions/use-modal';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import { IModalShipmentsToIzedProps } from '@/components/Sclad/interfaces/interfaces';
import { EntityTypes, dateToFormat } from '@sep-erp-server/zod-shared';

const productStore = useProductStore();

const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalShipmentsToIzedProps>(), {});

const state = reactive({
  key_modal_shipments: random(1, 999),
  shipments_id: null,
  sclad_arr: [],
  shipments_arr: [],

  allKolvo: 0,
  allKolvoSclad: 0,
  allKolvoLeftToDo: 0,

  loader: true,

  izdels: null
});
const { sortedShipmentsAndWorkings, counAllKolvoIzd } =
  useShipmentsForIzd(state);

const openShipments = id => {
  state.key_modal_shipments = random(1, 999);
  state.shipments_id = id;
};

const computedShipments = async () => {
  state.loader = true;

  {
    state.izdels = await productStore.getAllProductById({
      id: props.id
    });
    const { shipments } = await productStore.fetchIncludesProduct({
      id: state.izdels?.id,
      includes: ['shipments']
    });

    state.shipments_arr = shipments || [];
  }

  counAllKolvoIzd({ izd: state.izdels, type: props.type });
  sortedShipmentsAndWorkings({ izd: state.izdels, type: props.type });
  state.loader = false;
};

onBeforeMount(async () => {
  state.loader = true;
  await computedShipments();
  state.loader = false;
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
