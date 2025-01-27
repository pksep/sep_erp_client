<template>
  <div
    class="tooltiptext"
    data-testid="InstrumentTooltip-tooltiptext-container"
  >
    <table data-testid="InstrumentTooltip-table">
      <thead data-testid="InstrumentTooltip-thead">
        <tr data-testid="InstrumentTooltip-thead-tr">
          <th data-testid="InstrumentTooltip-thead-tr-th-name">Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="InstrumentTooltip-tbody">
        <tr class="td-row" data-testid="InstrumentTooltip-tbody-tr">
          <td data-testid="InstrumentTooltip-tbody-tr-td-name">
            {{ state.entity.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader
      v-if="state.loader"
      data-testid="InstrumentTooltip-loader-component"
    />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const instrumentStore = useInstrumentStore();

const state = reactive({
  loader: false,
  entity: null
});

const getInstrumentTooltip = async (
  instrumentId: number
): Promise<void | boolean> => {
  if (!instrumentId) return false;
  try {
    state.loader = true;
    state.entity = await instrumentStore.fetchOneNameInstrument(instrumentId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getInstrumentTooltip(props.entityId);
  state.loader = false;
});
</script>
