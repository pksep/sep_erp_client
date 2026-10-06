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
          ref="tableEquipment"
          data-testid="BaseEquipment"
          :is-sorted-by-attention="state.isSortedByAttention"
          :is-sorted-by-date="state.isSortedByDate"
          :is-sorted-by-own="state.isSortedByOwn"
          @unmount-set="selectEquipment"
        />

        <div class="action-btns" data-testid="BaseEquipment-ActionsButtons">
          <YButton
            v-permission-disabled="CATALOG_EQUIPMENT_PERMISSIONS.create"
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
            v-permission-disabled="CATALOG_EQUIPMENT_PERMISSIONS.create"
            data-testid="BaseEquipment-ActionsButtons-Copy"
            data-tour-id="BaseEquipment-CreateCopyBtn"
            size="small"
            :disabled="!selectedEquipment"
            @click="
              $router.push({
                name: 'equipment-edit',
                params: {
                  copy: 'true',
                  id: selectedEquipment.id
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
            v-permission-disabled="CATALOG_EQUIPMENT_PERMISSIONS.update"
            data-testid="BaseEquipment-ActionsButtons-Edit"
            data-tour-id="BaseEquipment-EditBtn"
            size="small"
            :disabled="!selectedEquipment"
            @click="openEquipmentEditor"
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
            v-permission-disabled="CATALOG_EQUIPMENT_PERMISSIONS.archive"
            data-testid="BaseEquipment-ActionsButtons-Archive"
            data-tour-id="BaseEquipment-ArchiveBtn"
            size="small"
            :disabled="!selectedEquipment"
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
      Вы уверены, что хотите перенести в архив “{{ selectedEquipment?.name }}”?
    </template>
  </ModalConfirm>
</template>

<script setup lang="ts">
import { defineAsyncComponent, reactive, ref, watch } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import TableEquipmentList from '@/components/Equipment/TableEquipmentList.vue';
import type { ITableEquipmentListRef } from '@/components/Equipment/interfaces/interfaces';
import type { ModelEquipment } from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useTour } from '@/extensions/use-tour';
import { baseEquipmentTour } from './base-equipment.tour';
import Chip from '@/UI/Chips/Chip.vue';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryBoolean,
  setQueryBoolean
} from '@/extensions/filters/query-filter-utils';
import { useRoute, useRouter } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
import { usePermissionsStore } from '@/stores/permissions';
import { CATALOG_EQUIPMENT_PERMISSIONS } from '@/utils/permissions/permission-policies';
const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  equipmentAttention?: QueryProp;
  equipmentDate?: QueryProp;
  equipmentOwn?: QueryProp;
}>();

const equipmentStore = useEquipmentStore();
const tableEquipment = ref<ITableEquipmentListRef | null>(null);
const selectedEquipment = ref<ModelEquipment | null>(null);
const permissionsStore = usePermissionsStore();
const { startThisTour } = useTour('base-equipment-tour', baseEquipmentTour);
const route = useRoute();
const router = useRouter();
const { setQueries } = useFilters();
const state = reactive({
  loader: false,
  itemFiles: null,
  showFile: false,
  showProviders: false,
  banDialogOpen: false,
  isSortedByAttention: getQueryBoolean(route.query.equipmentAttention),
  isSortedByDate: getQueryBoolean(route.query.equipmentDate),
  isSortedByOwn: getQueryBoolean(route.query.equipmentOwn)
});

/** Сохраняет полученный от таблицы id выбранного оборудования. */
const selectEquipment = (id: number | null): void => {
  // Повторный клик по строке сохраняет доступность действий, как и раньше.
  if (id === null) return;

  // Держим запись локально, чтобы фильтрация не сбрасывала действия над ней.
  selectedEquipment.value = tableEquipment.value?.getEquipmentById(id) ?? null;
};

/** Открывает редактор только при наличии разрешения на изменение оборудования. */
const openEquipmentEditor = async (): Promise<void> => {
  // Без выбранной строки переход невозможен независимо от разрешения роли.
  if (!selectedEquipment.value) return;
  // Повторная проверка не позволяет обработчику обойти disabled-директиву.
  if (!permissionsStore.canRequirement(CATALOG_EQUIPMENT_PERMISSIONS.update)) {
    return;
  }

  // Разрешённого пользователя переводим в существующий редактор оборудования.
  await router.push({
    name: 'equipment-edit',
    params: { copy: 'false', id: selectedEquipment.value.id }
  });
};

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

/** Архивирует выбранное оборудование и очищает выбор после успеха. */
const banned = async (): Promise<void> => {
  // Без выбранной записи запрос не выполняется.
  if (!selectedEquipment.value) return;

  // Существующее действие архивации сообщает, удалось ли скрыть запись.
  const isArchived = await equipmentStore.banEquipment(
    selectedEquipment.value.id
  );

  // После успешной архивации сбрасываем только локальный выбор страницы.
  if (isArchived) selectedEquipment.value = null;

  // Закрываем окно подтверждения после завершения действия.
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
