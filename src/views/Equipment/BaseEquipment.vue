<template>
  <main class="equipment">
    <h3 class="equipment__heading">База Оборудования</h3>
    <TableEquipmentList @click="val => (state.isDisabled = val)" />
    <div class="equipment__btns" v-if="state.hasAcess">
      <YButton size="small" @click="$router.push({ path: '/equipment/add' })">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Создать
      </YButton>
      <YButton size="small" :disabled="state.isDisabled" @click="copyEquipment">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Создать копированием
      </YButton>
      <YButton size="small" :disabled="state.isDisabled" @click="edit">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="editing" />
        </template>
        Редактировать
      </YButton>
      <YButton size="small" :disabled="state.isDisabled" @click="openBan">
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
import { isEmpty, random } from 'lodash';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useEquipmentStore } from '@/stores/equipment';
import { useAuthStore } from '@/stores/auth';
import TableEquipmentList from '@/components/Equipment/TableEquipmentList';
import BanDialog from '@/UI/BanDialog';

const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();
const router = useRouter();
const state = reactive({
  loader: false,
  itemFiles: null,
  showFile: false,
  showProviders: false,
  banDialogOpen: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  isDisabled: true,

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  ),

  equipment: computed(() => equipmentStore.equipment),
  getAuth: computed(() => authStore.getAuth)
});

const edit = () => {
  if (isEmpty(state.equipment)) return 0;
  router.push({ path: `/equipment/edit/false/${state.equipment.id}` });
};

const copyEquipment = () => {
  if (isEmpty(state.equipment)) return 0;
  router.push({ path: `/equipment/edit/true/${state.equipment.id}` });
};

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banned = async () => {
  if (isEmpty(state.equipment)) return 0;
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
