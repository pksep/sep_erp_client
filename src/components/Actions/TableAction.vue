<template>
  <div class="table-action">
    <YTable
      class="table-action__table"
      is-show-vertical-scroll
      :data-testid="`TableAction-${state.id}`"
      :is-error="props.isErrorFetch"
      @error-handler="unmountRefreshTable"
      @unmount-scroll="unmountScroll"
    >
      <template #head>
        <YHeadTableRow
          class="table-action__head-row"
          :data-testid="`TableAction-${state.id}-head-row`"
        >
          <YTableTh
            class="table-action__th table-action__cell"
            data-tour-id="TableAction-Column-Stolbec1-1"
            :data-testid="`TableAction-${state.id}-th-1`"
          />

          <YTableTh
            class="table-action__th table-action__cell"
            data-tour-id="TableAction-Column-DataIVremya-2"
            :data-testid="`TableAction-${state.id}-th-2`"
          >
            Дата и время
          </YTableTh>

          <YTableTh
            class="table-action__th table-action__cell"
            data-tour-id="TableAction-Column-Sotrudnik-3"
            :data-testid="`TableAction-${state.id}-th-1`"
          >
            Сотрудник
          </YTableTh>

          <YTableTh
            class="table-action__th table-action__cell"
            data-tour-id="TableAction-Column-TipSuschnosti-4"
            :data-testid="`TableAction-${state.id}-th-1`"
          >
            Тип сущности
          </YTableTh>

          <YTableTh
            class="table-action__th table-action__cell"
            data-tour-id="TableAction-Column-IdentifikatorSuschnosti-5"
            :data-testid="`TableAction-${state.id}-th-1`"
          >
            Идентификатор сущности
          </YTableTh>

          <YTableTh
            class="table-action__th table-action__cell"
            data-tour-id="TableAction-Column-Deistvie-6"
            :data-testid="`TableAction-${state.id}-th-1`"
          >
            Действие
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template v-if="$slots.search" #search>
        <slot name="search" />
      </template>

      <template #body>
        <template v-if="props.isLoading">
          <YTableRow
            v-for="row in SKELETON_ROWS_COUNT"
            :key="row"
            class="table-action__row"
            :data-testid="`TableAction-${state.id}-SkeletonRow-${row}`"
          >
            <YTableTd
              v-for="column in ACTION_TABLE_COLUMNS_COUNT"
              :key="column"
              class="table-action__td table-action__cell"
              :data-testid="`TableAction-${state.id}-SkeletonRow-${row}-Cell-${column}`"
            >
              <YSkeleton class="table-action__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            v-for="(action, idx) in props.actions"
            :key="action.id"
            class="table-action__row"
            :data-table-page-row="action.id"
            :data-testid="`TableAction-${state.id}-row-${idx}`"
          >
            <!-- popover -->
            <YTableTd
              class="table-action__td table-action__cell"
              :data-testid="`TableAction-${state.id}-row-${idx}-cell-1`"
              @click="!action.boardAction && openPopover(action.id)"
              @click.stop
            >
              <YPopover
                v-if="!action.boardAction"
                class="table-action__popover"
                tooltip="Цепочка событий"
                tooltip-position="top-left"
                :data-testid="`TableAction-${state.id}-row-${idx}-cell-1-tooltip-popover`"
                :is-show="state.openPopover[action.id]"
                :options="getPopoverOptions(action)"
                @close="() => (state.openPopover[action.id] = false)"
              />
            </YTableTd>

            <!-- Дата и время -->
            <YTableTd
              class="table-action__td table-action__cell"
              :data-testid="`TableAction-${state.id}-row-${idx}-cell-2`"
            >
              {{ getLocalDateAndTime(action.createdAt) }}
            </YTableTd>

            <!-- Сотрудник -->
            <YTableTd
              v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
              class="table-action__td table-action__cell link"
              :data-testid="`TableAction-${state.id}-row-${idx}-cell-3`"
              @click="
                handleClickOnUser(
                  action.boardAction?.authorId ?? action?.user?.id
                )
              "
            >
              {{ action.boardAction?.author ?? action?.user?.login }}
            </YTableTd>

            <!-- Тип сущности -->
            <YTableTd
              class="table-action__td table-action__cell"
              :data-testid="`TableAction-${state.id}-row-${idx}-cell-4`"
            >
              <div class="table-action__wrapper">
                <YBadges
                  type="contrast-blue"
                  disabled
                  :text="$tt('entityNames', action?.type_object)"
                />
              </div>
            </YTableTd>

            <!-- Идентификатор сущности -->
            <YTableTd
              v-permission-disabled="
                getCatalogEntityViewPermission(
                  getActionCatalogEntityType(action)
                )
              "
              class="table-action__td table-action__cell"
              :class="{
                link: getIsLinkClass(action)
              }"
              :data-testid="`TableAction-${state.id}-row-${idx}-cell-5`"
              @click="handleClickOnName(action)"
            >
              <template v-if="action.nameEntity">
                {{ action.nameEntity }}
              </template>

              <template v-else-if="action.relatedEntityName"
                >Для "{{ action.relatedEntityName }}"
              </template>

              <template v-else-if="action.entityId">
                Id
                {{ action.entityId }}
              </template>
            </YTableTd>

            <!-- Действие -->
            <YTableTd
              class="table-action__td table-action__cell"
              :data-testid="`TableAction-${state.id}-row-${idx}-cell-5`"
            >
              <div v-if="action.boardAction">{{ action.boardAction.text }}</div>
              <div
                v-else
                v-html="parseActionsHtml(action?.parsedActionsText)"
              />
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow
          v-if="props.isPaginating && !props.isLoading"
          class="table-action__row"
          :data-testid="`TableAction-${state.id}-PaginationSkeletonRow`"
        >
          <YTableTd
            v-for="column in ACTION_TABLE_COLUMNS_COUNT"
            :key="column"
            class="table-action__td table-action__cell"
            :data-testid="`TableAction-${state.id}-PaginationSkeletonCell-${column}`"
          >
            <YSkeleton class="table-action__skeleton" />
          </YTableTd>
        </YTableRow>

        <Teleport to="body">
          <ModalOpenFile
            :open="state.isShowFileModal"
            :parametrs="state.parametrs"
            @unmount-close="unmountCloseModal"
          />

          <ModalChain
            :action-id="state.selectedActionId"
            :open="state.openActionChain"
            @unmount="closeChainModal"
          />

          <ModalCbed
            :id="state.entityId"
            :open="state.isShowCbedModal"
            @unmount-close="unmountCloseModal"
          />
          <ModalDetal
            :id="state.entityId"
            :open="state.isShowDetalModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalProduct
            :id="state.entityId"
            :open="state.isShowProductModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalTechProcess
            :open="state.isShowTechProcessModal"
            :tech-process-id="state.entityId"
            @unmount-close="unmountCloseModal"
          />

          <ModalShipments
            :id-shipments="state.entityId"
            :open="state.isShowShipmentModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalUpComing
            :open="state.isShowWaybillModal"
            :waybill-id="state.entityId"
            @unmount-close="unmountCloseModal"
          />

          <ModalShComlitUpdate
            :complit-id="state.entityId"
            :open="state.isShowShComplitModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalMark
            :is-hide-complet="true"
            :markId="state.entityId"
            :open="state.isShowMarkModal"
            :update="true"
            @close="unmountCloseModal"
          />

          <ModalUserInfo
            :id="state.userId"
            :open="state.isShowUserModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalInformationEquipment
            :id="state.entityId"
            :open="state.isShowEquipmentModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalMaterialInformation
            :id="state.entityId"
            :open="state.isShowMaterialModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalInformationInventary
            :id="state.entityId"
            :open="state.isShowInventaryModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalInstrumentInformation
            :id="state.entityId"
            :open="state.isShowInstrumentModal"
            @unmount-close="unmountCloseModal"
          />
        </Teleport>
      </template>
    </YTable>
  </div>
</template>

<script setup lang="ts">
import {
  ITableActionEmits,
  ITableActionProps
} from '@/components/Actions/interfaces/interfaces';
import { defineAsyncComponent, reactive, useId } from 'vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { formatActionDates } from '@/utils/date/format-action-dates';
import {
  ActionEntityTypes,
  ModelActions,
  RevisionEntityTypes
} from '@pksep/zod-shared';
import { showMessage } from '@/utils';
import { $tt } from '@/utils/translate';
import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalTechProcess = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalTechProcess.vue')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);
const ModalUpComing = defineAsyncComponent(
  () => import('@/components/Sclad/ComingToSclad/ModalUpComing.vue')
);
const ModalShComlitUpdate = defineAsyncComponent(
  () => import('@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue')
);
const ModalMark = defineAsyncComponent(
  () => import('@/components/Sclad/ModalMark.vue')
);
const ModalUserInfo = defineAsyncComponent(
  () => import('@/components/Users/ModalUserInfo.vue')
);
const ModalInformationEquipment = defineAsyncComponent(
  () => import('@/components/Equipment/ModalInformation.vue')
);
const ModalMaterialInformation = defineAsyncComponent(
  () => import('@/components/Materials/ModalMaterialInformation.vue')
);
const ModalInformationInventary = defineAsyncComponent(
  () => import('@/components/Inventary/ModalInformation.vue')
);
const ModalInstrumentInformation = defineAsyncComponent(
  () => import('@/components/Instrument/ModalInstrumentInformation.vue')
);
const ModalOpenFile = defineAsyncComponent(
  () => import('@/components/FileBase/ModalOpenFile.vue')
);
const ModalChain = defineAsyncComponent(
  () => import('@/components/Actions/ModalChain.vue')
);

defineOptions({
  name: 'TableAction'
});
const props = withDefaults(defineProps<ITableActionProps>(), {
  actions: () => [],
  isErrorFetch: false,
  isLoading: false,
  isPaginating: false
});
const emit = defineEmits<ITableActionEmits>();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const SKELETON_ROWS_COUNT = 25;
const ACTION_TABLE_COLUMNS_COUNT = 6;

const state = reactive<{
  id: string;
  parametrs: any;
  selectedActionId: number | null;
  modalDetalKey: number | null;
  entityId: null | number;
  modelWithModals: Set<string>;
  userId: number | null;
  isShowShComplitModal: boolean;
  isShowWaybillModal: boolean;
  openActionChain: boolean;
  isShowShipmentModal: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowFileModal: boolean;
  isShowMarkModal: boolean;
  isShowDetalModal: boolean;
  isShowTechProcessModal: boolean;
  isShowUserModal: boolean;
  isShowEquipmentModal: boolean;
  isShowMaterialModal: boolean;
  isShowInventaryModal: boolean;
  isShowInstrumentModal: boolean;
  openPopover: {
    [key: number]: boolean;
  };
}>({
  entityId: null,
  selectedActionId: null,
  openActionChain: false,
  id: useId(),
  modelWithModals: new Set(
    Array.from([
      ActionEntityTypes.detal,
      ActionEntityTypes.cbed,
      ActionEntityTypes.product,
      ActionEntityTypes.material,
      ActionEntityTypes.instrument,
      ActionEntityTypes.inventary,
      ActionEntityTypes.equipment,
      ActionEntityTypes.tech_process,
      ActionEntityTypes.shipment,
      ActionEntityTypes.waybill,
      ActionEntityTypes.shcomplit,
      ActionEntityTypes.mark,
      ActionEntityTypes.rack
    ])
  ),
  userId: null,
  parametrs: null,
  modalDetalKey: null,
  isShowShipmentModal: false,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowShComplitModal: false,
  isShowWaybillModal: false,
  isShowFileModal: false,
  isShowMarkModal: false,
  isShowTechProcessModal: false,
  isShowDetalModal: false,
  isShowUserModal: false,
  isShowEquipmentModal: false,
  isShowMaterialModal: false,
  isShowInstrumentModal: false,
  isShowInventaryModal: false,
  openPopover: {}
});

const unmountCloseModal = (): void => {
  state.modalDetalKey = null;
  state.isShowShipmentModal = false;
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.entityId = null;
  state.isShowShComplitModal = false;
  state.isShowWaybillModal = false;
  state.isShowFileModal = false;
  state.isShowMarkModal = false;
  state.isShowTechProcessModal = false;
  state.isShowEquipmentModal = false;
  state.isShowMaterialModal = false;
  state.isShowInstrumentModal = false;
  state.isShowInventaryModal = false;
  state.userId = null;
  state.isShowUserModal = false;
};

const closeChainModal = () => {
  state.selectedActionId = null;
  state.openActionChain = false;
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

/**
 * Запрашивает повторную загрузку истории действий у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами таблицы.
  emit('unmount-refresh');
};

const handleClickOnUser = (id: number | undefined): void => {
  if (!id) return;
  state.userId = id;
  state.isShowUserModal = true;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const getIsLinkClass = (item: ModelActions): boolean => {
  const isLinkType: string[] = [
    ActionEntityTypes.detal,
    ActionEntityTypes.cbed,
    ActionEntityTypes.product,
    ActionEntityTypes.tech_process,
    ActionEntityTypes.shipment,
    ActionEntityTypes.waybill,
    ActionEntityTypes.shcomplit,
    ActionEntityTypes.mark,
    ActionEntityTypes.equipment,
    ActionEntityTypes.material,
    ActionEntityTypes.inventary,
    ActionEntityTypes.document
  ];

  const isLink =
    isLinkType.includes(item.type_object) ||
    isLinkType.includes(item?.revision?.entity_type);

  return isLink;
};

/** Возвращает тип каталога, карточка которого открывается из действия. */
const getActionCatalogEntityType = (action: ModelActions): string => {
  // Для ревизии фактический тип сущности хранится во вложенном объекте.
  if (action.type_object === ActionEntityTypes.revision)
    return action.revision?.entity_type || action.type_object;

  return action.type_object;
};

const handleClickOnName = (action: ModelActions): void => {
  // Блокируем поддерживаемые карточки каталогов без права просмотра базы.
  if (!canViewCatalogEntity(getActionCatalogEntityType(action))) return;

  switch (action.type_object) {
    case ActionEntityTypes.cbed:
      state.entityId = action.cbed_id;
      state.isShowCbedModal = true;
      break;

    case ActionEntityTypes.detal:
      state.entityId = action.detal_id;
      state.isShowDetalModal = true;
      break;

    case ActionEntityTypes.product:
      state.isShowProductModal = true;
      state.entityId = action.product_id;
      break;

    case ActionEntityTypes.document:
      state.parametrs = { id: action.document_id };
      state.isShowFileModal = true;
      break;

    case ActionEntityTypes.tech_process:
      state.entityId = action.tech_process_id;
      state.isShowTechProcessModal = true;
      break;

    case ActionEntityTypes.shipment:
      state.isShowShipmentModal = true;
      state.entityId = action.shipment_id;
      break;

    case ActionEntityTypes.waybill:
      state.isShowWaybillModal = true;
      state.entityId = action.waybill_id;
      break;

    case ActionEntityTypes.shcomplit:
      if (action.shcomplit && action.shcomplit.ban) {
        showMessage('', 'Данная отгрузка перенесена в архив', 'w');
        break;
      }
      state.entityId = action.shcomplit_id;
      state.isShowShComplitModal = true;
      break;

    case ActionEntityTypes.mark:
      if (action.mark && action.mark.ban) {
        showMessage('', 'Данная отметка перенесена в архив', 'w');
        break;
      }
      state.isShowMarkModal = true;
      state.entityId = action.mark_id;
      break;

    case ActionEntityTypes.equipment:
      state.entityId = action.equipment_id;
      if (state.entityId) state.isShowEquipmentModal = true;
      break;

    case ActionEntityTypes.material:
      state.entityId = action.material_id;
      if (state.entityId) state.isShowMaterialModal = true;
      break;

    case ActionEntityTypes.instrument:
      state.entityId = action.instrument_id;
      if (state.entityId) state.isShowInstrumentModal = true;
      break;

    case ActionEntityTypes.inventary:
      state.entityId = action.inventary_id;
      if (state.entityId) state.isShowInventaryModal = true;
      break;

    case ActionEntityTypes.revision:
      state.entityId = action.revision.entity_id;
      if (!state.entityId) break;

      switch (action.revision.entity_type) {
        case RevisionEntityTypes.product:
          state.isShowProductModal = true;
          break;

        case RevisionEntityTypes.cbed:
          state.isShowCbedModal = true;
          break;

        case RevisionEntityTypes.detal:
          state.isShowDetalModal = true;
          break;

        case RevisionEntityTypes.material:
          state.isShowMaterialModal = true;
          break;

        case RevisionEntityTypes.instrument:
          state.isShowInstrumentModal = true;
          break;

        case RevisionEntityTypes.equipment:
          state.isShowEquipmentModal = true;
          break;

        case RevisionEntityTypes.inventary:
          state.isShowInventaryModal = true;
          break;

        default:
          break;
      }
      break;

    default:
      break;
  }
};

const getPopoverOptions = (action: ModelActions) => {
  const options = [];

  if (action?.id) {
    options.push({
      value: 'Цепочка событий',
      function: () => {
        state.selectedActionId = action?.id;
        state.openActionChain = true;
      }
    });
  }

  return options;
};

/** Форматирует даты истории и объединяет описания действий для таблицы. */
const parseActionsHtml = (actions?: string[] | null): string => {
  if (!actions || !actions.length) {
    return '';
  }

  // Переводим только даты с сохранённым UTC, сохраняя ссылки и переносы строк.
  return actions.map(formatActionDates).join(',<br>');
};
</script>

<style scoped>
.table-action {
  padding: 15px 6px 15px 15px;
  border-radius: 5px;
  background-color: var(--surface-overlay);
  align-self: flex-start;
}

.table-action__table {
  height: var(--table-action-height, 80vh);
}

.table-action__th {
  height: 66px;
}

.table-action__cell {
  word-wrap: break-word;
}

.table-action__cell:first-child {
  width: 28px;
  min-width: 28px;
}

.table-action__cell:nth-child(2) {
  min-width: 160px;
  width: 14.5%;
}

.table-action__cell:nth-child(3) {
  min-width: 130px;
  width: 18.8%;
}

.table-action__cell:nth-child(4) {
  min-width: 150px;
  width: 24.6%;
}

.table-action__cell:nth-child(5) {
  min-width: 220px;
  width: calc(42.1% - 28px);
}

.table-action__row {
  min-height: 40px;
}

.table-action__skeleton {
  min-height: 1lh;
}
.table-action__td {
  height: 40px;
}

.table-action__td:first-child {
  --td-vertical-padding: 0px;
  --td-horizontal-padding: 0px;
}
.table-action__tools-wrapper,
.table-action__wrapper {
  display: flex;
  justify-content: center;
}

.table-action__tools-wrapper {
  position: relative;
  align-items: center;
  height: 100%;
}

.table-action__td .table-action__tooltip {
  --tooltip-hint-gap: 20px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-action__popover {
  margin: 0 6px;
}

:deep(.tooltip-yui-kit__hint_top-left) {
  transform: translate(-7.5%);
}

:deep(.table-action__tooltip:has(.active-yui-kit) .tooltip-yui-kit__hint) {
  visibility: hidden;
}

.table-action .table-td :deep(mark) {
  color: var(--text-primary);
}
</style>
