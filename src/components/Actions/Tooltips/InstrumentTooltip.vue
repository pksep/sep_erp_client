<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>
            {{ state.entity.name }}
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
