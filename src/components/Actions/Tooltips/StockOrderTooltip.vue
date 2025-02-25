<template>
    <div class="tooltiptext" :data-testid="props.dataTestid">
        <table data-testid="StockOrderTooltip-Table">
            <thead data-testid="StockOrderTooltip-Thead">
                <tr data-testid="StockOrderTooltip-Thead-TableRow">
                    <th data-testid="StockOrderTooltip-Thead-Type">Тип</th>
                    <th data-testid="StockOrderTooltip-Thead-NumberOrder">
                        Номер заказа
                    </th>
                    <th data-testid="StockOrderTooltip-Thead-DateOrder">Дата заказа</th>
                </tr>
            </thead>

            <tbody v-if="state.entity" data-testid="StockOrderTooltip-Tbody">
                <tr class="td-row" data-testid="StockOrderTooltip-Tbody-TableRow">
                    <td data-testid="StockOrderTooltip-Tbody-Type">
                        {{
                            state.entity?.type === StockOrderType.metall
                                ? ActionObjTypeRuLang.metaloworking
                                : ActionObjTypeRuLang.ass
                        }}
                    </td>
                    <td data-testid="StockOrderTooltip-Tbody-NumberOrder">
                        {{ state.entity?.number_order || '-' }}
                    </td>
                    <td data-testid="StockOrderTooltip-Tbody-DateOrder">
                        {{ dateToFormat(state.entity?.date_order) }}
                    </td>
                </tr>
            </tbody>
        </table>
        <Loader v-if="state.loader" data-testid="StockOrderTooltip-Loader" />
    </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import {
    ActionObjTypeRuLang,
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
