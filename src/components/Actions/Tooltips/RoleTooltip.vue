<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>{{ state.entity.name }}</td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" />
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
