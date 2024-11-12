<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Табель</th>
          <th>Логин</th>
          <th>Роль</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>{{ state.entity.tabel }}</td>
          <td>{{ state.entity.login }}</td>
          <td>{{ state.entity?.role?.name }}</td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useUsersStore } from '@/stores/users';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const userStore = useUsersStore();

const state = reactive({
  loader: false,
  entity: null
});

const getUserInfo = async (userId: number): Promise<void | boolean> => {
  if (!userId) return false;
  try {
    state.loader = true;
    state.entity = await userStore.getUserById(userId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  if (props.entityId) await getUserInfo(props.entityId);
  state.loader = false;
});
</script>
