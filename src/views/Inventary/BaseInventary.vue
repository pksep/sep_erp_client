<template>
  <BasePage data-tour-id="BaseInventary-Main" @unmount-support="startThisTour">
    <template #title>База техники и инвентаря</template>

    <template #default>
      <TableInventaryList />
      <div class="action-btns">
        <YButton
          v-permission-disabled="CATALOG_INVENTORY_PERMISSIONS.create"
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
          v-permission-disabled="CATALOG_INVENTORY_PERMISSIONS.create"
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
          v-permission-disabled="CATALOG_INVENTORY_PERMISSIONS.update"
          data-tour-id="BaseInventary-EditBtn"
          size="small"
          type="primary"
          :disabled="!state.getOneInventary"
          @click="openInventoryEditor"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>
        <YButton
          v-permission-disabled="CATALOG_INVENTORY_PERMISSIONS.archive"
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
import TableInventaryList from '@/components/Inventary/TableInventaryList.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useTour } from '@/extensions/use-tour';
import { inventoryTour } from './inventory.tour';
import { useRouter } from 'vue-router';
import { usePermissionsStore } from '@/stores/permissions';
import { CATALOG_INVENTORY_PERMISSIONS } from '@/utils/permissions/permission-policies';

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

const inventaryStore = useInventaryStore();
const permissionsStore = usePermissionsStore();
const router = useRouter();
const { startThisTour } = useTour('inventory-tour', inventoryTour);

const state = reactive({
  itemFiles: null,
  showFile: false,
  showProviders: false,
  banDialogOpen: false,
  loader: false,

  getOneInventary: computed(() => inventaryStore.getOneInventary)
});

/** Открывает редактор только при наличии разрешения на изменение инвентаря. */
const openInventoryEditor = async (): Promise<void> => {
  // Выбранная сущность обязательна для формирования адреса редактора.
  if (!state.getOneInventary) return;
  // Проверяем роль повторно непосредственно перед программной навигацией.
  if (!permissionsStore.canRequirement(CATALOG_INVENTORY_PERMISSIONS.update)) {
    return;
  }

  // Сохраняем прежний маршрут редактора для разрешённого пользователя.
  await router.push({
    name: 'inventary-edit',
    params: { copy: 'false', id: state.getOneInventary.id }
  });
};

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
