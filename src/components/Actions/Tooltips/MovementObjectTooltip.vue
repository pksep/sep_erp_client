<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Тип</th>
          <th>Наименование</th>
          <th>Пришло</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>{{ state.entity.base }}</td>
          <td>
            {{ state.entity?.type || '-' }}
          </td>
          <td>
            {{ state.entity?.remainder || '-' }}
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
