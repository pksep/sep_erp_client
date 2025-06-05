<template>
  <ModalRight
    v-bind="props"
    width="758px"
    @close="closeModal"
    class="modal-sh-complit-list"
  >
    <template #title>Список Отгрузок</template>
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
          v-if="state.selectShipment?.length"
          data-testid="ModalShComplitList-Table-Buyers"
        >
          <template #head>
            <YHeadTableRowNew data-testid="ModalShComplitList-RowBuyers">
              <YTableTh
                data-testid="ModalShComplitList-TableHeader-NumberOrder"
                rowspan="2"
              >
                № Отгрузки
              </YTableTh>
              <YTableTh
                rowspan="2"
                data-testid="ModalShComplitList-TableHeader-DateShipmentFakt"
              >
                Дата Отгрузки
              </YTableTh>
              <YTableTh rowspan="1" colspan="2">Отгруженные заказы</YTableTh>
            </YHeadTableRowNew>
            <YHeadTableRowNew>
              <YTableTh
                data-testid="ModalShComplitList-TableHeader-NumberOrder"
                rowspan="2"
              >
                Номер заказа
              </YTableTh>
              <YTableTh
                data-testid="ModalShComplitList-TableHeader-Shipped"
                colspan="1"
              >
                Отгружено по заказу
              </YTableTh>
            </YHeadTableRowNew>
          </template>
          <template #body>
            <YTableRowNew
              v-for="(shComplit, i) of state.selectShipment"
              :key="i"
              :data-testid="`ModalShComplitList-Tbody${i}`"
            >
              <YTableTd
                v-if="shComplit.rowSpan"
                :rowspan="shComplit.rowSpan"
                data-testid="ModalShComplitList-Tbody-NumberComplit"
              >
                {{ shComplit.number_complit }}
              </YTableTd>
              <YTableTd
                v-if="shComplit.rowSpan"
                :rowspan="shComplit.rowSpan"
                data-testid="ModalShComplitList-Tbody-DateShipmentsFakt"
              >
                {{ dateToFormat(shComplit.date_shipments_fakt) }}
              </YTableTd>
              <YTableTd
                v-if="!shComplit.rowSpan"
                class="center"
                data-testid="ModalShComplitList-Tbody-NumberOrder"
              >
                {{ shComplit?.number_order }}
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

  <ModalShipments
    :open="state.modalShipmentKey"
    :id-shipments="state.selectShipmentId"
    :data-testid="`ModalShComplitList-modal-Shipments${state.selectShComplitId}`"
    @unmount-close="unmountCloseShipmentModal"
  />
  <div v-if="state.selectShComplitId">
    <ModalShComlitUpdate
      :key="state.shComplitModalKey"
      :complit="{ id: state.selectShComplitId }"
      :data-testid="`ModalShComplitList-Modal-ShComplitUpdate${state.selectShipmentId}`"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Склад: Задачи на отгрузку
 * [DiscoveryConditions]:
 * Кликнул на заказ => "Открыть отгрузки"
 */

import { reactive, watch } from 'vue';
import { IModalShComplitList } from '@/components/Sclad/interfaces/interfaces';
import { useShipmentStore } from '@/stores/shipments';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalRight from '@/UI/ModalRight.vue';

const shipmentsStore = useShipmentStore();

const emit = defineEmits(['close']);
const props = withDefaults(defineProps<IModalShComplitList>(), {});

const state = reactive({
  loader: false,
  shComplitModalKey: null,
  selectShipmentId: null,
  modalShipmentKey: null,
  selectShComplitId: null,
  selectShipment: null
});

const closeModal = () => {
  emit('close');
};

const openShComplit = (shComplitId: number): void => {
  state.shComplitModalKey = random(1, 999);
  state.selectShComplitId = shComplitId;
};

const openShipmentModal = (shipmentId: number): void => {
  state.modalShipmentKey = true;
  state.selectShipmentId = shipmentId;
};

const unmountCloseShipmentModal = (): void => {
  state.modalShipmentKey = false;
};

watch(
  () => props.open,
  async () => {
    if (!props.shipmentId) return closeModal();
    state.loader = true;
    const res = await shipmentsStore.fetchGetOneShipment(props.shipmentId);

    const data = [];
    res?.sh_complits?.forEach(element => {
      const object = {};
      object.rowSpan = element.shipments?.length + 1;
      object.number_complit = element.number_complit;
      object.date_shipments_fakt = element.date_shipments_fakt;

      data.push(object);

      element.shipments.forEach((shipment, index) => {
        const object = {};

        object.number_order = shipment.number_order;
        object.kol = element.shipped_shipments.find(
          sh => sh.id === shipment.id
        )?.shipped;
        data.push(object);
      });
    });

    state.selectShipment = data;
    console.log(state.selectShipment);
    state.loader = false;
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
</style>
