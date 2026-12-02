<template>
  <BasePage
    class="base-oborud"
    data-testid="BaseOborud"
    data-tour-id="BaseOborud-Main"
    @unmount-support="startThisTour"
  >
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
              class="base-oborud__table"
              data-testid="BaseOborud-Content-Column-1-Table"
              data-tour-id="BaseOborud-TableType"
              title="Тип"
              isTypeTable
              :count="state.allEquipmentTypeCount"
              :is-error-fetch="state.tableLoaders.type.isErrorFetch"
              :is-loading="state.tableLoaders.type.isLoading"
              :is-paginating="state.tableLoaders.type.isPaginating"
              :items="state.allEquipmentType"
              :search-string="state.searchType"
              :sub-type-id="state.subTypeId"
              :type="PaginationTableTypes.type"
              :type-id="state.typeId"
              @change="unmountsChange"
              @pagination-function="unmountFetchPagination"
              @unmount-clear-items="unmountsClearEquipmentType"
            />
          </div>

          <div
            class="base-oborud__column"
            data-testid="BaseOborud-Content-Column-2"
          >
            <PaginationTableNew
              ref="subtypeEquipmentRef"
              class="base-oborud__table"
              data-testid="BaseOborud-Content-Column-2-Table"
              data-tour-id="BaseOborud-TableSubtype"
              title="Подтип"
              :count="state.allEquipmentSubtypeCount"
              :is-error-fetch="state.tableLoaders.subType.isErrorFetch"
              :is-loading="state.tableLoaders.subType.isLoading"
              :is-paginating="state.tableLoaders.subType.isPaginating"
              :items="state.allEquipmentSubtype"
              :search-string="state.searchSubType"
              :sub-type-id="state.subTypeId"
              :type="PaginationTableTypes.subtype"
              :type-id="state.typeId"
              @change="unmountsChange"
              @pagination-function="unmountsDebounceSubtypeFetch"
              @unmount-clear-items="unmountsClearEquipmentSubtype"
            />
          </div>
        </div>

        <div
          class="base-oborud__buttons"
          data-testid="BaseOborud-Content-Buttons"
        >
          <YButton
            v-permission-disabled="SETTINGS_EQUIPMENT_PERMISSIONS.create"
            class="base-oborud__button"
            data-testid="BaseOborud-Content-Buttons-Button-1"
            data-tour-id="BaseOborud-Button-SozdatTip-1"
            size="small"
            @click="create(TypeSubTypeEntities.type)"
          >
            <template #left-icon>
              <YIcon
                data-testid="BaseOborud-Content-Buttons-Button-1-Icon"
                name="plus16"
                :height="16"
                :width="16"
              />
            </template>

            <template #default> Создать тип</template>
          </YButton>

          <YTooltip
            data-testid="BaseOborud-Content-Buttons-Tooltip-2"
            hint="Сначала выберите Тип"
            position="top-center"
            :is-can-show="!state.typeId"
          >
            <YButton
              v-permission-disabled="SETTINGS_EQUIPMENT_PERMISSIONS.create"
              class="base-oborud__button"
              data-testid="BaseOborud-Content-Buttons-Button-2"
              data-tour-id="BaseOborud-Button-SozdatPodtip-2"
              size="small"
              :disabled="!state.typeId"
              @click="create(TypeSubTypeEntities.subtype)"
            >
              <template #left-icon>
                <YIcon
                  data-testid="BaseOborud-Content-Buttons-Button-2-Icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Создать подтип</template>
            </YButton>
          </YTooltip>

          <YButton
            v-permission-disabled="SETTINGS_EQUIPMENT_PERMISSIONS.update"
            class="base-oborud__button"
            data-testid="BaseOborud-Content-Buttons-Button-3"
            data-tour-id="BaseOborud-Button-Redaktirovat-3"
            size="small"
            :disabled="!state.typeId && !state.subTypeId"
            @click="edit()"
          >
            <template #left-icon>
              <YIcon
                data-testid="BaseOborud-Content-Buttons-Button-2-Icon"
                name="editing"
                :height="16"
                :width="16"
              />
            </template>

            <template #default> Редактировать</template>
          </YButton>

          <YButton
            v-permission-disabled="SETTINGS_EQUIPMENT_PERMISSIONS.archive"
            class="base-oborud__button"
            data-testid="BaseOborud-Content-Buttons-Button-4"
            data-tour-id="BaseOborud-Button-Arhiv-4"
            size="small"
            :disabled="!state.typeId && !state.subTypeId"
            @click="showConfirmRemove"
          >
            <template #left-icon>
              <YIcon
                data-testid="BaseOborud-Content-Buttons-Button-2-Icon"
                name="archive"
                :height="16"
                :width="16"
              />
            </template>

            <template #default> Архив</template>
          </YButton>
        </div>
      </div>

      <ModalAddEditEquipment
        :data-testid="`BaseOborud-ModalAddEditEquipment${state.keyModals}`"
        :open="state.showIs"
        :parametrs="state.parametrs"
        @unmount-action="unmount"
        @unmount-close="unmountsModal"
      />

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="unmountsModal"
        @unmount-confirm="remove"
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
import { useTour } from '@/extensions/use-tour';
import { baseOborudTour } from './base-oborud.tour';
import { debounce, random } from 'lodash';
import { computed, reactive, ref } from 'vue';
import ModalAddEditEquipment from '@/components/Equipment/ModalAddEditEquipment.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { useEquipmentStore } from '@/stores/equipment';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import BasePage from '@/components/BasePage/BasePage.vue';
import PaginationTableNew from '@/UI/PaginationTableNew.vue';
import { TypeSubTypeEntities } from '@pksep/zod-shared';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { IModalEquipmentActionDto } from '@/components/Equipment/interfaces/interfaces';
import { ActionsEnum } from '@/layouts/enums/enums';
import useFilters from '@/extensions/filters/use-filter';
import type { TSettingsPaginationTableKey } from '@/views/Settings/interface';
import { SETTINGS_EQUIPMENT_PERMISSIONS } from '@/utils/permissions/permission-policies';

const equipmentStore = useEquipmentStore();
const permissionsStore = usePermissionsStore();
const { setQueries } = useFilters();

const props = withDefaults(
  defineProps<{
    qType?: string;
    qSubType?: string;
  }>(),
  {
    qSubType: '',
    qType: ''
  }
);

const state = reactive({
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  equipmentType: null,
  equipmentSubtype: null,
  loader: false,
  tableLoaders: {
    type: {
      isLoading: false,
      isPaginating: false,
      isErrorFetch: false
    },
    subType: {
      isLoading: false,
      isPaginating: false,
      isErrorFetch: false
    }
  },
  typeId: null,
  subTypeId: null,
  isShowConfirm: false,
  searchType: props.qType,
  searchSubType: props.qSubType,
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  allEquipmentTypeCount: computed(() => equipmentStore.allEquipmentTypeCount),
  allEquipmentSubtypeCount: computed(
    () => equipmentStore.allEquipmentSubtypeCount
  ),
  choosenItemLabel: computed(
    () => state.equipmentSubtype?.name || state.equipmentType?.name || ''
  )
});
const subtypeEquipmentRef = ref(null);
const typeEquipmentRef = ref(null);

const unmountsModal = (): void => {
  state.showIs = false;
  state.isShowConfirm = false;
};

/** Применяет создание или изменение справочника при наличии права роли. */
const unmount = async (res: IModalEquipmentActionDto): Promise<void> => {
  // Выбираем разрешение по фактическому действию модального окна.
  const permission =
    res.action === ActionsEnum.update
      ? SETTINGS_EQUIPMENT_PERMISSIONS.update
      : SETTINGS_EQUIPMENT_PERMISSIONS.create;

  // Событие модалки не должно обходить ограничение текущей роли.
  if (!permissionsStore.canRequirement(permission)) return;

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

/**
 * Загружает типы оборудования и сохраняет строку поиска в query.
 * @param data Параметры пагинации таблицы типов.
 */
const unmountFetchPagination = async (data: {
  page: number;
  instans: number;
  searchString: string;
  subTypeId: number;
  typeId: number;
}): Promise<void> => {
  // Поиск живет внутри таблицы, поэтому сохраняем его в query.
  setQueries({
    qType: data.searchString
  });

  await updateTableData('type', data, async () => {
    // Загружаем типы оборудования с текущими параметрами пагинации.
    await equipmentStore.fetchEquipmentTypePagination(data);
  });
};

/** Открывает подтверждение архивирования при наличии права роли. */
const showConfirmRemove = (): void => {
  // Программный вызов не должен открывать архивирование без права роли.
  if (!permissionsStore.canRequirement(SETTINGS_EQUIPMENT_PERMISSIONS.archive))
    return;

  state.isShowConfirm = true;
};

//Нужна задержка из-за дублирования запроса при обновление typeId
// дублирование происходит при срабатывание watch внутри PaginationTableNew
const unmountsDebounceSubtypeFetch = debounce(
  async (data: {
    page: number;
    instans: number;
    searchString: string;
    subTypeId: number;
    typeId: number;
  }): Promise<void> => {
    // Поиск живет внутри таблицы, поэтому сохраняем его в query.
    setQueries({
      qSubType: data.searchString
    });

    await updateTableData('subType', data, async () => {
      // Загружаем подтипы оборудования с текущими параметрами пагинации.
      await equipmentStore.fetchEquipmentSubtypePagination(data);
    });
  },
  200
);

/**
 * Включает нужный skeleton для таблицы оборудования.
 * @param key Ключ таблицы, в которой начался запрос.
 * @param data Параметры пагинации текущей таблицы.
 * @returns Признак запроса следующей страницы.
 */
const startTableLoading = (
  key: TSettingsPaginationTableKey,
  data: any
): boolean => {
  // Страницы больше нулевой считаем догрузкой по пагинации.
  const isPaginating = Boolean(data?.page > 0);

  // Для первой страницы показываем полный skeleton таблицы.
  state.tableLoaders[key].isLoading = !isPaginating;

  // Для следующих страниц показываем skeleton пагинации.
  state.tableLoaders[key].isPaginating = isPaginating;

  // Возвращаем тип загрузки, чтобы корректно снять нужное состояние.
  return isPaginating;
};

/**
 * Выключает skeleton таблицы оборудования после завершения запроса.
 * @param key Ключ таблицы, в которой завершился запрос.
 * @param isPaginating Признак завершенной пагинационной загрузки.
 */
const stopTableLoading = (
  key: TSettingsPaginationTableKey,
  isPaginating: boolean
): void => {
  // Пагинационный skeleton всегда снимаем после завершения запроса.
  state.tableLoaders[key].isPaginating = false;

  // Полный skeleton снимаем только после загрузки первой страницы.
  if (!isPaginating) state.tableLoaders[key].isLoading = false;
};

/**
 * Выполняет загрузку таблицы оборудования и удерживает skeleton до конца запроса.
 * @param key Ключ таблицы оборудования.
 * @param data Параметры пагинации и поиска.
 * @param callback Функция запроса данных таблицы.
 */
const updateTableData = async (
  key: TSettingsPaginationTableKey,
  data: any,
  callback: () => Promise<void>
): Promise<void> => {
  // Включаем подходящий skeleton и запоминаем тип загрузки.
  const isPaginating = startTableLoading(key, data);
  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.tableLoaders[key].isErrorFetch = false;

  try {
    // Выполняем переданный запрос данных.
    await callback();
  } catch {
    // Показываем ошибку нужной таблицы, сохраняя текущие строки.
    state.tableLoaders[key].isErrorFetch = true;
  } finally {
    // Снимаем skeleton даже если запрос завершился ошибкой.
    stopTableLoading(key, isPaginating);
  }
};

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

/** Открывает создание типа или подтипа оборудования. */
const create = (equipment: TypeSubTypeEntities): void => {
  // Программный вызов не должен открывать создание без права роли.
  if (!permissionsStore.canRequirement(SETTINGS_EQUIPMENT_PERMISSIONS.create))
    return;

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

/** Открывает редактирование выбранного типа или подтипа оборудования. */
const edit = (): void => {
  // Программный вызов не должен открывать редактирование без права роли.
  if (!permissionsStore.canRequirement(SETTINGS_EQUIPMENT_PERMISSIONS.update))
    return;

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

/** Архивирует выбранный тип или подтип оборудования. */
const remove = async (): Promise<void> => {
  // Повторно проверяем право непосредственно перед архивирующим запросом.
  if (!permissionsStore.canRequirement(SETTINGS_EQUIPMENT_PERMISSIONS.archive))
    return;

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

const { startThisTour } = useTour('base-oborud-tour', baseOborudTour);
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
  width: 480px;

  display: flex;
  flex-direction: column;
  gap: 10px;
}

.base-oborud__table {
  --base-pagination-table-height: calc(100vh - 239px);
  height: 100%;
  width: 100%;
  padding: 10px 1px 10px 10px;
}

:deep(.base-oborud__table .base-pagination-table__th) {
  height: 66px;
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
