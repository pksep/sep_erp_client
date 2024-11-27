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
