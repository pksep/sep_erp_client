<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Номер заказа</th>
          <th>Наименование</th>
          <th>Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>{{ state.entity.number_order }}</td>
          <td>{{ state.entity.detal?.name }}</td>
          <td>
            {{ state.entity.status || '-' }}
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
