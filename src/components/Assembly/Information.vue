<template>
  <div
    class="header-waybill"
    data-testid="ModalAddWaybill-WaybillDetails-WaybillHeader"
    :class="{ 'header-waybill_with-tasks': $slots['production-tasks'] }"
  >
    <div
      class="information__operation"
      :data-testid="`${props.dataTestid}-OperationInfo`"
    >
      <RowLabel
        data-tour-id="Information-Operation"
        :data-testid="`${props.dataTestid}-OperationName`"
      >
        <template #title>Операция:</template>
        <template #default>
          <span class="link">{{ props.operation?.full_name || '-' }}</span>
        </template>
      </RowLabel>

      <RowLabel
        class="information__executer-row"
        data-tour-id="Information-Executer"
        :data-testid="`${props.dataTestid}-OperationExecuter`"
      >
        <template #title>{{ executerTitle }}:</template>
        <template #default>
          <YBaseFilter
            v-if="canChangeExecuter"
            class="information__executer-filter"
            data-tour-id="Information-ExecuterFilter"
            is-search
            is-use-anchor
            :data-testid="`${props.dataTestid}-OperationExecuter-Filter`"
            :options="executerOptions"
            :title="executerTitle"
            @change="handleChangeExecuter"
            @unmount-open.once="loadExecuterOptions"
            @unmount-pagination="handleExecuterPagination"
          >
            <template #body="{ closeOpenList }">
              <div
                v-if="executerName !== '-'"
                class="information__executer-wrapper"
              >
                <button
                  class="information__executer link"
                  type="button"
                  :aria-label="`Изменить: ${executerTitle.toLowerCase()}`"
                  :disabled="state.isExecuterSaving"
                  @click="closeOpenList"
                >
                  {{ executerName }}
                </button>

                <YButton
                  class="information__executer-button"
                  size="little"
                  type="secondary"
                  :aria-label="`Изменить: ${executerTitle.toLowerCase()}`"
                  :data-testid="`${props.dataTestid}-OperationExecuter-Filter-Reset`"
                  :disabled="state.isExecuterSaving"
                  @click="closeOpenList"
                >
                  <YIcon
                    height="16"
                    name="reset"
                    width="16"
                    :data-testid="`${props.dataTestid}-OperationExecuter-Filter-Reset-Icon`"
                  />
                </YButton>
              </div>

              <YButton
                v-else
                class="information__executer-button"
                size="little"
                type="secondary"
                :disabled="state.isExecuterSaving"
                @click="closeOpenList"
              >
                Выбрать
              </YButton>
            </template>
          </YBaseFilter>

          <span v-else class="link">{{ executerName }}</span>
        </template>
      </RowLabel>

      <RowLabel
        data-tour-id="Information-Ordered"
        :data-testid="`${props.dataTestid}-Ordered`"
      >
        <template #title>Заказано:</template>
        <template #default>{{ ordered }}</template>
      </RowLabel>

      <RowLabel
        data-tour-id="Information-OrderedByProductionTask"
        :data-testid="`${props.dataTestid}-OrderedByProductionTask`"
      >
        <template #title>Заказано по ПЗ:</template>
        <template #default>{{ orderedByProductionTask ?? '—' }}</template>
      </RowLabel>
    </div>

    <div
      class="information__entity"
      data-testid="ModalAddWaybill-WaybillDetails-InfoBlock"
    >
      <YTable data-testid="ModalAddWaybill-WaybillDetails-AssemblyTable">
        <template #colspan>
          <col style="width: 140px" />
          <col style="width: clamp(140px, 50vw, 180px)" />
          <col style="width: 100px" />
          <col style="width: 100px" />
        </template>
        <template #head>
          <YHeadTableRow
            data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableHeaderRow"
            style="height: 66px"
          >
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-DesignationColumn"
              data-tour-id="Information-Designation"
            >
              Обозначение
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-NameColumn"
              data-tour-id="Information-Name"
            >
              Наименование
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityColumn"
              data-tour-id="Information-RequiredQuantity"
            >
              <YTooltip
                class="information__tooltip"
                hint="Необходимое кол-во"
                position="top-center"
              >
                Необходимое кол-во
              </YTooltip>
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityColumn"
              data-tour-id="Information-ComplectationReadiness"
            >
              <YTooltip
                class="information__tooltip"
                hint="Уровень готовности к комплектации по ПЗ"
                position="top-center"
              >
                Уровень готовности к комплектации по ПЗ
              </YTooltip>
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #body>
          <YTableRow
            v-if="state.izd"
            data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableRow"
          >
            <YTableTd
              data-testid="ModalAddWaybill-WaybillDetails-DesignationCell"
              style="height: 40px"
            >
              {{ state.izd?.designation || '-' }}
            </YTableTd>
            <!-- Обозначение -->
            <YTableTd
              v-permission-disabled="
                getCatalogEntityViewPermission(state.entityType)
              "
              class="link"
              data-testid="ModalAddWaybill-WaybillDetails-NameCell"
              @click="handleClickOnName(state.izd.id)"
            >
              <TableNameCell
                :discontinued="state.izd?.discontinued"
                :is-ordered-by-stock-order="isStorageOrder"
              >
                {{ state.izd?.name || '-' }}
              </TableNameCell>
            </YTableTd>
            <!-- Наименование -->
            <YTableTd
              class="center"
              data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityCell"
            >
              {{ props.requiredQuantity ?? '—' }}
            </YTableTd>
            <!-- Необходимое кол-во -->
            <YTableTd
              class="center"
              data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"
            >
              <span v-if="state.loadingShipments" role="status">Загрузка…</span>
              <div v-else class="center_block" style="gap: 10px">
                <YCircularProgress
                  v-if="state.perecentCreated !== null"
                  :percent="state.perecentCreated"
                />

                <div class="coming-table__percent">
                  {{
                    state.perecentCreated === null
                      ? '—'
                      : `${state.perecentCreated}%`
                  }}
                </div>
              </div>
            </YTableTd>
            <!-- Скомплектовано -->
          </YTableRow>
        </template>
      </YTable>
    </div>

    <div v-if="$slots['production-tasks']" class="information__tasks">
      <slot name="production-tasks" :warehouse-quantity="ordered" />
    </div>

    <div
      v-if="state.izd?.documents?.length"
      class="information__slider"
      data-testid="ModalAddWaybill-MainImgContainer"
      data-tour-id="Information-Media"
    >
      <h3 data-testid="ModalAddWaybilld-Title">Медиа</h3>
      <MediaSlider
        data-testid="ModalAddWaybilld-MediaSlider"
        :data="state.izd?.documents || []"
      />
    </div>
  </div>

  <ModalCbed
    v-if="state.entityType === ActionEntityTypes.cbed"
    :id="state.openEntityId"
    data-testid="TableCbed-Modal"
    :open="state.isShowCbedModal"
    @unmount-close="unmountCloseModal"
  />

  <ModalDetal
    v-if="state.entityType === ActionEntityTypes.detal"
    :id="state.openEntityId"
    data-testid="TableDetal-Modal"
    :open="state.isShowDetalModal"
    @unmount-close="unmountCloseModal"
  />

  <ModalProduct
    :id="state.openEntityId"
    data-testid="TableProduct-Modal"
    :open="state.isShowProductModal"
    @unmount-close="unmountCloseModal"
  />

  <ModalShipments
    :data-testid="`ModalShipmentsToIzed-ModalShipments${state.showedModalShipmentId}`"
    :id-shipments="state.showedModalShipmentId"
    :open="!!state.showedModalShipmentId"
    @unmount-close="state.showedModalShipmentId = null"
  />

  <ModalWorker
    :data-testid="`ModalShipmentsToIzed-ModalWorker${state.showedScladOrderId}`"
    :open="!!state.showedScladOrderId"
    :stock-order-id="state.showedScladOrderId"
    @unmount-close="state.showedScladOrderId = null"
  />

  <ModalHistoryAction
    :data-testid="`${props.dataTestid}-ModalHistoryAction`"
    :entity-id="state.izd?.id"
    :name="state.historyActionName"
    :open="state.historyShow"
    :type="state.entityType"
    @unmount-close="state.historyShow = false"
  />
</template>
<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  reactive,
  watch
} from 'vue';
import {
  IComplectationTableProps,
  IInformationEmit,
  ILegacyOperationEquipment
} from '@/components/Assembly/interfaces/interfaces';
import {
  ActionEntityTypes,
  GetPercentCreatedByProductionTasksDtoZod
} from '@pksep/zod-shared';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { useProductionTaskStore } from '@/stores/production-task';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import RowLabel from '@/UI/Labels/RowLabel.vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import useProductionTask from '@/api/production-task';
import useUsersFilter from '@/extensions/users/use-users-filter';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import type { IOption } from '@/components/interface';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const ModalWorker = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorker.vue')
);
const ModalHistoryAction = defineAsyncComponent(
  () => import('@/components/Editor/ModalHistoryAction.vue')
);

const productionTaskStore = useProductionTaskStore();
const {
  fetchSetEquipmentToProductionTaskItem,
  fetchSetResponsibleToProductionTaskItem
} = useProductionTask();
const { state: stateUsers, getUserById, loadUsersForFilter } = useUsersFilter();
const {
  state: stateEquipment,
  getEquipmentById,
  loadEquipmentForFilter,
  paginate: paginateEquipment
} = useEquipemntesFilter(undefined, { includeAllEquipment: true });

const props = withDefaults(defineProps<IComplectationTableProps>(), {
  dataTestid: 'ComplectationTable-Container-Root'
});
const emit = defineEmits<IInformationEmit>();

const state = reactive({
  entityId: null,
  entityType: null,
  izd: null,
  openEntityId: null,
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  allKolvoLeftToDo: 0,
  showedModalShipmentId: null,
  showedScladOrderId: null,
  loadingShipments: true,
  isExecuterOptionsLoading: false,
  isExecuterSaving: false,
  historyShow: false,
  perecentCreated: null as number | null,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: getTypeObject(state.entityType)
    }
  ])
});

/**
 * Возвращает производственную позицию, уже загруженную родительской модалкой.
 */
const productionSource = computed(() => {
  // В один момент времени передается либо сборка, либо металлообработка.
  return props.metalloworkin || props.assemble || null;
});

/**
 * Возвращает необходимое количество по текущему заказу склада.
 */
const ordered = computed(() => {
  // Не допускаем отрицательного остатка после полного изготовления позиции.
  return Math.max(
    Number(productionSource.value?.kolvo_shipments || 0) -
      Number(productionSource.value?.kolvo_create || 0),
    0
  );
});

/**
 * Возвращает количество по ПЗ из основного ответа производственной позиции.
 */
const orderedByProductionTask = computed<number | null>(() => {
  // Не подменяем неизвестное количество выбранного ПЗ общим заказом.
  if (props.productionTaskId) return props.productionTaskQuantity ?? null;
  // Отсутствующее поле старого ответа не подменяем складским количеством.
  return (
    props.productionTaskQuantity ??
    productionSource.value?.orderedByProductionTask ??
    null
  );
});

/**
 * Возвращает подпись типа исполнителя для текущего вида производства.
 */
const executerTitle = computed(() => {
  // Металлообработка назначается на оборудование, сборка — на исполнителя.
  return props.metalloworkin ? 'Оборудование' : 'Исполнитель';
});

/**
 * Определяет, меняется ли в заголовке оборудование, а не пользователь.
 */
const isEquipmentExecuter = computed<boolean>(() => {
  // Деталь выполняется на оборудовании, сборки и изделия — пользователем.
  return Boolean(props.metalloworkin);
});

/**
 * Возвращает варианты исполнителей из общих кешей производственных таблиц.
 */
const executerOptions = computed<IOption<string>[]>(() => {
  const typeOperationId = props.operation?.tOperationId;

  // Без типа операции используем общий список соответствующего ресурса.
  if (!typeOperationId) {
    return isEquipmentExecuter.value
      ? stateEquipment.options
      : stateUsers.options;
  }

  // Профильный список сохраняет приоритет квалифицированных ресурсов.
  return isEquipmentExecuter.value
    ? stateEquipment.optionsByTypeOperationId[typeOperationId] || []
    : stateUsers.optionsByTypeOperationId[typeOperationId] || [];
});

/**
 * Разрешает выбор только для созданной позиции операции выбранного ПЗ.
 */
const canChangeExecuter = computed<boolean>(() => {
  // Канонические endpoints назначения принимают id позиции операции.
  return Boolean(props.operation?.operationPositionId);
});

/**
 * Возвращает название назначенного оборудования из устаревшего JSON-поля.
 */
const getLegacyEquipmentName = (): string | null => {
  try {
    const equipmentList: ILegacyOperationEquipment[] = JSON.parse(
      props.operation?.eqList || '[]'
    );
    const selectedEquipment = equipmentList.find(
      equipment => equipment.id === props.operation?.equipmentId
    );

    // При наличии назначения не подменяем его первым допустимым станком.
    if (props.operation?.equipmentId) return selectedEquipment?.name || null;

    return equipmentList[0]?.name || null;
  } catch {
    // Некорректный старый список не должен ломать заголовок модалки.
    return null;
  }
};

/**
 * Возвращает имя назначенного исполнителя из уже загруженной операции.
 */
const executerName = computed(() => {
  // Сервер может вернуть как готовую подпись, так и связанную сущность.
  if (props.metalloworkin) {
    const executer =
      props.operation?.equipmentName ||
      props.operation?.equipment?.name ||
      getEquipmentById(props.operation?.equipmentId || 0)?.name ||
      props.operation?.equipments?.find(
        equipment => equipment.id === props.operation?.equipmentId
      )?.name;

    if (executer) return executer;

    return getLegacyEquipmentName() || '-';
  }

  const selectedUser =
    props.operation?.userLogin ||
    props.operation?.user?.login ||
    getUserById(props.operation?.userId || 0)?.login ||
    props.operation?.typeOperation?.users?.find(
      user => user.id === props.operation?.userId
    )?.login;

  return selectedUser || '-';
});

/**
 * Лениво загружает доступные ресурсы при первом открытии выбора.
 */
const loadExecuterOptions = async (): Promise<void> => {
  // Не создаём повторный запрос до завершения текущей загрузки.
  if (state.isExecuterOptionsLoading) return;

  state.isExecuterOptionsLoading = true;

  try {
    const typeOperationId = props.operation?.tOperationId || undefined;

    if (isEquipmentExecuter.value) {
      // Оборудование фильтруется по типу выбранной операции.
      await loadEquipmentForFilter(typeOperationId);
      return;
    }

    // Пользователи сортируются с приоритетом квалификации по операции.
    await loadUsersForFilter(typeOperationId);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.isExecuterOptionsLoading = false;
  }
};

/**
 * Подгружает следующую страницу оборудования в открытом списке.
 */
const handleExecuterPagination = (): void => {
  // Пользовательский список загружается целиком и пагинации не требует.
  if (!isEquipmentExecuter.value) return;

  void paginateEquipment(props.operation?.tOperationId || undefined);
};

/**
 * Сохраняет выбранного ответственного и обновляет данные модального окна.
 *
 * @param executerId Идентификатор пользователя или оборудования из фильтра.
 */
const handleChangeExecuter = async (executerId: string): Promise<void> => {
  const operationPositionId = props.operation?.operationPositionId;
  const normalizedExecuterId = Number(executerId);

  // Защищаем API от неполных данных и повторного сохранения.
  if (
    !operationPositionId ||
    !Number.isSafeInteger(normalizedExecuterId) ||
    state.isExecuterSaving
  )
    return;

  state.isExecuterSaving = true;

  try {
    if (isEquipmentExecuter.value) {
      // Деталь сохраняет назначение через канонический equipment endpoint.
      await fetchSetEquipmentToProductionTaskItem(
        operationPositionId,
        normalizedExecuterId
      );
    } else {
      // Сборки и изделия используют канонический responsible endpoint.
      await fetchSetResponsibleToProductionTaskItem({
        productionPosId: operationPositionId,
        userId: normalizedExecuterId
      });
    }

    // Родитель перечитает основную сущность и уже открытый процесс ПЗ.
    emit('unmount-refresh');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.isExecuterSaving = false;
  }
};

const isStorageOrder = computed(() => {
  let isStorage = false;
  if (props.metalloworkin && !props.metalloworkin?.shipment) {
    isStorage = true;
  }

  if (props.assemble && !props.assemble?.shipment) {
    isStorage = true;
  }

  return isStorage;
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.openEntityId = null;
};

/**
 * Открывает историю изменений текущей производственной сущности.
 */
const openHistory = (): void => {
  // Кнопка истории расположена в нижней панели родительской модалки.
  state.historyShow = true;
};

const handleClickOnName = (id: number): void => {
  if (!canViewCatalogEntity(state.entityType)) return;

  state.openEntityId = id;
  if (state.entityType === ActionEntityTypes.cbed) {
    state.isShowCbedModal = true;
  } else if (state.entityType === ActionEntityTypes.detal) {
    state.isShowDetalModal = true;
  } else if (state.entityType === ActionEntityTypes.product) {
    state.isShowProductModal = true;
  }
};

const getTypeObject = (is: string): string => {
  switch (is) {
    case ActionEntityTypes.product:
      return 'Продукт';
    case ActionEntityTypes.cbed:
      return 'Сборочная единица';
    case ActionEntityTypes.detal:
      return 'Деталь';
  }
};

let complectationPercentRequestVersion = 0;

/** Перечитывает процент, не блокируя шапку и не применяя устаревшие ответы. */
const loadComplectationPercent = async (): Promise<void> => {
  // Повторный запрос или закрытие модалки делают предыдущий ответ неактуальным.
  const requestVersion = ++complectationPercentRequestVersion;
  state.loadingShipments = true;
  state.perecentCreated = null;

  if (!props.entity) {
    // Пустые входные данные не должны оставлять локальный loader активным.
    state.izd = null;
    state.loadingShipments = false;
    return;
  }

  // Каталожная сущность и ее тип уже получены родительской модалкой.
  state.entityType = props.entityType;
  state.izd = props.entity;
  state.allKolvoLeftToDo = ordered.value;

  if (props.requiredQuantity === null) {
    // Пока количество выбранного ПЗ неизвестно, общий процент вводил бы в заблуждение.
    state.loadingShipments = false;
    return;
  }

  try {
    // Этот запрос больше не задерживает монтирование слота со списком ПЗ.
    // Общая схема согласует тип каталога с DTO запроса без приведения через any.
    const request = GetPercentCreatedByProductionTasksDtoZod.parse({
      id: props.entity.id,
      productionType: props.entityType
    });
    const perecentCreated = Number(
      await productionTaskStore.fetchCalculatePercentByProductionTask(
        request,
        props.productionTaskId,
        props.requiredQuantity
      )
    );

    // Быстрое обновление пути не позволяет старому ответу вернуть прежний процент.
    if (requestVersion !== complectationPercentRequestVersion) return;

    state.perecentCreated = perecentCreated >= 100 ? 100 : perecentCreated;
  } finally {
    // Ошибка процента не оставляет шапку и выбор ПЗ за вечным loader.
    if (requestVersion === complectationPercentRequestVersion) {
      state.loadingShipments = false;
    }
  }
};

// Процент использует то же количество, которое показано в соседней ячейке.
watch(
  [
    () => props.entity,
    () => props.entityType,
    () => props.productionTaskId,
    () => props.productionTaskQuantity,
    () => props.requiredQuantity
  ],
  loadComplectationPercent,
  { immediate: true }
);

/** Не применяет результат запроса к уже закрытой шапке. */
onBeforeUnmount((): void => {
  complectationPercentRequestVersion += 1;
});

defineExpose({
  openHistory
});
</script>
<style scoped>
h3 {
  margin: 0 0 15px 0;
}

.table-label {
  height: 50px;
  background-color: var(--surface-overlay) !important;
  color: var(--text-brand);
  font-size: 16px !important;
}

:deep(.accordion__summary h3) {
  color: var(--text-primary) !important;
  font-weight: 400 !important;
}

.header-waybill {
  display: grid;
  grid-template-columns: 501px minmax(520px, 1fr) 400px;
  align-items: start;
  gap: 15px;
}

.information__operation {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.information__operation :deep(.row-label) {
  gap: 5px;
  font-size: 18px;
  line-height: 24px;
}

.information__executer-filter {
  display: inline-flex;
  max-width: 100%;
}

.information__executer-row :deep(.row-label__label) {
  align-self: center;
}

.information__executer-wrapper {
  display: flex;
  align-items: center;
  max-width: 100%;
  gap: 5px;
}

.information__executer {
  display: inline-block;
  max-width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.information__executer:disabled {
  cursor: wait;
}

.information__executer-button {
  flex-shrink: 0;
  padding: 0 4px;
}

.information__entity {
  min-width: 0;
}

.header-waybill_with-tasks .information__operation {
  grid-column: 1;
  grid-row: 1;
}

.header-waybill_with-tasks {
  /* Пропорции верхнего блока ПП из макета 47280:60415. */
  grid-template-columns: 778px 667px 400px;
  grid-template-rows: 1fr auto;
  min-height: 356px;
}

.header-waybill_with-tasks .information__entity :deep(table col:nth-child(1)) {
  width: 130px !important;
}

.header-waybill_with-tasks .information__entity :deep(table col:nth-child(2)) {
  width: auto !important;
}

.header-waybill_with-tasks .information__entity :deep(table col:nth-child(3)),
.header-waybill_with-tasks .information__entity :deep(table col:nth-child(4)) {
  width: 90px !important;
}

.header-waybill_with-tasks .information__entity {
  grid-column: 1;
  grid-row: 2;
  width: 590px;
}

.header-waybill_with-tasks .information__entity :deep(tbody td) {
  height: 48px !important;
}

.information__tasks {
  grid-column: 2;
  grid-row: 1 / 3;
  min-width: 0;
}

.header-waybill_with-tasks .information__slider {
  grid-column: 3;
  grid-row: 1 / 3;
}

h3 {
  font-size: 18px;
  margin: 0 0 15px;
  height: 21px;
}

.th-blue {
  height: 40px;
  color: var(--text-brand);
  background-color: var(--surface-overlay) !important;
}

.table-td {
  word-break: break-word;
}

.information__slider {
  width: 400px;
  flex-shrink: 0;
}

.information__tooltip {
  width: 100%;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
