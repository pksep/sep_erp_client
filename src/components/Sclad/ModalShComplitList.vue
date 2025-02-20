<template>
  <Loader v-if="state.loader" data-testid="ModalShComplitList-loader" />
  <div
    v-else
    class="right-menu-modal"
    data-testid="ModalShComplitList-right-menu-modal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalShComplitList-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalShComplitList-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalShComplitList-hiddens">
        <h3 data-testid="ModalShComplitList-title">Список Отгрузок</h3>
        <p data-testid="ModalShComplitList-type-name">
          Для

          <strong data-testid="ModalShComplitList-type-product">Заказа:</strong>

          ><span npo-copy data-testid="ModalShComplitList-name">
            &nbsp;{{ state.getOneShipments?.number_order }}
          </span>
        </p>

        <div class="block">
          <table
            v-if="state.getOneShipments.sh_complits.length"
            data-testid="ModalShComplitList-table-buyers"
          >
            <thead
              class="fixed_table_85"
              data-testid="ModalShComplitList-thead-buyers"
            >
              <tr data-testid="ModalShComplitList-thead-row-buyers">
                <th
                  data-testid="ModalShComplitList-thead-TableHeader-number-order"
                  rowspan="2"
                >
                  № Отгрузки
                </th>
                <th
                  rowspan="2"
                  data-testid="ModalShComplitList-thead-TableHeader-date-shipment-fakt"
                >
                  Дата Отгрузки
                </th>
                <th rowspan="1" colspan="2">Отгруженные заказы</th>
              </tr>
              <tr>
                <th
                  data-testid="ModalShComplitList-TableHeader-number-order"
                  rowspan="2"
                >
                  Номер заказа
                </th>
                <th
                  data-testid="ModalShComplitList-TableHeader-shipped"
                  colspan="1"
                >
                  Отгружено по заказу
                </th>
              </tr>
            </thead>

            <tbody
              v-for="shComplit of state.getOneShipments?.sh_complits"
              :key="shComplit?.id"
              @click="() => openShComplit(shComplit.id)"
              data-testid="ModalShComplitList-tbody"
            >
              <tr class="td-row" data-testid="ModalShComplitList-tbody-tr-info">
                <td
                  :rowspan="shComplit.shipped_shipments?.length + 1"
                  data-testid="ModalShComplitList-tbody-number-complit"
                >
                  {{ shComplit.number_complit }}
                </td>
                <td
                  :rowspan="shComplit.shipped_shipments?.length + 1"
                  class="center"
                  data-testid="ModalShComplitList-tbody-date-shipments-fakt"
                >
                  {{ dateToFormat(shComplit.date_shipments_fakt) }}
                </td>
              </tr>

              <tr
                v-for="shippedShipment of shComplit.shipped_shipments"
                :key="shippedShipment"
              >
                <td
                  class="center"
                  data-testid="ModalShComplitList-tbody-number-order"
                >
                  {{
                    shComplit.shipments?.find(
                      shipment => shippedShipment.id === shipment.id
                    )?.number_order
                  }}
                </td>
                <td
                  class="center"
                  data-testid="ModalShComplitList-tbody-shipped"
                >
                  {{ shippedShipment.shipped }}
                </td>
              </tr>
            </tbody>
          </table>
          <span v-else data-testid="ModalShComplitList-no-orders-buyers"
            >Отгрузок нет
          </span>
        </div>
      </div>
    </div>
  </div>
  <div v-if="state.selectShipmentId">
    <ShComplit
      :sh_complit_id="state.selectShipmentId"
      :ship="state.getOneShipments"
      :key="state.shComplitModalKey"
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

import { reactive, onBeforeMount, computed } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { IModalShComplitList } from '@/components/Sclad/interfaces/interfaces';
import ShComplit from '@/components/IssueShipment/ShComplit';
import { useShipmentStore } from '@/stores/shipments';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import { random } from 'lodash';

const shipmentsStore = useShipmentStore();

const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalShComplitList>(), {});

const state = reactive({
  loader: false,
  shComplitModalKey: null,
  selectShipmentId: null,
  getOneShipments: computed(() => shipmentsStore.getOneShipments)
});

const openShComplit = (shComplitId: number): void => {
  state.shComplitModalKey = random(1, 999);
  state.selectShipmentId = shComplitId;
};
onBeforeMount(async () => {
  if (!props.shipmentId) return destroyModalF();
  state.loader = true;
  await shipmentsStore.fetchGetOneShipment(props.shipmentId);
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
