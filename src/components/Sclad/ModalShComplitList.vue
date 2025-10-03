<template>
  <ModalRight
    v-bind="props"
    width="758px"
    @close="closeModal"
    class="modal-sh-complit-list"
  >
    <template #title>Список отгрузок</template>
    <div data-testid="ModalShComplitList-Hiddens">
      <p
        class="modal-sh-complit-list-info"
        data-testid="ModalShComplitList-Type-Name"
      >
        <span data-testid="ModalShComplitList-Name">№ заказа:</span> >
        {{ state.selectShipment?.number_order }}
      </p>

      <div
        class="modal-sh-complit-list-block"
        data-testid="ModalShComplitList-Table-Block"
      >
        <YTable
          v-if="state.shipmentList?.length"
          data-testid="ModalShComplitList-Table-Buyers"
        >
          <template #colspan>
            <col style="width: 170px" />
            <col style="width: 165px" />
            <col style="width: 233px" />
            <col />
          </template>
          <template #head>
            <YHeadTableRowNew data-testid="ModalShComplitList-RowBuyers">
              <YTableTh
                data-testid="ModalShComplitList-TableHeader-NumberOrder"
                rowspan="2"
              >
                № отгрузки
              </YTableTh>
              <YTableTh
                rowspan="2"
                style="padding-inline: 50px; line-height: 18px"
                data-testid="ModalShComplitList-TableHeader-DateShipmentFakt"
              >
                Дата отгрузки
              </YTableTh>
              <YTableTh rowspan="1" colspan="2">Отгруженные заказы</YTableTh>
            </YHeadTableRowNew>
            <YHeadTableRowNew>
              <YTableTh
                data-testid="ModalShComplitList-TableHeader-NumberOrder"
                rowspan="2"
                class="border-left blue-title"
              >
                № заказа
              </YTableTh>
              <YTableTh
                data-testid="ModalShComplitList-TableHeader-Shipped"
                colspan="1"
                class="blue-title"
              >
                Отгружено по заказу
              </YTableTh>
            </YHeadTableRowNew>
          </template>
          <template #body>
            <YTableRowNew
              v-for="(shComplit, i) of state.shipmentList"
              :key="i"
              :data-testid="`ModalShComplitList-Tbody${i}`"
              @dblclick.stop="
                () =>
                  shComplit.rowSpan
                    ? openShComplit(shComplit.id)
                    : openShipmentModal(shComplit.id)
              "
            >
              <YTableTd
                v-if="shComplit.rowSpan"
                :rowspan="shComplit.rowSpan"
                data-testid="ModalShComplitList-Tbody-NumberComplit"
                class="border-top"
              >
                {{ shComplit.numberComplit }}
              </YTableTd>
              <YTableTd
                v-if="shComplit.rowSpan"
                :rowspan="shComplit.rowSpan"
                data-testid="ModalShComplitList-Tbody-DateShipmentsFakt"
                class="border-top"
              >
                {{ dateToFormat(shComplit.dateShipmentsFakt) }}
              </YTableTd>
              <YTableTd
                v-if="!shComplit.rowSpan"
                class="border-left"
                data-testid="ModalShComplitList-Tbody-NumberOrder"
              >
                {{ shComplit?.numberOrder }}
              </YTableTd>
              <YTableTd
                v-if="!shComplit.rowSpan"
                class="center"
                data-testid="ModalShComplitList-Tbody-Shipped"
              >
                {{ shComplit.kol }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </YTable>
        <span v-else data-testid="ModalShComplitList-NoOrdersBuyers"
          >Отгрузок нет
        </span>
      </div>
    </div>
  </ModalRight>

  <ModalShComlitUpdate
    :open="!!state.selectShComplitId"
    :complit-id="state.selectShComplitId"
    :data-testid="`ModalShComplitList-Modal-ShComplitUpdate${state.selectShComplitId}`"
    @unmount-close="handleCloseShComlit"
    @unmount-comeback="handleComebackShComplit"
  />

  <ModalShipments
    :open="state.shipmentModal"
    :id-shipments="state.selectShipmentId"
    :data-testid="`ModalShComplitList-modal-Shipments${state.selectShipmentId}`"
    @unmount-close="state.shipmentModal = false"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Склад: Задачи на отгрузку
 * [DiscoveryConditions]:
 * Кликнул на заказ => "Открыть отгрузки"
 */

import { reactive, watch } from 'vue';
import {
  IModalShComplitList,
  ITableShipmentsList
} from '@/components/Sclad/interfaces/interfaces';
import { useShipmentStore } from '@/stores/shipments';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue';

const shipmentsStore = useShipmentStore();

const emit = defineEmits(['close']);
const props = withDefaults(defineProps<IModalShComplitList>(), {});

const state = reactive({
  loader: false,
  selectShipmentId: null,
  shipmentModal: false,
  selectShComplitId: null,
  selectShipment: null,
  shipmentList: [] as ITableShipmentsList[]
});

const closeModal = () => {
  emit('close');
};

const openShComplit = (shComplitId: number): void => {
  state.selectShComplitId = shComplitId;
};

const openShipmentModal = (shipmentId: number): void => {
  state.selectShipmentId = shipmentId;
  state.shipmentModal = true;
};

const handleCloseShComlit = (): void => {
  state.selectShComplitId = null;
};

const handleComebackShComplit = (id: number): void => {
  let isDeleteComplit = false;
  let isFoundComebackComplit = false;
  state.shipmentList = state.shipmentList.filter(shComplit => {
    if (shComplit.id === id) {
      isFoundComebackComplit = true;
      return false;
    }

    if (isFoundComebackComplit && shComplit.numberOrder && !isDeleteComplit) {
      isDeleteComplit = true;
      return false;
    }
    return true;
  });
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.shipmentId) return closeModal();
      state.loader = true;
      state.selectShipment = await shipmentsStore.fetchGetOneShipment(
        props.shipmentId
      );

      const data = [];
      state.selectShipment?.sh_complits?.forEach(shComplit => {
        const object: ITableShipmentsList = {};
        object.rowSpan = shComplit.shipments?.length + 1;
        object.numberComplit = shComplit.number_complit;
        object.dateShipmentsFakt = shComplit.date_shipments_fakt;
        object.id = shComplit.id;

        data.push(object);

        shComplit.shipments.forEach(shipment => {
          const object: ITableShipmentsList = {};

          object.numberOrder = shipment.number_order;
          object.id = shipment.id;
          object.kol = shComplit.shipped_shipments.find(
            sh => sh.id === shipment.id
          )?.shipped;
          data.push(object);
        });
      });

      state.shipmentList = data;

      console.log(state.shipmentList);

      state.loader = false;
    }
  }
);
</script>

<style scoped>
.modal-sh-complit-list-info {
  margin: -5px 0 0;
  font-weight: 400;
  font-size: 18px;
  line-height: 100%;
  letter-spacing: 0;

  & span {
    color: var(--blue1);
  }
}

.modal-sh-complit-list-block {
  margin-top: 10px;
}

.border-left {
  border-left: 0.5px solid var(--border-grey) !important;
}

.border-top {
  border-top: 0.5px solid var(--border-grey) !important;
}

.head-table-row {
  height: 40px;
}

.blue-title {
  line-height: 100% !important;
  color: var(--blue1);
}
</style>
