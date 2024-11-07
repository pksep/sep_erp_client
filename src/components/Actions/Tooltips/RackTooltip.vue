<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Наименование</th>
          <th>Глубина</th>
          <th>Ширина/Высота</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>Стеллаж-{{ state.entity.id }}</td>
          <td>
            {{ state.entity.deept || '-' }}
          </td>
          <td>
            {{ state.entity.shelf[0]?.cells?.length || 0 }} /{{
              state.entity.shelf.length
            }}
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
import { useRackStore } from '@/stores/rack';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const rackStore = useRackStore();

const state = reactive({
  loader: false,
  entity: null
});

const getRackInfo = async (rackId: number): Promise<void | boolean> => {
  if (!rackId) return false;
  try {
    state.loader = true;
    state.entity = await rackStore.getOneRack(rackId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getRackInfo(props.entityId);
  state.loader = false;
});
</script>
