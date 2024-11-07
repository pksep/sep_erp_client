<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Номер чека</th>
          <th>Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>{{ state.entity?.number_check }}</td>

          <td>
            {{ state.entity?.status || '-' }}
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
