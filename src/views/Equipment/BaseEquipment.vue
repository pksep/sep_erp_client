<template>
  <BasePage data-tour-id="BaseEquipment-Main" @unmount-support="startThisTour">
    <template #title>База Оборудования</template>
    <template #default>
      <div class="base-equipment__main">
        <div class="base-equipment__filters">
          <Chip
            v-model="state.isSortedByAttention"
            class="base-equipment__chip"
            data-tour-id="BaseEquipment-Filter-Attention"
            name="attention"
            :value="true"
          >
            Фильтровать по отметке
          </Chip>

          <Chip
            v-model="state.isSortedByDate"
            class="base-equipment__chip"
            data-tour-id="BaseEquipment-Filter-Date"
            name="date-create"
            :value="true"
          >
            Сортировать по дате создания
          </Chip>

          <Chip
            v-model="state.isSortedByOwn"
            class="base-equipment__chip"
            data-tour-id="BaseEquipment-Filter-Own"
            name="own"
            :value="true"
          >
            Показать мои
          </Chip>
        </div>

        <TableEquipmentList
          data-testid="BaseEquipment"
          :is-sorted-by-attention="state.isSortedByAttention"
          :is-sorted-by-date="state.isSortedByDate"
          :is-sorted-by-own="state.isSortedByOwn"
        />

        <div class="action-btns" data-testid="BaseEquipment-ActionsButtons">
          <YButton
            v-permission-disabled="{
              resource: 'catalog.equipment',
              action: 'create'
            }"
            data-testid="BaseEquipment-ActionsButtons-Add"
            data-tour-id="BaseEquipment-CreateBtn"
            size="small"
            @click="$router.push({ name: 'equipment-add' })"
          >
            <template v-slot:left-icon>
              <YIcon
                data-testid="BaseEquipment-ActionsButtons-Add-Icon"
                height="16"
                name="plus"
                width="16"
              />
            </template>

            <template #default> Создать </template>
          </YButton>

          <YButton
            v-permission-disabled="{
              resource: 'catalog.equipment',
              action: 'create'
            }"
            data-testid="BaseEquipment-ActionsButtons-Copy"
            data-tour-id="BaseEquipment-CreateCopyBtn"
            size="small"
            :disabled="!state.equipment"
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
              <YIcon
                data-testid="BaseEquipment-ActionsButtons-Copy-Icon"
                height="16"
                name="plus"
                width="16"
              />
            </template>

            <template #default> Создать копированием </template>
          </YButton>

          <YButton
            v-permission-disabled="{
              resource: 'catalog.equipment',
              action: 'update'
            }"
            data-testid="BaseEquipment-ActionsButtons-Edit"
            data-tour-id="BaseEquipment-EditBtn"
            size="small"
            :disabled="!state.equipment"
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
              <YIcon
                data-testid="BaseEquipment-ActionsButtons-Edit-Icon"
                height="16"
                name="editing"
                width="16"
              />
            </template>

            <template #default> Редактировать </template>
          </YButton>

          <YButton
            v-permission-disabled="{
              resource: 'catalog.equipment',
              action: 'archive'
            }"
            data-testid="BaseEquipment-ActionsButtons-Archive"
            data-tour-id="BaseEquipment-ArchiveBtn"
            size="small"
            :disabled="!state.equipment"
            @click="openBan"
          >
            <template v-slot:left-icon>
              <YIcon
                data-testid="BaseEquipment-ActionsButtons-Archive-Icon"
                height="16"
                name="archive"
                width="16"
              />
            </template>

            <template #default> Архив </template>
          </YButton>
        </div>
      </div>
    </template>
  </BasePage>

  <ModalConfirm
    data-testid="BaseEquipment-BanDialog"
    :open="state.banDialogOpen"
    @unmount-close="state.banDialogOpen = false"
    @unmount-confirm="banned"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{ state.equipment?.name }}”?
    </template>
  </ModalConfirm>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, reactive, watch } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import { useAuthStore } from '@/stores/auth';
import TableEquipmentList from '@/components/Equipment/TableEquipmentList.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useTour } from '@/extensions/use-tour';
import { baseEquipmentTour } from './base-equipment.tour';
import Chip from '@/UI/Chips/Chip.vue';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryBoolean,
  setQueryBoolean
} from '@/extensions/filters/query-filter-utils';
import { useRoute } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  equipmentAttention?: QueryProp;
  equipmentDate?: QueryProp;
  equipmentOwn?: QueryProp;
}>();

const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();
const { startThisTour } = useTour('base-equipment-tour', baseEquipmentTour);
const route = useRoute();
const { setQueries } = useFilters();
const state = reactive({
  loader: false,
  itemFiles: null,
  showFile: false,
  showProviders: false,
  banDialogOpen: false,
  isSortedByAttention: getQueryBoolean(route.query.equipmentAttention),
  isSortedByDate: getQueryBoolean(route.query.equipmentDate),
  isSortedByOwn: getQueryBoolean(route.query.equipmentOwn),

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

watch(
  [
    () => state.isSortedByAttention,
    () => state.isSortedByDate,
    () => state.isSortedByOwn
  ],
  () => {
    // Сохраняем активные chip-фильтры оборудования в адресной строке.
    setQueries({
      equipmentAttention: setQueryBoolean(state.isSortedByAttention),
      equipmentDate: setQueryBoolean(state.isSortedByDate),
      equipmentOwn: setQueryBoolean(state.isSortedByOwn)
    });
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
  display: flex;
  justify-content: end;
  gap: 10px;
}

.base-equipment__main {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.base-equipment__filters {
  display: flex;
  gap: 10px;
}

.base-equipment__chip {
  font-size: 14px;
}
</style>
