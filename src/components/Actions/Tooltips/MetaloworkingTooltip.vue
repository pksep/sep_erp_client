<template>
  <div
    class="tooltiptext"
    data-testid="MetaloworkingTooltip-tooltiptext-container"
  >
    <table data-testid="MetaloworkingTooltip-table">
      <thead data-testid="MetaloworkingTooltip-thead">
        <tr data-testid="MetaloworkingTooltip-thead-row">
          <th data-testid="MetaloworkingTooltip-thead-row-number_order">
            Номер заказа
          </th>
          <th data-testid="MetaloworkingTooltip-thead-row-name">
            Наименование
          </th>
          <th data-testid="MetaloworkingTooltip-thead-row-status">Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="MetaloworkingTooltip-tbody">
        <tr class="td-row" data-testid="MetaloworkingTooltip-tbody-row">
          <td data-testid="MetaloworkingTooltip-tbody-row-number_order">
            {{ state.entity.number_order }}
          </td>
          <td data-testid="MetaloworkingTooltip-tbody-row-name">
            {{ state.entity.detal?.name }}
          </td>
          <td data-testid="MetaloworkingTooltip-tbody-row-status">
            {{ state.entity.status || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="MetaloworkingTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useMetalworkingStore } from '@/stores/metaloworking';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const metaloworkingStore = useMetalworkingStore();

const state = reactive({
  loader: false,
  entity: null
});

const getMetaloworkingInfo = async (
  metalworkingId: number
): Promise<void | boolean> => {
  if (!metalworkingId) return false;
  try {
    state.loader = true;
    state.entity =
      await metaloworkingStore.fetchMetaloworkingByIdLight(metalworkingId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getMetaloworkingInfo(props.entityId);
  state.loader = false;
});
</script>
