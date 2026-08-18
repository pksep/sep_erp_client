<template>
  <BasePage data-tour-id="BaseInventary-Main" @unmount-support="startThisTour">
    <template #title>База техники и инвентаря</template>

    <template #default>
      <TableInventaryList />
      <div class="action-btns">
        <YButton
          v-permission-disabled="{
            resource: 'catalog.inventory',
            action: 'create'
          }"
          data-tour-id="BaseInventary-CreateBtn"
          size="small"
          type="primary"
          @click="$router.push({ name: 'inventary-create' })"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: 'catalog.inventory',
            action: 'create'
          }"
          data-tour-id="BaseInventary-CreateCopyBtn"
          size="small"
          type="primary"
          :disabled="!state.getOneInventary"
          @click="
            $router.push({
              name: 'inventary-edit',
              params: { copy: 'true', id: state.getOneInventary.id }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать копированием
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: 'catalog.inventory',
            action: 'update'
          }"
          data-tour-id="BaseInventary-EditBtn"
          size="small"
          type="primary"
          :disabled="!state.getOneInventary"
          @click="
            $router.push({
              name: 'inventary-edit',
              params: { copy: 'false', id: state.getOneInventary.id }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: 'catalog.inventory',
            action: 'archive'
          }"
          data-tour-id="BaseInventary-ArchiveBtn"
          size="small"
          type="primary"
          :disabled="!state.getOneInventary"
          @click="openBan"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
      </div>
      <Loader v-if="state.loader" />
    </template>
  </BasePage>
  <ModalConfirm
    :open="state.banDialogOpen"
    @unmount-close="state.banDialogOpen = false"
    @unmount-confirm="banned"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{
        state.getOneInventary?.name
      }}”?
    </template>
  </ModalConfirm>
  <Loader v-if="state.loader" />
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, reactive } from 'vue';
import type { LocationQueryValue } from 'vue-router';
import { useInventaryStore } from '@/stores/inventary';
import { useAuthStore } from '@/stores/auth';
import TableInventaryList from '@/components/Inventary/TableInventaryList.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useTour } from '@/extensions/use-tour';
import { inventoryTour } from './inventory.tour';

const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  inventaryAttention?: QueryProp;
  inventaryDate?: QueryProp;
  inventaryOwn?: QueryProp;
  inventaryTypeQ?: QueryProp;
  inventarySubTypeQ?: QueryProp;
  inventaryQ?: QueryProp;
}>();

const authStore = useAuthStore();
const inventaryStore = useInventaryStore();
const { startThisTour } = useTour('inventory-tour', inventoryTour);

const state = reactive({
  itemFiles: null,
  showFile: false,
  showProviders: false,
  banDialogOpen: false,
  loader: false,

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
};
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
