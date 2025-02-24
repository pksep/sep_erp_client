<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Наименование прихода</th>
          <th>Тип прихода</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>
            {{ state.entity?.name }}
          </td>
          <td>
            {{ state.entity?.type_сoming }}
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

const getWaylbillTooltip = async (
  waylbillId: number
): Promise<void | boolean> => {
  if (!waylbillId) return false;
  try {
    state.entity = await companyStore.fetchOneCompany(waylbillId);
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getWaylbillTooltip(props.entityId);
  state.loader = false;
});
</script>
