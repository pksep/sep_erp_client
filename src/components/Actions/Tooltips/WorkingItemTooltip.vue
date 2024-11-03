<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Тип</th>
          <th>Номер заказа</th>
          <th>Дата заказа</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>
            {{
              state.entity.working?.type === WorkingType.metall
                ? ActionObjTypeRuLang.metaloworking
                : ActionObjTypeRuLang.ass
            }}
          </td>
          <td>
            {{ state.entity.working?.number_order || '-' }}
          </td>
          <td>
            {{ dateToFormat(state.entity.working?.date_order) }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import {
  ActionObjTypeRuLang,
  dateToFormat,
  WorkingType
} from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const workingStore = useStockOrderStore();

const state = reactive({
  loader: false,
  entity: null
});

const getWorkingItemInfo = async (
  workingItemId: number
): Promise<void | boolean> => {
  if (!workingItemId) return false;
  try {
    state.loader = true;
    state.entity = await workingStore.getOneStockOrderItem(workingItemId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getWorkingItemInfo(props.entityId);
  state.loader = false;
});
</script>
