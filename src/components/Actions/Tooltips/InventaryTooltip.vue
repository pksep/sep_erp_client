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
