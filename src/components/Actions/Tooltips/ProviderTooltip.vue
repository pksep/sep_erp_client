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
import { useCompanyStore } from '@/stores/company';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const companyStore = useCompanyStore();

const state = reactive({
  loader: false,
  entity: null
});

const getCompanyInfo = async (companyId: number): Promise<void | boolean> => {
  if (!companyId) return false;
  try {
    state.loader = true;
    state.entity = await companyStore.fetchOneCompany(companyId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getCompanyInfo(props.entityId);
  state.loader = false;
});
</script>
