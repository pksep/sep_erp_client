<template>
  <div class="tooltiptext" data-testid="ShComplitTooltip-tooltiptext-container">
    <table data-testid="ShComplitTooltip-table">
      <thead data-testid="ShComplitTooltip-thead">
        <tr data-testid="ShComplitTooltip-thead-row">
          <th data-testid="ShComplitTooltip-thead-row-number-order">
            Номер заказа
          </th>
          <th data-testid="ShComplitTooltip-thead-row-date-order">
            Дата заказа
          </th>
          <th data-testid="ShComplitTooltip-thead-row-date-shipments-fakt">
            Дата отгрузки
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="ShComplitTooltip-tbody">
        <tr class="td-row" data-testid="ShComplitTooltip-tbody-row">
          <td data-testid="ShComplitTooltip-tbody-row-number-order">
            {{ state.entity.number_order }}
          </td>
          <td data-testid="ShComplitTooltip-tbody-row-date-order">
            {{ dateToFormat(state.entity.date_order) }}
          </td>
          <td data-testid="ShComplitTooltip-tbody-row-date-shipments-fakt">
            {{ dateToFormat(state.entity.date_shipments_fakt) }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="ShComplitTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import { useShipmentStore } from '@/stores/shipments';
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { dateToFormat } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const shipmentsStore = useShipmentStore();

const state = reactive({
  loader: false,
  entity: null
});

const getShComplitStore = async (
  shComplitId: number
): Promise<void | boolean> => {
  if (!shComplitId) return false;
  try {
    state.loader = true;
    state.entity = await shipmentsStore.fetchShComplitById(shComplitId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getShComplitStore(props.entityId);
  state.loader = false;
});
</script>
