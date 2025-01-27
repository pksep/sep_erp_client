<template>
  <div class="tooltiptext" data-testid="DetalTooltip-tooltiptext-container">
    <table data-testid="DetalTooltip-table">
      <thead data-testid="DetalTooltip-thead">
        <tr data-testid="DetalTooltip-thead-tr">
          <th data-testid="DetalTooltip-thead-tr-th-name">Наименование</th>
          <th data-testid="DetalTooltip-thead-tr-th-designation">
            Обозначение
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="DetalTooltip-tbody">
        <tr class="td-row" data-testid="DetalTooltip-tbody-tr">
          <td data-testid="DetalTooltip-tbody-tr-td-name">
            {{ state.entity.name }}
          </td>
          <td data-testid="DetalTooltip-tbody-tr-td-designation">
            {{ state.entity.designation || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="DetalTooltip-loader-component" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const detalStore = useDetalStore();

const state = reactive({
  loader: false,
  entity: null
});

const getDetalInfo = async (detalId: number): Promise<void | boolean> => {
  if (!detalId) return false;
  try {
    state.loader = true;
    state.entity = await detalStore.getOneDetal({ id: detalId });

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getDetalInfo(props.entityId);
  state.loader = false;
});
</script>
