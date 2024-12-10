<template>
  <main class="equipment">
    <h3 class="equipment__heading">База Оборудования</h3>
    <TableEquipmentList />
    <div class="equipment__btns" v-if="state.hasAcess">
      <YButton size="small" @click="$router.push({ path: '/equipment/add' })">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Создать
      </YButton>
      <YButton
        size="small"
        :disabled="!state.equipment"
        @click="
          $router.push({ path: `/equipment/edit/true/${state.equipment.id}` })
        "
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Создать копированием
      </YButton>
      <YButton
        size="small"
        :disabled="!state.equipment"
        @click="
          $router.push({ path: `/equipment/edit/false/${state.equipment.id}` })
        "
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="editing" />
        </template>
        Редактировать
      </YButton>
      <YButton size="small" :disabled="!state.equipment" @click="openBan">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="archive" />
        </template>
        Архив
      </YButton>
    </div>
  </main>
  <BanDialog
    :dialogOpen="state.banDialogOpen"
    :name="state.equipment?.name"
    @ban="banned"
  />
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import { useAuthStore } from '@/stores/auth';
import TableEquipmentList from '@/components/Equipment/TableEquipmentList';
import BanDialog from '@/UI/BanDialog';

const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();
const state = reactive({
  loader: false,
  itemFiles: null,
  showFile: false,
  showProviders: false,
  banDialogOpen: false,

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  ),

  equipment: computed(() => equipmentStore.equipment),
  getAuth: computed(() => authStore.getAuth)
});

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banned = async (): Promise<void> => {
  if (!state.equipment) return;
  await equipmentStore.banEquipment(state.equipment.id);
  state.banDialogOpen = false;
};
</script>

<style scoped>
.equipment {
  display: grid;
  gap: 10px;
}

.equipment__btns {
  display: flex;
  justify-self: end;
  gap: 10px;
}

.equipment__heading {
  font-size: 18px;
  margin: 8px 0 0;
}
</style>
