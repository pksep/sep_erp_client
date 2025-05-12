<template>
  <div :data-testid="props.dataTestid">
    <Loader v-if="state.loader" data-testid="ModalShComplitList-Loader" />
    <div
      v-else
      class="right-menu-modal"
      data-testid="ModalShComplitList-RightMenuModal"
    >
      <div
        :class="destroyModalLeft"
        @click="destroyModalF('unmount')"
        data-testid="ModalShComplitList-DestroyModalLeft"
      ></div>
      <div
        :class="destroyModalRight"
        data-testid="ModalShComplitList-DestroyModalRight"
      >
        <div :style="hiddens" data-testid="ModalShComplitList-Hiddens">
          <h3 data-testid="ModalShComplitList-Title">Список Отгрузок</h3>
          <p data-testid="ModalShComplitList-Type-Name">
            Для

            <strong data-testid="ModalShComplitList-Type-Product"
              >Заказа:</strong
            >

            ><span npo-copy data-testid="ModalShComplitList-Name">
              &nbsp;{{ state.selectShipment?.number_order }}
            </span>
          </p>

          <div class="block" data-testid="ModalShComplitList-Table-Block">
            <table
              v-if="state.selectShipment?.sh_complits.length"
              data-testid="ModalShComplitList-Table-Buyers"
            >
              <thead
                class="fixed_table_85"
                data-testid="ModalShComplitList-Buyers"
              >
                <tr data-testid="ModalShComplitList-RowBuyers">
                  <th
                    data-testid="ModalShComplitList-TableHeader-NumberOrder"
                    rowspan="2"
                  >
                    № Отгрузки
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalShComplitList-TableHeader-DateShipmentFakt"
                  >
                    Дата Отгрузки
                  </th>
                  <th rowspan="1" colspan="2">Отгруженные заказы</th>
                </tr>
                <tr>
                  <th
                    data-testid="ModalShComplitList-TableHeader-NumberOrder"
                    rowspan="2"
                  >
                    Номер заказа
                  </th>
                  <th
                    data-testid="ModalShComplitList-TableHeader-Shipped"
                    colspan="1"
                  >
                    Отгружено по заказу
                  </th>
                </tr>
              </thead>

              <tbody
                v-for="shComplit of state.selectShipment?.sh_complits"
                :key="shComplit?.id"
                @dblclick.stop="() => openShComplit(shComplit.id)"
                :data-testid="`ModalShComplitList-Tbody${shComplit.id}`"
              >
                <tr
                  class="td-row"
                  data-testid="ModalShComplitList-Tbody-TableRowInfo"
                >
                  <td
                    :rowspan="shComplit.shipped_shipments?.length + 1"
                    data-testid="ModalShComplitList-Tbody-NumberComplit"
                  >
                    {{ shComplit.number_complit }}
                  </td>
                  <td
                    :rowspan="shComplit.shipped_shipments?.length + 1"
                    class="center"
                    data-testid="ModalShComplitList-Tbody-DateShipmentsFakt"
                  >
                    {{ dateToFormat(shComplit.date_shipments_fakt) }}
                  </td>
                </tr>

                <tr
                  class="td-row"
                  @dblclick.stop="() => openShipmentModal(shippedShipment.id)"
                  v-for="shippedShipment of shComplit.shipped_shipments"
                  :key="shippedShipment"
                  :data-testid="`ModalShComplitList-Tbody${shComplit.id}-NumberOrder${shippedShipment.id}`"
                >
                  <td
                    class="center"
                    data-testid="ModalShComplitList-Tbody-NumberOrder"
                  >
                    {{
                      shComplit.shipments?.find(
                        shipment => shippedShipment.id === shipment.id
                      )?.number_order
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalShComplitList-Tbody-Shipped"
                  >
                    {{ shippedShipment.shipped }}
                  </td>
                </tr>
              </tbody>
            </table>
            <span v-else data-testid="ModalShComplitList-NoOrdersBuyers"
              >Отгрузок нет
            </span>
          </div>
        </div>
      </div>
    </div>
    <ModalShipments
      :open="state.modalShipmentKey"
      :id_shipments="state.selectShipmentId"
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
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Склад: Задачи на отгрузку
 * [DiscoveryConditions]:
 * Кликнул на заказ => "Открыть отгрузки"
 */

import { reactive, onBeforeMount } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { IModalShComplitList } from '@/components/Sclad/interfaces/interfaces';
import { useShipmentStore } from '@/stores/shipments';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';

const shipmentsStore = useShipmentStore();

const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalShComplitList>(), {});

const state = reactive({
  loader: false,
  shComplitModalKey: null,
  selectShipmentId: null,
  modalShipmentKey: null,
  selectShComplitId: null,
  selectShipment: null
});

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

onBeforeMount(async () => {
  if (!props.shipmentId) return destroyModalF();
  state.loader = true;
  state.selectShipment = await shipmentsStore.fetchGetOneShipment(
    props.shipmentId
  );
  state.loader = false;
});
</script>

<style scoped>
.fixed_table_85-1,
.fixed_table_85-2,
.fixed_table_85 {
  height: 100%;
  position: sticky;
  background: #b6b6b6;
}
</style>
