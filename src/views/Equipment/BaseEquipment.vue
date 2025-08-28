<template>
  <BasePage>
    <template #title>База Оборудования</template>
    <template #default>
      <TableEquipmentList />
      <div class="action-btns" v-if="state.hasAcess">
        <YButton size="small" @click="$router.push({ name: 'equipment-add' })">
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Создать
        </YButton>
        <YButton
          size="small"
          :disabled="!state.isSelected"
          @click="
            $router.push({
              name: 'equipment-edit',
              params: {
                copy: 'true',
                id: state.equipment.id
              }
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
          :disabled="!state.isSelected"
          @click="
            $router.push({
              name: 'equipment-edit',
              params: {
                copy: 'false',
                id: state.equipment.id
              }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="editing" />
          </template>
          Редактировать
        </YButton>
        <YButton size="small" :disabled="!state.isSelected" @click="openBan">
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="archive" />
          </template>
          Архив
        </YButton>
      </div>
    </template>
  </BasePage>
  <ModalConfirm
    :open="state.banDialogOpen"
    @unmount-confirm="banned"
    @unmount-close="state.banDialogOpen = false"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{ state.equipment?.name }}”?
    </template>
  </ModalConfirm>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import { useAuthStore } from '@/stores/auth';
import TableEquipmentList from '@/components/Equipment/TableEquipmentList.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BasePage from '@/components/BasePage/BasePage.vue';

const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();
const state = reactive({
  loader: false,
  itemFiles: null,
  showFile: false,
  showProviders: false,
  banDialogOpen: false,
  isSelected: false,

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
  state.isSelected = false;
};

watch(
  () => state.equipment,
  () => {
    if (state.equipment) state.isSelected = true;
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
