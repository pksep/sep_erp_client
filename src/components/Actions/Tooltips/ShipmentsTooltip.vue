<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Артикул изделия</th>
          <th>Дата по срочности</th>
          <th>Дата план. отгрузки</th>
          <th>Статус</th>
          <th>Покупатель</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>
            {{ state.entity?.product?.articl }}
          </td>
          <td>
            {{ dateToFormat(state.entity?.date_by_urgency) }}
          </td>
          <td>
            {{ dateToFormat(state.entity?.date_shipments) }}
          </td>
          <td>
            {{ state.entity?.status }}
          </td>
          <td>
            {{ state.entity?.buyer?.name }}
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
import { useShipmentStore } from '@/stores/shipments';
import { dateToFormat } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const shipmentsStore = useShipmentStore();

const state = reactive({
  loader: false,
  entity: null
});

const getShipmentsInfo = async (
  shipmentId: number
): Promise<void | boolean> => {
  if (!shipmentId) return false;
  try {
    state.entity = await shipmentsStore.fetchAllShipmentsById({
      id: shipmentId,
      light: true
    });
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getShipmentsInfo(props.entityId);
  state.loader = false;
});
</script>
