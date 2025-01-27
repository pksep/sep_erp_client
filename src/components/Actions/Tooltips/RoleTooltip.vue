<template>
  <div class="tooltiptext" data-testid="RoleTooltip-tooltiptext-container">
    <table data-testid="RoleTooltip-table">
      <thead data-testid="RoleTooltip-thead">
        <tr data-testid="RoleTooltip-thead-row">
          <th data-testid="RoleTooltip-thead-row-name">Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="RoleTooltip-tbody">
        <tr class="td-row" data-testid="RoleTooltip-tbody-row">
          <td data-testid="RoleTooltip-tbody-row-name">
            {{ state.entity.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="RoleTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useRolesStore } from '@/stores/roles';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const roleStore = useRolesStore();

const state = reactive({
  loader: false,
  entity: null
});

const getRoleInfo = async (roleId: number): Promise<void | boolean> => {
  if (!roleId) return false;
  try {
    state.loader = true;
    state.entity = await roleStore.getRoleByPk(roleId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getRoleInfo(props.entityId);
  state.loader = false;
});
</script>
