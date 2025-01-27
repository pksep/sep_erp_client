<template>
  <div class="tooltiptext" data-testid="DeliveryTooltip-tooltiptext-container">
    <table data-testid="DeliveryTooltip-table">
      <thead data-testid="DeliveryTooltip-thead">
        <tr data-testid="DeliveryTooltip-thead-tr">
          <th data-testid="DeliveryTooltip-thead-tr-th-check-number">
            Номер чека
          </th>
          <th data-testid="DeliveryTooltip-thead-tr-th-status">Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="DeliveryTooltip-tbody">
        <tr class="td-row" data-testid="DeliveryTooltip-tbody-tr">
          <td data-testid="DeliveryTooltip-tbody-tr-td-check-number">
            {{ state.entity?.number_check }}
          </td>

          <td data-testid="DeliveryTooltip-tbody-tr-td-status">
            {{ state.entity?.status || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader
      v-if="state.loader"
      data-testid="DeliveryTooltip-loader-component"
    />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useProvidersStore } from '@/stores/providers';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const deliveryTooltip = useProvidersStore();

const state = reactive({
  loader: false,
  entity: null
});

const getDeliveryInfo = async (deliveryId: number): Promise<void | boolean> => {
  if (!deliveryId) return false;
  try {
    state.loader = true;
    state.entity = await deliveryTooltip.getOneDelivery(deliveryId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getDeliveryInfo(props.entityId);
  state.loader = false;
});
</script>
