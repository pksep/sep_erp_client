<template>
  <div class="tooltiptext" data-testid="StockOrderTooltip-TooltiptextContainer">
    <table data-testid="StockOrderTooltip-table">
      <thead data-testid="StockOrderTooltip-thead">
        <tr data-testid="StockOrderTooltip-thead-row">
          <th data-testid="StockOrderTooltip-thead-row-type">Тип</th>
          <th data-testid="StockOrderTooltip-thead-row-number-order">
            Номер заказа
          </th>
          <th data-testid="StockOrderTooltip-thead-row-date-order">
            Дата заказа
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="StockOrderTooltip-tbody">
        <tr class="td-row" data-testid="StockOrderTooltip-tbody-row">
          <td data-testid="StockOrderTooltip-tbody-row-type">
            {{
              $tt(
                `entityNames.${
                  state.entity.stock_order?.type === StockOrderType.metall
                    ? ActionEntityTypes.metaloworking
                    : ActionEntityTypes.ass
                }`
              )
            }}
          </td>
          <td data-testid="StockOrderTooltip-tbody-row-number-order">
            {{ state.entity?.number_order || '-' }}
          </td>
          <td data-testid="StockOrderTooltip-tbody-row-date-order">
            {{ dateToFormat(state.entity?.date_order) }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="StockOrderTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import {
  ActionEntityTypes,
  dateToFormat,
  StockOrderType
} from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const stockOrderStore = useStockOrderStore();

const state = reactive({
  loader: false,
  entity: null
});

const getWorkingInfo = async (workingId: number): Promise<void | boolean> => {
  if (!workingId) return false;
  try {
    state.loader = true;
    state.entity = await stockOrderStore.fetchOneStockOrder(workingId, true);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getWorkingInfo(props.entityId);
  state.loader = false;
});
</script>
