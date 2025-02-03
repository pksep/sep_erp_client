<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Наименование</th>
          <th>Инн</th>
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
