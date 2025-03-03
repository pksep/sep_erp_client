<template>
  <section :data-testid="props.dataTestid">
    <Loader v-if="state.loader" data-testid="ModalShipmentsToIzed-Loader" />
    <div
      v-else
      class="right-menu-modal"
      data-testid="ModalShipmentsToIzed-RightMenu-Modal"
    >
      <div
        :class="destroyModalLeft"
        @click="destroyModalF('unmount')"
        data-testid="ModalShipmentsToIzed-DestroyModalLeft"
      ></div>
      <div
        :class="destroyModalRight"
        data-testid="ModalShipmentsToIzed-DestroyModalRight"
      >
        <div :style="hiddens" data-testid="ModalShipmentsToIzed-Hiddens">
          <h3 data-testid="ModalShipmentsToIzed-Title">Список заказов</h3>
          <p v-if="state.izdels" data-testid="ModalShipmentsToIzed-Type-Name">
            Для
            <strong
              v-if="props?.type === EntityTypes.cbed"
              data-testid="ModalShipmentsToIzed-Type-Cbed"
              >Сборки:</strong
            >
            <strong
              v-if="props?.type === EntityTypes.detal"
              data-testid="ModalShipmentsToIzed-Type-Detal"
              >Детали:</strong
            >
            <strong
              v-if="props?.type === EntityTypes.product"
              data-testid="ModalShipmentsToIzed-Type-Product"
              >Изделия:</strong
            >
            <strong
              v-if="props?.type === EntityTypes.material"
              data-testid="ModalShipmentsToIzed-Type-Material"
              >Материала:</strong
            ><span npo-copy data-testid="ModalShipmentsToIzed-Name">
              &nbsp;{{ state.izdels?.name }}
            </span>
          </p>
          Обозначение:
          <strong npo-copy data-testid="ModalShipmentsToIzed-Designation">{{
            state.izdels?.designation
          }}</strong>
          <p v-if="props.type !== EntityTypes.product">
            Потребность по заказам склада:
            <strong class="href hover" @click="openNeedsShipmentsToSclad">{{
              state.izdels.deficit_by_sclad
            }}</strong>
          </p>
          <p data-testid="ModalShipmentsToIzed-CountOfSclad">
            Количество на складе:
            <strong data-testid="ModalShipmentsToIzed-CountOfSclad-Quantity">{{
              state.izdels.quantity
            }}</strong>
          </p>
          <br /><span
            class="title_block"
            data-testid="ModalShipmentsToIzed-Title-Block"
            >Заказы покупателей:</span
          >
          <div class="block" data-testid="ModalShipmentsToIzed-Table-Block">
            <table
              v-if="state.shipmentsList.length"
              data-testid="ModalShipmentsToIzed-Table-Buyers"
            >
              <thead data-testid="ModalShipmentsToIzed-Thead-Buyers">
                <tr data-testid="ModalShipmentsToIzed-Thead-RowBuyers">
                  <th data-testid="ModalShipmentsToIzed-Thead-Order">
                    № Заказа
                  </th>
                  <th data-testid="ModalShipmentsToIzed-Thead-DateOrder">
                    Дата Заказа
                  </th>
                  <th data-testid="ModalShipmentsToIzed-Thead-DateByShipments">
                    Дата по срочности
                  </th>
                  <th data-testid="ModalShipmentsToIzed-Thead-DatePlanShipping">
                    Дата план. отгрузки
                  </th>
                  <th data-testid="ModalShipmentsToIzed-Thead-ColvoOrder">
                    Кол-во Изделий на Заказ
                  </th>
                  <th data-testid="ModalShipmentsToIzed-Thead-DeficitOrder">
                    Дефицит на заказ
                  </th>
                </tr>
              </thead>

              <tbody data-testid="ModalShipmentsToIzed-Tbody">
                <tr
                  v-for="shipment of state.shipmentsList"
                  :key="shipment?.id"
                  :class="{
                    'td-row': true,
                    'not-deficit': shipment?.deficitByShipments === 0
                  }"
                  @click="openShipments(shipment.id)"
                  :data-testid="`ModalShipmentsToIzed-Tbody-List${shipments.id}`"
                >
                  <td data-testid="ModalShipmentsToIzed-Tbody-NumberOrder">
                    {{ shipment.number_order }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShipmentsToIzed-Tbody-DateOrder"
                  >
                    {{ dateToFormat(shipment.date_order) }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShipmentsToIzed-Tbody-DateByUrgency"
                  >
                    {{ dateToFormat(shipment?.date_by_urgency) }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShipmentsToIzed-Tbody-DateShipments"
                  >
                    {{ dateToFormat(shipment?.date_shipments) }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShipmentsToIzed-Tbody-CountPerShipment"
                  >
                    {{ shipment?.countPerShipment }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShipmentsToIzed-Tbody-DeficitByShipments"
                  >
                    {{ shipment?.deficitByShipments }}
                  </td>
                </tr>
              </tbody>
            </table>
            <span v-else data-testid="ModalShipmentsToIzed-noOrders"
              >Заказов нет
            </span>
          </div>
          <div style="margin: 10px" data-testid="ModalShipmentsToIzed-Total">
            <strong data-testid="ModalShipmentsToIzed-TotalLabel"
              >Всего: {{ state.allKolvo }}</strong
            >
          </div>

          <div
            v-if="!props.only_byer_order"
            data-testid="ModalShipmentsToIzed-ScladOrders"
          >
            <p data-testid="ModalShipmentsToIzed-TitleSclad-Orders">
              Заказы склада:
            </p>
            <div
              class="block"
              data-testid="ModalShipmentsToIzed-TableSclad-Block"
            >
              <table
                v-if="state.stockOrders.length"
                data-testid="ModalShipmentsToIzed-Table-Sclad"
              >
                <thead data-testid="ModalShipmentsToIzed-Thead-Sclad">
                  <tr data-testid="ModalShipmentsToIzed-Thead-RowSclad">
                    <th data-testid="ModalShipmentsToIzed-TheadSclad-Number">
                      № Заказа
                    </th>
                    <th data-testid="ModalShipmentsToIzed-TheadSclad-Date">
                      Дата Заказа
                    </th>
                    <th data-testid="ModalShipmentsToIzed-TheadSclad-Colvo">
                      Кол-во Изделий на Заказ
                    </th>
                    <th
                      data-testid="ModalShipmentsToIzed-TheadSclad-Capitalized"
                    >
                      Оприходовано по заказу
                    </th>
                  </tr>
                </thead>
                <tbody data-testid="ModalShipmentsToIzed-Tbody-Sclad">
                  <tr
                    v-for="work of state.stockOrders"
                    :key="work.id"
                    @click="openScladShipments(work)"
                    class="td-row"
                    :data-testid="`ModalShipmentsToIzed-TbodySclad-StockOrder${work.id}`"
                  >
                    <td data-testid="ModalShipmentsToIzed-TbodySclad-Number">
                      {{ work?.stock_order?.number_order + '_' + work.id }}
                    </td>
                    <td
                      class="center"
                      data-testid="ModalShipmentsToIzed-TbodySclad-DateOrder"
                    >
                      {{
                        work?.stock_order?.date_order
                          ? dateToFormat(work?.stock_order?.date_order)
                          : '-'
                      }}
                    </td>

                    <td
                      class="center"
                      data-testid="ModalShipmentsToIzed-TbodySclad-CountShipments"
                    >
                      {{ work.count_shipments }}
                    </td>
                    <td
                      class="center"
                      data-testid="ModalShipmentsToIzed-TbodySclad-CountCreate"
                    >
                      {{ work.count_create }}
                    </td>
                  </tr>
                </tbody>
              </table>
              <span v-else data-testid="ModalShipmentsToIzed-noOrdersSclad"
                >Заказов нет
              </span>
            </div>
            <div
              style="margin: 10px"
              data-testid="ModalShipmentsToIzed-ScladTotal"
            >
              <p data-testid="ModalShipmentsToIzed-ScladTotalLabel1">
                <strong
                  data-testid="ModalShipmentsToIzed-ScladTotal-Label1Strong"
                  >Итого по заказам: {{ state.allKolvoSclad }}</strong
                >
              </p>
              <p data-testid="ModalShipmentsToIzed-ScladTotal-Label2">
                <strong
                  data-testid="ModalShipmentsToIzed-ScladTotal-Label2Strong"
                  >Осталось сделать: {{ state.allKolvoLeftToDo }}</strong
                >
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <ModalShipments
      :key="state.keyModalShipments"
      v-if="state.shipmentsId"
      :id_shipments="state.shipmentsId"
      :data-testid="`ModalShipmentsToIzed-ModalShipments${state.shipmentsId}`"
    />
    <ModalWorker
      :select-stock-order-id="state.selectScladOrderId"
      v-if="state.selectScladOrderId"
      :key="state.keyScladOrder"
      :acess="props.acess"
      :data-testid="`ModalShipmentsToIzed-ModalWorker${state.shipmentsId}`"
      @unmount-update-treatment="unmountUpdateTreatment"
      @unmount-delete-treatment="unmountDeleteTreatment"
      @unmount-delete-stock-order="unmountDeleteStockOrder"
    />
    <ModalNeedShipmentsToSclad
      :id="props.id"
      :key="state.modalNeedShipKey"
      :type="props.type"
      :data-testid="`ModalShipmentsToIzed-ModalNeedShipmentsToSclad${state.shipmentsId}`"
      v-if="state.modalNeedShipKey && props.id"
    />
  </section>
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
          await detalStore.fetchGetShipmentsAndOrders(props.id);
        WI = stock_orders_items || [];
        state.shipmentsList = shipments || [];
      }
      break;
    case EntityTypes.cbed:
      {
        state.izdels = await cbedStore.getOneCbEdById({ id: props.id });
        const { shipments, stock_orders_items } =
          await cbedStore.fetchGetShipmentsAndOrders(props.id);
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
