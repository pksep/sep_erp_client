<template>
  <Loader
    v-if="state.loader"
    data-testid="ModalShipmentsToIzedUpdated-Loader"
  />
  <div
    v-else
    class="right-menu-modal"
    data-testid="ModalShipmentsToIzedUpdated-ModalContainer"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF()"
      data-testid="ModalShipmentsToIzedUpdated-ModalCloseLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalShipmentsToIzedUpdated-ModalContent"
    >
      <div :style="hiddens">
        <h3 data-testid="ModalShipmentsToIzedUpdated-Title">
          Спецификации данных задач на отгрузку будут обновлены
        </h3>
        <p
          v-if="state.izdels"
          data-testid="ModalShipmentsToIzedUpdated-IzdelName"
        >
          Для
          <strong
            v-if="props?.type === EntityTypes.product"
            data-testid="ModalShipmentsToIzedUpdated-IzdelType"
            >Изделия:</strong
          >
          {{ state.izdels?.name
          }}<span data-testid="ModalShipmentsToIzedUpdated-IzdelNameValue">{{
            state.izdels?.name
          }}</span>
        </p>
        Обозначение:
        <strong data-testid="ModalShipmentsToIzedUpdated-IzdelDesignation">{{
          state.izdels?.designation
        }}</strong>
        <br /><span
          class="title_block"
          data-testid="ModalShipmentsToIzedUpdated-OrdersTitle"
          >Заказы покупателей:</span
        >

        <div
          class="block"
          data-testid="ModalShipmentsToIzedUpdated-OrdersBlock"
        >
          <table
            v-if="state.shipmentsArr.length"
            data-testid="ModalShipmentsToIzedUpdated-OrdersTable"
          >
            <thead data-testid="ModalShipmentsToIzedUpdated-OrdersTableHeader">
              <tr
                data-testid="ModalShipmentsToIzedUpdated-OrdersTableHeaderRow"
              >
                <th
                  data-testid="ModalShipmentsToIzedUpdated-OrdersTableHeaderOrderNumber"
                >
                  № Заказа
                </th>
                <th
                  data-testid="ModalShipmentsToIzedUpdated-OrdersTableHeaderOrderDate"
                >
                  Дата Заказа
                </th>
                <th
                  data-testid="ModalShipmentsToIzedUpdated-OrdersTableHeaderBuyer"
                >
                  Покупатель
                </th>
              </tr>
            </thead>

            <tbody data-testid="ModalShipmentsToIzedUpdated-OrdersTableBody">
              <tr
                v-for="shipment of state.shipmentsArr"
                :key="shipment?.id"
                class="td-row"
                data-testid="ModalShipmentsToIzedUpdated-OrdersTableRow"
              >
                <td
                  @click="openShipments(shipment.id)"
                  data-testid="ModalShipmentsToIzedUpdated-OrdersTableOrderNumber"
                >
                  {{ shipment.number_order
                  }}<span
                    data-testid="ModalShipmentsToIzedUpdated-OrdersTableOrderNumberValue"
                    >{{ shipment.number_order }}</span
                  >
                </td>
                <td
                  class="center"
                  data-testid="ModalShipmentsToIzedUpdated-OrdersTableOrderDate"
                >
                  {{ dateToFormat(shipment.date_order)
                  }}<span
                    data-testid="ModalShipmentsToIzedUpdated-OrdersTableOrderDateValue"
                    >{{ dateToFormat(shipment.date_order) }}</span
                  >
                </td>
                <td
                  class="center"
                  data-testid="ModalShipmentsToIzedUpdated-OrdersTableBuyer"
                >
                  {{ shipment?.buyer?.name || '-'
                  }}<span
                    data-testid="ModalShipmentsToIzedUpdated-OrdersTableBuyerValue"
                    >{{ shipment?.buyer?.name || '-' }}</span
                  >
                </td>
              </tr>
            </tbody>
          </table>
          <span v-else data-testid="ModalShipmentsToIzedUpdated-NoOrders"
            >Заказов нет
          </span>
        </div>

        <div
          class="btn-control"
          data-testid="ModalShipmentsToIzedUpdated-ButtonControl"
        >
          <button
            class="btn-add btn-small"
            @click="changeSpecification"
            data-testid="ModalShipmentsToIzedUpdated-ChangeSpecificationButton"
          >
            Изменить спецификацию<span
              data-testid="ModalShipmentsToIzedUpdated-ChangeSpecificationButtonText"
              >Изменить спецификацию</span
            >
          </button>
          <button
            class="btn-black btn-small"
            @click="closeuUpdate"
            data-testid="ModalShipmentsToIzedUpdated-CancelButton"
          >
            Отменить<span
              data-testid="ModalShipmentsToIzedUpdated-CancelButtonText"
              >Отменить</span
            >
          </button>
        </div>
      </div>
    </div>
  </div>
  <ModalShipments
    :key="state.keyModalShipments"
    v-if="state.shipmentsId"
    :id_shipments="state.shipmentsId"
    data-testid="ModalShipmentsToIzedUpdated-ModalShipments"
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

const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalShipmentsToIzedProps>(), {});

const state = reactive({
  keyModalShipments: random(1, 999),
  shipmentsId: null,
  shipmentsArr: [],
  allKolvoSclad: 0,
  allKolvoLeftToDo: 0,
  loader: true,
  izdels: null
});
const { sortedShipmentsAndWorkings } = useShipmentsForIzd(state);

const openShipments = id => {
  state.keyModalShipments = random(1, 999);
  state.shipmentsId = id;
};

const closeuUpdate = () => {
  destroyModalF();
};

const changeSpecification = () => {
  emit(
    'unmount',
    state.shipmentsArr.map(shipment => shipment.id)
  );
  return destroyModalF();
};

const computedShipments = async () => {
  state.loader = true;

  state.izdels = await productStore.getAllProductById({
    id: props.id
  });
  const { shipments } = await productStore.fetchIncludesProduct({
    id: state.izdels?.id,
    includes: ['shipments']
  });

  state.shipmentsArr =
    shipments.map(shipment => {
      return { ...shipment };
    }) || [];

  sortedShipmentsAndWorkings({ izd: state.izdels, type: props.type });
  if (!state.shipmentsArr.length) return destroyModalF('unmount', []);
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
