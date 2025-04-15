<template>
  <div class="information-block" :data-testid="props.dataTestId">
    <h3 data-testid="PZInformationBlock-Header">Заказы покупателя</h3>
    <table data-testid="PZInformationBlock-Table">
      <thead data-testid="PZInformationBlock-Table-Thead">
        <tr data-testid="PZInformationBlock-Table-TheadTableRow">
          <th data-testid="PZInformationBlock-Table-Th-Number">№</th>
          <th data-testid="PZInformationBlock-Table-Th-NumberOrder">
            Выбранные заказы покупателя
          </th>
          <th data-testid="PZInformationBlock-Table-Th-DateUrgency">
            Дата по срочности
          </th>
          <th data-testid="PZInformationBlock-Table-Th-DateShipments">
            Дата план. отгрузки
          </th>
        </tr>
      </thead>
      <tbody data-testid="PZInformationBlock-Table-Tbody">
        <tr
          v-for="(shipment, inx) of state.shipments"
          :key="shipment.id"
          class="td-row"
          @click="openShipments(shipment.id)"
          :data-testid="`PZInformationBlock-Table-Tr${shipment.id}`"
        >
          <td
            :data-testid="`PZInformationBlock-Table-Td-Number-${shipment.id}`"
          >
            {{ inx + 1 }}
          </td>
          <td
            :data-testid="`PZInformationBlock-Table-Td-NumberOrder-${shipment.id}`"
          >
            {{ shipment.number_order }}
          </td>
          <td
            :data-testid="`PZInformationBlock-Table-Td-DateUrgency-${shipment.id}`"
          >
            {{ shipment.dateByUrgency }}
          </td>
          <td
            :data-testid="`PZInformationBlock-Table-Td-DateShipments-${shipment.id}`"
          >
            {{ shipment.dateShipments }}
          </td>
        </tr>
      </tbody>
    </table>
    <ModalShipments
      :key="state.keyModalShipments"
      v-if="state.shipId && state.keyModalShipments"
      :id_shipments="state.shipId"
      :data-testid="`PZInformationBlock-ModalShipments${state.shipId}`"
    />
  </div>
</template>

<script lang="ts" setup>
import { useShipmentStore } from '@/stores/shipments';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import { onMounted, reactive, watch } from 'vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments';

export interface IPropsInformationBlocks {
  shipmentIds: number[];
  dataTestId?: string;
}
const shipmentStore = useShipmentStore();

const props = withDefaults(defineProps<IPropsInformationBlocks>(), {
  dataTestId: 'PZInformationBlock'
});

const state = reactive({
  shipments: [],
  shipId: null,
  keyModalShipments: null
});

watch(
  () => props.shipmentIds,
  newVal => {
    fetchData(newVal);
  }
);

const openShipments = (_id: number): void => {
  state.shipId = _id;
  state.keyModalShipments = random(1, 999);
};

const fetchData = async (shipmentIds: number[]): Promise<void> => {
  if (!shipmentIds) return;

  const shipments = await shipmentStore.fetchAttributes({
    shipmentIds,
    attributes: ['id', 'number_order', 'date_by_urgency', 'date_shipments']
  });

  if (shipments) {
    state.shipments = shipments.map(ship => ({
      ...ship,
      dateByUrgency: dateToFormat(ship.date_by_urgency),
      dateShipments: dateToFormat(ship.date_shipments)
    }));
  }
};

onMounted(async () => await fetchData(props.shipmentIds));
</script>

<style scoped>
.information-block {
  width: 450px;
}
</style>
