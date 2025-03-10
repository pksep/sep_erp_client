<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="ProviderTooltip-Table">
      <thead data-testid="ProviderTooltip-Thead">
        <tr data-testid="ProviderTooltip-Thead-TableRow">
          <th data-testid="ProviderTooltip-Thead-Name">Наименование</th>
          <th data-testid="ProviderTooltip-Thead-Inn">Инн</th>
          <th data-testid="ProviderTooltip-Thead-Cpp">КПП</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="ProviderTooltip-Tbody">
        <tr class="td-row" data-testid="ProviderTooltip-Tbody-TableRow">
          <td data-testid="ProviderTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
          <td data-testid="ProviderTooltip-Tbody-Inn">
            {{ state.entity?.inn || '-' }}
          </td>
          <td data-testid="ProviderTooltip-Tbody-Cpp">
            {{ state.entity?.cpp || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="ProviderTooltip-Loader" />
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
