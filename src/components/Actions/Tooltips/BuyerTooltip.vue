<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Наименование</th>
          <th>ИНН</th>
          <th>КПП</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>{{ state.entity.name }}</td>
          <td>
            {{ state.entity?.inn || '-' }}
          </td>
          <td>
            {{ state.entity?.cpp || '-' }}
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
import { useBuyerStore } from '@/stores/buyer';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const buyerStore = useBuyerStore();

const state = reactive({
  loader: false,
  entity: null
});

const getBuyerInfo = async (buyerId: number): Promise<void | boolean> => {
  if (!buyerId) return false;
  try {
    state.loader = true;
    state.entity = await buyerStore.getById({ id: buyerId, light: true });

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getBuyerInfo(props.entityId);
  state.loader = false;
});
</script>
