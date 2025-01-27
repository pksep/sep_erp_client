<template>
  <div class="tooltiptext" data-testid="EquipmentTooltip-tooltiptext-container">
    <table data-testid="EquipmentTooltip-table">
      <thead data-testid="EquipmentTooltip-thead">
        <tr data-testid="EquipmentTooltip-thead-tr">
          <th data-testid="EquipmentTooltip-thead-tr-th-name">Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="EquipmentTooltip-tbody">
        <tr class="td-row" data-testid="EquipmentTooltip-tbody-tr">
          <td data-testid="EquipmentTooltip-tbody-tr-td-name">
            {{ state.entity.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader
      v-if="state.loader"
      data-testid="EquipmentTooltip-loader-component"
    />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const equipmentStore = useEquipmentStore();

const state = reactive({
  loader: false,
  entity: null
});

const getEquipmentInfo = async (
  equipmentId: number
): Promise<void | boolean> => {
  if (!equipmentId) return false;
  try {
    state.loader = true;
    state.entity = await equipmentStore.fetchOneEquipment(equipmentId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getEquipmentInfo(props.entityId);
  state.loader = false;
});
</script>
