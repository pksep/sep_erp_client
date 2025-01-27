<template>
  <div class="tooltiptext" data-testid="ProviderTooltip-tooltiptext-container">
    <table data-testid="ProviderTooltip-table">
      <thead data-testid="ProviderTooltip-thead">
        <tr data-testid="ProviderTooltip-thead-row">
          <th data-testid="ProviderTooltip-thead-row-name">Наименование</th>
          <th data-testid="ProviderTooltip-thead-row-inn">Инн</th>
          <th data-testid="ProviderTooltip-thead-row-cpp">КПП</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="ProviderTooltip-tbody">
        <tr class="td-row" data-testid="ProviderTooltip-tbody-row">
          <td data-testid="ProviderTooltip-tbody-row-name">
            {{ state.entity.name }}
          </td>
          <td data-testid="ProviderTooltip-tbody-row-inn">
            {{ state.entity?.inn || '-' }}
          </td>
          <td data-testid="ProviderTooltip-tbody-row-cpp">
            {{ state.entity?.cpp || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="ProviderTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useProvidersStore } from '@/stores/providers';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const providerStore = useProvidersStore();

const state = reactive({
  loader: false,
  entity: null
});

const getProviderInfo = async (providerId: number): Promise<void | boolean> => {
  if (!providerId) return false;
  try {
    state.loader = true;
    state.entity = await providerStore.fetchGetOneProvider(providerId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getProviderInfo(props.entityId);
  state.loader = false;
});
</script>
