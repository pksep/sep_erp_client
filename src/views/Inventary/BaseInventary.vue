<template>
  <main>
    <h3>База техники и инвентаря</h3>
    <TableInventaryList />
    <div class="action-btns" v-if="state.hasAcess">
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
        :disabled="!state.isSelected"
        @click="
          $router.push({
            path: `/inventary/edit/true/${state.getOneInventary.id}`
          })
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
        :disabled="!state.isSelected"
        @click="
          $router.push({
            path: `/inventary/edit/false/${state.getOneInventary.id}`
          })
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
        :disabled="!state.isSelected"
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
import { computed, reactive, watch } from 'vue';
import { useInventaryStore } from '@/stores/inventary';
import { useAuthStore } from '@/stores/auth';
import TableInventaryList from '@/components/Inventary/TableInventaryList.vue';
import BanDialog from '@/UI/BanDialog.vue';

const authStore = useAuthStore();
const inventaryStore = useInventaryStore();

const state = reactive({
  itemFiles: null,
  showFile: false,
  showProviders: false,
  banDialogOpen: false,
  loader: false,
  isSelected: false,

  getOneInventary: computed(() => inventaryStore.getOneInventary),
  hasRoleAcess: computed(() => authStore.hasRoleAccess),

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTech', 'changeEverything')
  )
});

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banned = async () => {
  if (!state.getOneInventary) return 0;
  await inventaryStore.banInventary(state.getOneInventary.id);
  state.banDialogOpen = false;
  state.isSelected = false;
};

watch(
  () => state.getOneInventary,
  () => {
    if (state.getOneInventary) state.isSelected = true;
  }
);
</script>

<style scoped>
main {
  display: grid;
  justify-content: start;
}

h3 {
  font-size: 18px;
  margin-top: 10px;
  margin-bottom: 15px;
}

.action-btns {
  margin-top: 10px;
  display: flex;
  justify-content: end;
  gap: 10px;
}
</style>
