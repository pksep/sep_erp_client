<template>
  <h3 class="inventary__heading">База техники и инвентаря</h3>
  <main class="inventary">
    <Filter @unmount="unmountFilterParams" />
    <TableInventaryList :filterParams="state.filterParams" />
    <div class="inventary__btns" v-if="state.hasAcess">
      <YButton
        size="small"
        type="primary"
        @click="$router.push({ path: '/inventary/create/' })"
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Создать
      </YButton>
      <YButton
        size="small"
        type="primary"
        :disabled="!state.getOneInventary"
        @click="
          $router.push({ path: `/inventary/copy/${state.getOneInventary.id}` })
        "
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Создать копированием
      </YButton>
      <YButton
        size="small"
        type="primary"
        :disabled="!state.getOneInventary"
        @click="
          $router.push({ path: `/inventary/edit/${state.getOneInventary.id}` })
        "
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="editing" />
        </template>
        Редактировать
      </YButton>
      <YButton
        size="small"
        type="primary"
        :disabled="!state.getOneInventary"
        @click="openBan"
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="archive" />
        </template>
        Архив
      </YButton>
    </div>
    <Loader v-if="state.loader" />
  </main>
  <BanDialog
    :dialogOpen="state.banDialogOpen"
    :name="state.getOneInventary?.name"
    @ban="banned"
  />
  <Loader v-if="state.loader" />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import { useInventaryStore } from '@/stores/inventary';
import { useAuthStore } from '@/stores/auth';
import TableInventaryList from '@/components/Inventary/TableInventaryList';
import BanDialog from '@/UI/BanDialog';
import Filter from '@/UI/Filter';

const authStore = useAuthStore();
const inventaryStore = useInventaryStore();

const state = reactive({
  itemFiles: null,
  showFile: false,
  showProviders: false,
  banDialogOpen: false,
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  },
  loader: false,

  getOneInventary: computed(() => inventaryStore.getOneInventary),
  hasRoleAcess: computed(() => authStore.hasRoleAccess),

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTech', 'changeEverything')
  )
});

const unmountFilterParams = async filter => (state.filterParams = filter);

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banned = async () => {
  if (!state.getOneInventary) return 0;
  await inventaryStore.banInventary(state.getOneInventary.id);
  state.banDialogOpen = false;
};
</script>

<style scoped>
.inventary__heading {
  font-size: 18px;
  margin-top: 8px;
  margin-bottom: 15px;
}

.inventary {
  display: grid;
  gap: 15px;
}

.inventary__btns {
  display: flex;
  margin-top: -5px;
  justify-self: end;
  gap: 10px;
}
</style>
