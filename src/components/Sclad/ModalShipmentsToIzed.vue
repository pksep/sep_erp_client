<template>
  <Loader v-if="state.loader" data-testid="ModalShipmentsToIzed-loader" />
  <div
    v-else
    class="right-menu-modal"
    data-testid="ModalShipmentsToIzed-right-menu-modal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalShipmentsToIzed-destroyModalLeft"
    >
      <div
        :class="destroyModalRight"
        data-testid="ModalShipmentsToIzed-destroyModalRight"
      >
        <div :style="hiddens" data-testid="ModalShipmentsToIzed-hiddens">
          <h3 data-testid="ModalShipmentsToIzed-title">Список заказов</h3>
          <p v-if="state.izdels" data-testid="ModalShipmentsToIzed-type-name">
            Для
            <strong
              v-if="props?.type === EntityTypes.cbed"
              data-testid="ModalShipmentsToIzed-type-cbed"
              >Сборки:</strong
            >
            <strong
              v-if="props?.type === EntityTypes.detal"
              data-testid="ModalShipmentsToIzed-type-detal"
              >Детали:</strong
            >
            <strong
              v-if="props?.type === EntityTypes.product"
              data-testid="ModalShipmentsToIzed-type-product"
              >Изделия:</strong
            >
            <strong
              v-if="props?.type === EntityTypes.material"
              data-testid="ModalShipmentsToIzed-type-material"
              >Материала:</strong
            ><span npo-copy data-testid="ModalShipmentsToIzed-name">
              &nbsp;{{ state.izdels?.name }}
            </span>
          </p>
          Обозначение:
          <strong npo-copy data-testid="ModalShipmentsToIzed-designation">{{
            state.izdels?.designation
          }}</strong>
          <p v-if="props.type !== EntityTypes.product">
            Потребность по заказам склада:
            <strong class="href hover" @click="openNeedsShipmentsToSclad">{{
              state.izdels.deficit_by_sclad
            }}</strong>
          </p>
          <p>
            Количество на складе:
            <strong>{{ state.izdels.quantity }}</strong>
          </p>
          <br /><span
            class="title_block"
            data-testid="ModalShipmentsToIzed-title-block"
            >Заказы покупателей:</span
          >
          <div class="block">
            <table
              v-if="state.shipmentsList.length"
              data-testid="ModalShipmentsToIzed-table-buyers"
            >
              <thead data-testid="ModalShipmentsToIzed-thead-buyers">
                <tr data-testid="ModalShipmentsToIzed-thead-row-buyers">
                  <th data-testid="ModalShipmentsToIzed-thead-th1-buyers">
                    № Заказа
                  </th>
                  <th data-testid="ModalShipmentsToIzed-thead-th2-buyers">
                    Дата Заказа
                  </th>
                  <th data-testid="ModalShipmentsToIzed-thead-th3-buyers">
                    Дата по срочности
                  </th>
                  <th data-testid="ModalShipmentsToIzed-thead-th4-buyers">
                    Дата план. отгрузки
                  </th>
                  <th data-testid="ModalShipmentsToIzed-thead-th5-buyers">
                    Кол-во Изделий на Заказ
                  </th>
                </tr>
              </thead>

              <tbody data-testid="ModalShipmentsToIzed-tbody-buyers">
                <tr
                  v-for="shipment of state.shipmentsList"
                  :key="shipment?.id"
                  :class="{
                    'td-row': true,
                    'not-deficit': shipment?.deficitByShipments === 0
                  }"
                  @click="openShipments(shipment.id)"
                  data-testid="ModalShipmentsToIzed-tbody-tr-buyers"
                >
                  <td data-testid="ModalShipmentsToIzed-tbody-td1-buyers">
                    {{ shipment.number_order }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShipmentsToIzed-tbody-td2-buyers"
                  >
                    {{ dateToFormat(shipment.date_order) }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShipmentsToIzed-tbody-td3-buyers"
                  >
                    {{ dateToFormat(shipment?.date_by_urgency) }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShipmentsToIzed-tbody-td4-buyers"
                  >
                    {{ dateToFormat(shipment?.date_shipments) }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShipmentsToIzed-tbody-td5-buyers"
                  >
                    {{ shipment?.countPerShipment }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShipmentsToIzed-tbody-td5-buyers"
                  >
                    {{ shipment?.deficitByShipments }}
                  </td>
                </tr>
              </tbody>
            </table>
            <span v-else data-testid="ModalShipmentsToIzed-no-orders-buyers"
              >Заказов нет
            </span>
          </div>
          <div style="margin: 10px" data-testid="ModalShipmentsToIzed-total">
            <strong data-testid="ModalShipmentsToIzed-total-label"
              >Всего: {{ state.allKolvo }}</strong
            >
          </div>

          <div
            v-if="!props.only_byer_order"
            data-testid="ModalShipmentsToIzed-sclad-orders"
          >
            <p data-testid="ModalShipmentsToIzed-title-sclad-orders">
              Заказы склада:
            </p>
            <div class="block">
              <table
                v-if="state.stockOrders.length"
                data-testid="ModalShipmentsToIzed-table-sclad"
              >
                <thead data-testid="ModalShipmentsToIzed-thead-sclad">
                  <tr data-testid="ModalShipmentsToIzed-thead-row-sclad">
                    <th data-testid="ModalShipmentsToIzed-thead-th1-sclad">
                      № Заказа
                    </th>
                    <th data-testid="ModalShipmentsToIzed-thead-th2-sclad">
                      Дата Заказа
                    </th>
                    <th data-testid="ModalShipmentsToIzed-thead-th3-sclad">
                      Кол-во Изделий на Заказ
                    </th>
                    <th data-testid="ModalShipmentsToIzed-thead-th4-sclad">
                      Оприходовано по заказу
                    </th>
                  </tr>
                </thead>
                <tbody data-testid="ModalShipmentsToIzed-tbody-sclad">
                  <tr
                    v-for="work of state.stockOrders"
                    :key="work.id"
                    @click="openScladShipments(work)"
                    class="td-row"
                    data-testid="ModalShipmentsToIzed-tbody-tr-sclad"
                  >
                    <td data-testid="ModalShipmentsToIzed-tbody-td1-sclad">
                      {{ work?.stock_order?.number_order + '_' + work.id }}
                    </td>
                    <td
                      class="center"
                      data-testid="ModalShipmentsToIzed-tbody-td2-sclad"
                    >
                      {{
                        work?.stock_order?.date_order
                          ? dateToFormat(work?.stock_order?.date_order)
                          : '-'
                      }}
                    </td>

                    <td
                      class="center"
                      data-testid="ModalShipmentsToIzed-tbody-td3-sclad"
                    >
                      {{ work.count_shipments }}
                    </td>
                    <td
                      class="center"
                      data-testid="ModalShipmentsToIzed-tbody-td4-sclad"
                    >
                      {{ work.count_create }}
                    </td>
                  </tr>
                </tbody>
              </table>
              <span v-else data-testid="ModalShipmentsToIzed-no-orders-sclad"
                >Заказов нет
              </span>
            </div>
            <div
              style="margin: 10px"
              data-testid="ModalShipmentsToIzed-sclad-total"
            >
              <p data-testid="ModalShipmentsToIzed-sclad-total-label1">
                <strong
                  data-testid="ModalShipmentsToIzed-sclad-total-label1-strong"
                  >Итого по заказам: {{ state.allKolvoSclad }}</strong
                >
              </p>
              <p data-testid="ModalShipmentsToIzed-sclad-total-label2">
                <strong
                  data-testid="ModalShipmentsToIzed-sclad-total-label2-strong"
                  >Осталось сделать: {{ state.allKolvoLeftToDo }}</strong
                >
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <ModalShipments
    :key="state.keyModalShipments"
    v-if="state.shipmentsId"
    :id_shipments="state.shipmentsId"
    data-testid="ModalShipmentsToIzed-ModalShipments"
  />
  <ModalWorker
    :select-stock-order-id="state.selectScladOrderId"
    v-if="state.selectScladOrderId"
    :key="state.keyScladOrder"
    :acess="props.acess"
    @unmount-update-treatment="unmountUpdateTreatment"
    @unmount-delete-treatment="unmountDeleteTreatment"
    @unmount-delete-stock-order="unmountDeleteStockOrder"
  />
  <ModalNeedShipmentsToSclad
    :id="props.id"
    :key="state.modalNeedShipKey"
    :type="props.type"
    v-if="state.modalNeedShipKey && props.id"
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
import ModalWorker from '@/components/Sclad/ModalWorker';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import { reactive, onBeforeMount } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useModal } from '@/extensions/use-modal';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import { IModalShipmentsToIzedProps } from '@/components/Sclad/interfaces/interfaces';
import { EntityTypes, dateToFormat } from '@sep-erp-server/zod-shared';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalShipmentsToIzedProps>(), {});

const state = reactive({
  keyModalShipments: random(1, 999),
  shipmentsId: null,
  stockOrders: [],
  shipmentsList: [],
  allKolvo: 0,
  allKolvoSclad: 0,
  allKolvoLeftToDo: 0,

  selectScladOrderId: null,
  keyScladOrder: random(1, 999),
  loader: true,

  izdels: null,
  modalNeedShipKey: null
});
const { sortedShipmentsAndWorkings, counAllKolvoIzd, recalculateScladOrders } =
  useShipmentsForIzd(state);

const unmountUpdateTreatment = (treatment: any): void => {
  state.stockOrders.forEach(item => {
    if (item.id === treatment?.id) {
      item.count_shipments = treatment.count_shipments;
      sortedShipmentsAndWorkings({ izd: state.izdels, type: props.type });
    }
  });
};

const unmountDeleteTreatment = (treatmentId: number): void => {
  state.stockOrders = state.stockOrders.filter(item => item.id !== treatmentId);
  sortedShipmentsAndWorkings({ izd: state.izdels, type: props.type });
};

const unmountDeleteStockOrder = (stockOrderId: number): void => {
  state.stockOrders = state.stockOrders.filter(
    item => item.stock_order_id !== stockOrderId
  );

  recalculateScladOrders(state.stockOrders);
};

const openNeedsShipmentsToSclad = (): void =>
  (state.modalNeedShipKey = random(1, 999));

const openShipments = (id: number): void => {
  state.keyModalShipments = random(1, 999);
  state.shipmentsId = id;
};

const openScladShipments = (work: any): void => {
  if (!work?.stock_order?.id) return;
  state.selectScladOrderId = work.stock_order.id;
  state.keyScladOrder = random(1, 999);
};

const computedShipments = async (): Promise<void> => {
  state.loader = true;
  let WI = [];
  switch (props.type) {
    case EntityTypes.detal:
      {
        state.izdels = await detalStore.getOneDetal({ id: props.id });
        const { shipments, stock_orders_items } =
          await detalStore.fetchIncludesDetal({
            isCount: true,
            id: props.id,
            includes: ['shipments', 'stock_orders_items']
          });
        WI = stock_orders_items || [];
        state.shipmentsList = shipments || [];
      }
      break;
    case EntityTypes.cbed:
      {
        state.izdels = await cbedStore.getOneCbEdById({ id: props.id });
        const { shipments, stock_orders_items } =
          await cbedStore.fetchIncludesCbed({
            id: props.id,
            isCount: true,
            includes: ['shipments', 'stock_orders_items']
          });
        WI = stock_orders_items || [];
        state.shipmentsList = shipments || [];
      }
      break;
    case EntityTypes.product:
      {
        state.izdels = await productStore.getAllProductById({
          id: props.id
        });
        const { shipments, stock_orders_items } =
          await productStore.fetchIncludesProduct({
            id: state.izdels?.id,
            includes: ['shipments', 'stock_orders_items']
          });
        WI = stock_orders_items || [];
        state.shipmentsList = shipments || [];
      }
      break;
    default:
      state.loader = false;
      return destroyModalF();
  }

  counAllKolvoIzd({ izd: state.izdels, type: props.type });
  sortedShipmentsAndWorkings({ izd: state.izdels, type: props.type }, WI);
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
.not-deficit {
  background: #a7a7a7;
  opacity: 0.6;
}
</style>
