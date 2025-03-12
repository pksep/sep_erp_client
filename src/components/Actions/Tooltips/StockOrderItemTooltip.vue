<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="StockOrderItemTooltip-Table">
      <thead data-testid="StockOrderItemTooltip-Thead">
        <tr data-testid="StockOrderItemTooltip-Thead-TableRow">
          <th data-testid="StockOrderItemTooltip-Thead-Type">Тип</th>
          <th data-testid="StockOrderItemTooltip-Thead-NumberOrder">
            Номер заказа
          </th>
          <th data-testid="StockOrderItemTooltip-Thead-DateOrder">
            Дата заказа
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="StockOrderItemTooltip-Tbody">
        <tr class="td-row" data-testid="StockOrderItemTooltip-Tbody-TableRow">
          <td data-testid="StockOrderItemTooltip-Tbody-Type">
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
          <td data-testid="StockOrderItemTooltip-Tbody-NumberOrder">
            {{ state.entity.stock_order?.number_order || '-' }}
          </td>
          <td data-testid="StockOrderItemTooltip-Tbody-DateOrder">
            {{ dateToFormat(state.entity.stock_order?.date_order) }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="StockOrderItemTooltip-Loader" />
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
