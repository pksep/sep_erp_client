<template>
  <div class="tooltiptext" data-testid="BuyerTooltip-tooltiptext-container">
    <table data-testid="BuyerTooltip-table">
      <thead data-testid="BuyerTooltip-thead">
        <tr data-testid="BuyerTooltip-thead-tr">
          <th data-testid="BuyerTooltip-thead-tr-th-name">Наименование</th>
          <th data-testid="BuyerTooltip-thead-tr-th-inn">ИНН</th>
          <th data-testid="BuyerTooltip-thead-tr-th-kpp">КПП</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="BuyerTooltip-tbody">
        <tr class="td-row" data-testid="BuyerTooltip-tbody-tr">
          <td data-testid="BuyerTooltip-tbody-tr-td-name">
            {{ state.entity.name }}
          </td>
          <td data-testid="BuyerTooltip-tbody-tr-td-inn">
            {{ state.entity?.inn || '-' }}
          </td>
          <td data-testid="BuyerTooltip-tbody-tr-td-kpp">
            {{ state.entity?.cpp || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="BuyerTooltip-loader-component" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useBuyerStore } from '@/stores/buyer';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const buyerStore = useBuyerStore();

const state = reactive({
  loader: false,
  entity: null
});

const getBuyerInfo = async (buyerId: number): Promise<void | boolean> => {
  if (!buyerId) return false;
  try {
    state.loader = true;
    state.entity = await buyerStore.getById({ id: buyerId, light: true });

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getBuyerInfo(props.entityId);
  state.loader = false;
});
</script>
