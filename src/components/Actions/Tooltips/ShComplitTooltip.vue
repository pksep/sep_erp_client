<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Номер заказа</th>
          <th>Дата заказа</th>
          <th>Дата отгрузки</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>
            {{ state.entity.number_order }}
          </td>
          <td>
            {{ dateToFormat(state.entity.date_order) }}
          </td>
          <td>
            {{ dateToFormat(state.entity.date_shipments_fakt) }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" />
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
