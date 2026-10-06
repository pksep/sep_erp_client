<template>
  <BasePage data-tour-id="BaseMaterials-Main" @unmount-support="startThisTour">
    <template #title>База материалов</template>

    <template #default>
      <MaterialTableList
        ref="tableMaterial"
        light
        @unmount-set="unmountSetMaterial"
      />
      <div class="action-btns">
        <YButton
          v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.create"
          data-tour-id="BaseMaterials-CreateBtn"
          size="small"
          type="primary"
          @click="$router.push({ name: 'material-add' })"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать
        </YButton>
        <YButton
          v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.create"
          data-tour-id="BaseMaterials-CreateCopyBtn"
          size="small"
          type="primary"
          :disabled="!state.isSelected"
          @click="
            $router.push({
              name: 'material-edit',
              params: {
                copy: 'true',
                id: state.selectedMaterial?.id
              }
            })
          "
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать копированием
        </YButton>
        <YButton
          v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.update"
          data-tour-id="BaseMaterials-EditBtn"
          size="small"
          type="primary"
          :disabled="!state.isSelected"
          @click="openMaterialEditor"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>
        <YButton
          v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.archive"
          data-tour-id="BaseMaterials-ArchiveBtn"
          size="small"
          type="primary"
          :disabled="!state.isSelected"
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
    @unmount-confirm="banMaterial"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{
        state.selectedMaterial?.name
      }}”?
    </template>
  </ModalConfirm>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils';
import MaterialTableList from '@/components/Materials/MaterialTableList.vue';
import { defineAsyncComponent, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
import { useMaterialStore } from '@/stores/material';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import type { ModelMaterial } from '@pksep/zod-shared';
import type { IMaterialTableListRef } from '@/components/Materials/interfaces/interfaces';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useTour } from '@/extensions/use-tour';
import { baseMaterialsTour } from './basematerials.tour';
import { usePermissionsStore } from '@/stores/permissions';
import { CATALOG_MATERIALS_PERMISSIONS } from '@/utils/permissions/permission-policies';

const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  materialInstans?: QueryProp;
  materialAttention?: QueryProp;
  materialDate?: QueryProp;
  materialOwn?: QueryProp;
  materialTypeQ?: QueryProp;
  materialSubTypeQ?: QueryProp;
  materialQ?: QueryProp;
}>();

const materialStore = useMaterialStore();
const tableMaterial = ref<IMaterialTableListRef | null>(null);
const permissionsStore = usePermissionsStore();
const router = useRouter();
const { startThisTour } = useTour('base-materials-tour', baseMaterialsTour);

const state = reactive({
  loader: false,
  banDialogOpen: false,
  keyModals: 0,
  isSelected: false,
  selectedMaterial: null as ModelMaterial | null
});

/** Открывает редактор только при наличии разрешения на изменение материала. */
const openMaterialEditor = async (): Promise<void> => {
  // Переход разрешён только для реально выбранного материала.
  if (!state.selectedMaterial) return;
  // Проверка в обработчике дополняет визуальную блокировку общей директивы.
  if (!permissionsStore.canRequirement(CATALOG_MATERIALS_PERMISSIONS.update)) {
    return;
  }

  // Для разрешённой роли сохраняем прежнюю навигацию в редактор материала.
  await router.push({
    name: 'material-edit',
    params: { copy: 'false', id: state.selectedMaterial.id }
  });
};

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

/** Сохраняет выбранный материал по id из уже загруженной таблицы. */
const unmountSetMaterial = (
  id: number | null,
  type: PaginationTableTypes
): void => {
  // Служебное событие таблицы снимает доступность действий.
  if (id === null) {
    state.isSelected = false;
    return;
  }

  // Типы и подтипы не являются выбранным материалом.
  if (type === PaginationTableTypes.item) {
    // Получаем запись по id из видимых строк без отдельного запроса.
    state.selectedMaterial = tableMaterial.value?.getMaterialById(id) ?? null;

    if (state.selectedMaterial) {
      // Сохраняем прежнюю небольшую задержку включения кнопок.
      setTimeout(() => (state.isSelected = true), 5);
      return;
    }
  }
};

const banMaterial = async (): Promise<void> => {
  if (!state.selectedMaterial) return;

  state.loader = true;
  const res = await materialStore.bannedMaterial(state.selectedMaterial.id);
  if (!res) return showMessage('', 'Произошла ошибка', 'e');
  showMessage('', 'Материал перемещен в архив', 's');
  state.banDialogOpen = false;
  state.loader = false;
  state.isSelected = false;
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
