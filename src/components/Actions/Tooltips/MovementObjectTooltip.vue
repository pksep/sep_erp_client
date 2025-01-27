<template>
  <div
    class="tooltiptext"
    data-testid="MovementObjectTooltip-tooltiptext-container"
  >
    <table data-testid="MovementObjectTooltip-table">
      <thead data-testid="MovementObjectTooltip-thead">
        <tr data-testid="MovementObjectTooltip-thead-row">
          <th data-testid="MovementObjectTooltip-thead-row-type">Тип</th>
          <th data-testid="MovementObjectTooltip-thead-row-base">
            Наименование
          </th>
          <th data-testid="MovementObjectTooltip-thead-row-remainder">
            Пришло
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="MovementObjectTooltip-tbody">
        <tr class="td-row" data-testid="MovementObjectTooltip-tbody-row">
          <td data-testid="MovementObjectTooltip-tbody-row-base">
            {{ state.entity.base }}
          </td>
          <td data-testid="MovementObjectTooltip-tbody-row-type">
            {{ state.entity?.type || '-' }}
          </td>
          <td data-testid="MovementObjectTooltip-tbody-row-remainder">
            {{ state.entity?.remainder || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="MovementObjectTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useMovementObjectStore } from '@/stores/movement-object';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const movemetStore = useMovementObjectStore();

const state = reactive({
  loader: false,
  entity: null
});

const getMovementInfo = async (movementId: number): Promise<void | boolean> => {
  if (!movementId) return false;
  try {
    state.loader = true;
    state.entity = await movemetStore.getOneMovementObject(movementId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getMovementInfo(props.entityId);
  state.loader = false;
});
</script>
