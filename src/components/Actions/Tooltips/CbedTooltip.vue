<template>
  <div class="tooltiptext" data-testid="CbedTooltip-tooltiptext-container">
    <table data-testid="CbedTooltip-table">
      <thead data-testid="CbedTooltip-thead">
        <tr data-testid="CbedTooltip-thead-tr">
          <th data-testid="CbedTooltip-thead-tr-th-name">Наименование</th>
          <th data-testid="CbedTooltip-thead-tr-th-designation">Обозначение</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="CbedTooltip-tbody">
        <tr class="td-row" data-testid="CbedTooltip-tbody-tr">
          <td data-testid="CbedTooltip-tbody-tr-td-name">
            {{ state.entity.name }}
          </td>
          <td data-testid="CbedTooltip-tbody-tr-td-designation">
            {{ state.entity.designation || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="CbedTooltip-loader-component" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const cbedStore = useCbedStore();

const state = reactive({
  loader: false,
  entity: null
});

const getCbedInfo = async (cbedId: number): Promise<void | boolean> => {
  if (!cbedId) return false;
  try {
    state.loader = true;
    state.entity = await cbedStore.getOneCbEdById({ id: cbedId });

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getCbedInfo(props.entityId);
  state.loader = false;
});
</script>
