<template>
  <div
    class="tooltiptext"
    data-testid="StockOrderItemTooltip-TooltiptextContainer"
  >
    <table data-testid="StockOrderItemTooltip-table">
      <thead data-testid="StockOrderItemTooltip-thead">
        <tr data-testid="StockOrderItemTooltip-thead-row">
          <th data-testid="StockOrderItemTooltip-thead-row-type">Тип</th>
          <th data-testid="StockOrderItemTooltip-thead-row-number-order">
            Номер заказа
          </th>
          <th data-testid="StockOrderItemTooltip-thead-row-date-order">
            Дата заказа
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="StockOrderItemTooltip-tbody">
        <tr class="td-row" data-testid="StockOrderItemTooltip-tbody-row">
          <td data-testid="StockOrderItemTooltip-tbody-row-type">
            {{
              $tt(
                `entityNames.${
                  state.entity.stock_order?.type === StockOrderType.metall
                    ? ActionEntityTypes.metaloworking
                    : ActionEntityTypes.ass
                }`
              )
            }}
            {{}}
          </td>
          <td data-testid="StockOrderItemTooltip-tbody-row-number-order">
            {{ state.entity.stock_order?.number_order || '-' }}
          </td>
          <td data-testid="StockOrderItemTooltip-tbody-row-date-order">
            {{ dateToFormat(state.entity.stock_order?.date_order) }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="StockOrderItemTooltip-loader" />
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

const getStockOrderItemInfo = async (
  stockOrderItemId: number
): Promise<void | boolean> => {
  if (!stockOrderItemId) return false;
  try {
    state.loader = true;
    state.entity = await stockOrderStore.getOneStockOrderItem(stockOrderItemId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getStockOrderItemInfo(props.entityId);
  state.loader = false;
});
</script>
