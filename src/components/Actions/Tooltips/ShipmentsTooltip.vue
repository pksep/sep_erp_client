<template>
  <div class="tooltiptext" data-testid="ShipmentsTooltip-tooltiptext-container">
    <table data-testid="ShipmentsTooltip-table">
      <thead data-testid="ShipmentsTooltip-thead">
        <tr data-testid="ShipmentsTooltip-thead-row">
          <th data-testid="ShipmentsTooltip-thead-row-articl">
            Артикул изделия
          </th>
          <th data-testid="ShipmentsTooltip-thead-row-date-by-urgency">
            Дата по срочности
          </th>
          <th data-testid="ShipmentsTooltip-thead-row-date-shipments">
            Дата план. отгрузки
          </th>
          <th data-testid="ShipmentsTooltip-thead-row-status">Статус</th>
          <th data-testid="ShipmentsTooltip-thead-row-buyer">Покупатель</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="ShipmentsTooltip-tbody">
        <tr class="td-row" data-testid="ShipmentsTooltip-tbody-row">
          <td data-testid="ShipmentsTooltip-tbody-row-articl">
            {{ state.entity?.product?.articl }}
          </td>
          <td data-testid="ShipmentsTooltip-tbody-row-date-by-urgency">
            {{ dateToFormat(state.entity?.date_by_urgency) }}
          </td>
          <td data-testid="ShipmentsTooltip-tbody-row-date-shipments">
            {{ dateToFormat(state.entity?.date_shipments) }}
          </td>
          <td data-testid="ShipmentsTooltip-tbody-row-status">
            {{ state.entity?.status }}
          </td>
          <td data-testid="ShipmentsTooltip-tbody-row-buyer">
            {{ state.entity?.buyer?.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="ShipmentsTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { dateToFormat } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const shipmentsStore = useShipmentStore();

const state = reactive({
  loader: false,
  entity: null
});

const getShipmentsInfo = async (
  shipmentId: number
): Promise<void | boolean> => {
  if (!shipmentId) return false;
  try {
    state.loader = true;
    state.entity = await shipmentsStore.fetchAllShipmentsById({
      id: shipmentId,
      light: true
    });
    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getShipmentsInfo(props.entityId);
  state.loader = false;
});
</script>
