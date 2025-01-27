<template>
  <div class="tooltiptext" data-testid="InventaryTooltip-tooltiptext-container">
    <table data-testid="InventaryTooltip-table">
      <thead data-testid="InventaryTooltip-thead">
        <tr data-testid="InventaryTooltip-thead-row">
          <th data-testid="InventaryTooltip-thead-row-name">Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="InventaryTooltip-tbody">
        <tr class="td-row" data-testid="InventaryTooltip-tbody-row">
          <td data-testid="InventaryTooltip-tbody-row-name">
            {{ state.entity.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="InventaryTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useInventaryStore } from '@/stores/inventary';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const inventaryStore = useInventaryStore();

const state = reactive({
  loader: false,
  entity: null
});

const getInventaryInfo = async (
  inventaryId: number
): Promise<void | boolean> => {
  if (!inventaryId) return false;
  try {
    state.loader = true;
    state.entity = await inventaryStore.fetchOneInventary(inventaryId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getInventaryInfo(props.entityId);
  state.loader = false;
});
</script>
