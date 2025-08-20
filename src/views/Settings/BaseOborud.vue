<template>
  <BasePage class="base-oborud" data-testid="BaseOborud">
    <template #title> База оборудования </template>

    <template #default>
      <div class="base-oborud__content" data-testid="BaseOborud-Content">
        <div class="base-oborud__row" data-testid="BaseOborud-Content-Row">
          <div
            class="base-oborud__column"
            data-testid="BaseOborud-Content-Column-1"
          >
            <PaginationTableNew
              ref="typeEquipmentRef"
              title="Тип"
              isTypeTable
              class="base-oborud__table"
              data-testid="BaseOborud-Content-Column-1-Table"
              :items="state.allEquipmentType"
              :count="state.allEquipmentTypeCount"
              :sub-type-id="state.subTypeId"
              :type-id="state.typeId"
              :type="PaginationTableTypes.type"
              @pagination-function="equipmentStore.fetchEquipmentTypePagination"
              @unmount-clear-items="unmountsClearEquipmentType"
              @change="unmountsChange"
            />
          </div>

          <div
            class="base-oborud__column"
            data-testid="BaseOborud-Content-Column-2"
          >
            <PaginationTableNew
              ref="subtypeEquipmentRef"
              title="Подтип"
              :items="state.allEquipmentSubtype"
              :count="state.allEquipmentSubtypeCount"
              :sub-type-id="state.subTypeId"
              class="base-oborud__table"
              data-testid="BaseOborud-Content-Column-2-Table"
              :type-id="state.typeId"
              :type="PaginationTableTypes.subtype"
              @pagination-function="unmountsDebounceSubtypeFetch"
              @unmount-clear-items="unmountsClearEquipmentSubtype"
              @change="unmountsChange"
            />
          </div>
        </div>

        <div
          class="base-oborud__buttons"
          data-testid="BaseOborud-Content-Buttons"
          v-if="state.hasAcess"
        >
          <YButton
            class="base-oborud__button"
            size="small"
            data-testid="BaseOborud-Content-Buttons-Button-1"
            @click="create(TypeSubTypeEntities.type)"
          >
            <template #left-icon>
              <YIcon
                :width="16"
                :height="16"
                name="plus16"
                data-testid="BaseOborud-Content-Buttons-Button-1-Icon"
              />
            </template>

            <template #default> Создать тип</template>
          </YButton>

          <YTooltip
            :is-can-show="!state.typeId"
            position="top-center"
            data-testid="BaseOborud-Content-Buttons-Tooltip-2"
            hint="Сначала выберите Тип"
          >
            <YButton
              class="base-oborud__button"
              size="small"
              :disabled="!state.typeId"
              @click="create(TypeSubTypeEntities.subtype)"
              data-testid="BaseOborud-Content-Buttons-Button-2"
            >
              <template #left-icon>
                <YIcon
                  :width="16"
                  :height="16"
                  name="plus16"
                  data-testid="BaseOborud-Content-Buttons-Button-2-Icon"
                />
              </template>

              <template #default> Создать подтип</template>
            </YButton>
          </YTooltip>

          <YButton
            class="base-oborud__button"
            size="small"
            :disabled="!state.typeId && !state.subTypeId"
            data-testid="BaseOborud-Content-Buttons-Button-3"
            @click="edit()"
          >
            <template #left-icon>
              <YIcon
                :width="16"
                :height="16"
                name="editing"
                data-testid="BaseOborud-Content-Buttons-Button-2-Icon"
              />
            </template>

            <template #default> Редактировать</template>
          </YButton>

          <YButton
            class="base-oborud__button"
            size="small"
            :disabled="!state.typeId && !state.subTypeId"
            data-testid="BaseOborud-Content-Buttons-Button-4"
            @click="showConfirmRemove"
          >
            <template #left-icon>
              <YIcon
                :width="16"
                :height="16"
                name="archive"
                data-testid="BaseOborud-Content-Buttons-Button-2-Icon"
              />
            </template>

            <template #default> Архив</template>
          </YButton>
        </div>
      </div>

      <ModalAddEditEquipment
        @unmount-action="unmount"
        @unmount-close="unmountsModal"
        :parametrs="state.parametrs"
        :open="state.showIs"
        :data-testid="`BaseOborud-ModalAddEditEquipment${state.keyModals}`"
      />

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-confirm="remove"
        @unmount-close="unmountsModal"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите перенести в архив “{{
            state.choosenItemLabel
          }}”?
        </template>
      </ModalConfirm>

      <Loader v-if="state.loader" data-testid="BaseOborud-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { debounce, random } from 'lodash';
import { computed, onMounted, reactive, ref } from 'vue';
import ModalAddEditEquipment from '@/components/Equipment/ModalAddEditEquipment.vue';
import { useAuthStore } from '@/stores/auth';
import { useEquipmentStore } from '@/stores/equipment';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import BasePage from '@/components/BasePage/BasePage.vue';
import PaginationTableNew from '@/UI/PaginationTableNew.vue';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { IModalEquipmentActionDto } from '@/components/Equipment/interfaces/interfaces';
import { ActionsEnum } from '@/layouts/enums/enums';

const equipmentStore = useEquipmentStore();
const authStore = useAuthStore();
const state = reactive({
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  equipmentType: null,
  equipmentSubtype: null,
  loader: false,
  typeId: null,
  subTypeId: null,
  isShowConfirm: false,
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  allEquipmentTypeCount: computed(() => equipmentStore.allEquipmentTypeCount),
  allEquipmentSubtypeCount: computed(
    () => equipmentStore.allEquipmentSubtypeCount
  ),
  choosenItemLabel: computed(
    () => state.equipmentSubtype?.name || state.equipmentType?.name || ''
  ),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'equipment', true)
  )
});
const subtypeEquipmentRef = ref(null);
const typeEquipmentRef = ref(null);

const unmountsModal = (): void => {
  state.showIs = false;
  state.isShowConfirm = false;
};

const unmount = async (res: IModalEquipmentActionDto): Promise<void> => {
  state.loader = true;

  if (res.type === TypeSubTypeEntities.type) {
    if (res.action === ActionsEnum.update) {
      await equipmentStore.updateEquipmentType({
        id: state.typeId,
        name: res.name
      });

      state.equipmentType = await equipmentStore.getOneEquipmentType(
        state.typeId
      );
    }
    if (res.action === ActionsEnum.create)
      await equipmentStore.addEquipmentType({ name: res.name });
  }

  if (res.type === TypeSubTypeEntities.subtype) {
    if (res.action === ActionsEnum.create) {
      await equipmentStore.createEquipmentPT({
        name: res.name,
        parentId: state.typeId
      });
    }
    if (res.action === ActionsEnum.update) {
      await equipmentStore.updateEquipmentPType({
        id: state.subTypeId,
        name: res.name
      });

      state.equipmentSubtype = await equipmentStore.getOneEquipmentPType(
        state.subTypeId
      );
    }
  }
  state.loader = false;
};

const showConfirmRemove = (): void => {
  state.isShowConfirm = true;
};

//Нужна задержка из-за дублирования запроса при обновление typeId
// дублирование происходит при срабатывание watch внутри PaginationTableNew
const unmountsDebounceSubtypeFetch = debounce(
  equipmentStore.fetchEquipmentSubtypePagination,
  200
);

const unmountsChange = async (parametrs: { id: number; type: string }) => {
  if (parametrs.type === PaginationTableTypes.type) {
    if (state.typeId === parametrs.id) {
      state.typeId = null;
      state.equipmentType = null;
    } else {
      state.typeId = parametrs.id;
      state.equipmentType = await equipmentStore.getOneEquipmentType(
        state.typeId
      );
    }
    subtypeEquipmentRef.value.clearFilters();
    state.subTypeId = null;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subTypeId === parametrs.id) {
      state.subTypeId = null;
      state.equipmentSubtype = null;
    } else {
      state.subTypeId = parametrs.id;
      state.equipmentSubtype = await equipmentStore.getOneEquipmentPType(
        state.subTypeId
      );
    }
  }
};
const unmountsClearEquipmentType = () => {
  equipmentStore.clearEquipmentType();
};
const unmountsClearEquipmentSubtype = () => {
  equipmentStore.clearEquipmentSubtype();
};

const create = (equipment: TypeSubTypeEntities): void => {
  const type = ActionsEnum.create;
  if (equipment === TypeSubTypeEntities.subtype) {
    if (!state.equipmentType) return;
    state.parametrs = { equipment, type, parent: state.equipmentType };
  }

  if (equipment === TypeSubTypeEntities.type)
    state.parametrs = { equipment, type };

  state.keyModals = random(1, 999);
  state.showIs = true;
};

const edit = (): void => {
  let equipment: TypeSubTypeEntities = TypeSubTypeEntities.type;
  if (state.subTypeId) equipment = TypeSubTypeEntities.subtype;
  const type = ActionsEnum.update;

  if (equipment === TypeSubTypeEntities.type) {
    if (!state.equipmentType) return;
    state.parametrs = {
      equipment,
      type,
      data: { name: state.equipmentType.name, id: state.equipmentType.id }
    };
  }

  if (equipment === TypeSubTypeEntities.subtype) {
    if (!state.equipmentSubtype) return;
    state.parametrs = {
      equipment,
      type,
      parent: state.equipmentType || state.equipmentSubtype.equipmentTypes[0],
      data: { name: state.equipmentSubtype.name, id: state.equipmentSubtype.id }
    };
  }

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const remove = async (): Promise<void> => {
  state.loader = true;
  const type = state.subTypeId
    ? TypeSubTypeEntities.subtype
    : TypeSubTypeEntities.type;

  if (type === TypeSubTypeEntities.type && state.typeId) {
    const res = await equipmentStore.banEquipmentType(state.typeId);
    if (res) {
      state.typeId = null;
      state.equipmentType = null;
    }
  }

  if (type === TypeSubTypeEntities.subtype && state.subTypeId) {
    const res = await equipmentStore.banEquipmentPType(state.subTypeId);
    if (res) {
      state.subTypeId = null;
      state.equipmentSubtype = null;
    }
  }
  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  await equipmentStore.fetchAllEquipmentType();
  await equipmentStore.getAllEquipmentPType();
  state.loader = false;
});
</script>

<style scoped>
.base-oborud__content {
  width: max-content;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.base-oborud__row {
  display: flex;
  gap: 10px;
}

.base-oborud__column {
  flex: 1 1 0;
  width: 28.385416667vw;

  display: flex;
  flex-direction: column;
  gap: 10px;
}

.base-oborud__table {
  --base-pagination-table-height: calc(100vh - 239px);
  height: 100%;
  width: 100%;
  padding: 15px 5px 15px 15px;
}

:deep(.base-oborud__table .table__body) {
  min-height: 300px;
}

.base-oborud__buttons {
  height: 40px;
  align-self: flex-end;
  display: flex;
  gap: 10px;
}

.base-oborud .base-oborud__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.base-oborud .base-oborud__button:first-child .icon-yui-kit {
  display: flex;
}
</style>
