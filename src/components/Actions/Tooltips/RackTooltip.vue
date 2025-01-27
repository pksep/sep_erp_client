<template>
  <div class="tooltiptext" data-testid="RackTooltip-tooltiptext-container">
    <table data-testid="RackTooltip-table">
      <thead data-testid="RackTooltip-thead">
        <tr data-testid="RackTooltip-thead-row">
          <th data-testid="RackTooltip-thead-row-name">Наименование</th>
          <th data-testid="RackTooltip-thead-row-depth">Глубина</th>
          <th data-testid="RackTooltip-thead-row-width-height">
            Ширина/Высота
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="RackTooltip-tbody">
        <tr class="td-row" data-testid="RackTooltip-tbody-row">
          <td data-testid="RackTooltip-tbody-row-name">
            Стеллаж-{{ state.entity.id }}
          </td>
          <td data-testid="RackTooltip-tbody-row-depth">
            {{ state.entity.deept || '-' }}
          </td>
          <td data-testid="RackTooltip-tbody-row-width-height">
            {{ state.entity.shelf[0]?.cells?.length || 0 }} /{{
              state.entity.shelf.length
            }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="RackTooltip-loader" />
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
