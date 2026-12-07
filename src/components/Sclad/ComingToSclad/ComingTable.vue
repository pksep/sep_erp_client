<template>
  <YTable class="coming-table" :data-testid @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRow
        class="coming-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="coming-table__th coming-table__th_checkbox"
          data-tour-id="ComingTable-Column-Stolbec1-1"
          :data-testid="`${dataTestid}-HeadRow-Checkbox`"
        >
          <div
            class="coming-table__wrapper"
            :data-testid="`${dataTestid}-HeadRow-Checkbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isAllSelected"
              class="coming-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-Checkbox-Wrapper-Checkbox`"
              :disabled="props.isLoading || !isTotalAvailable"
              @change="handleChangeAllSelected"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_popover"
          data-tour-id="ComingTable-Column-Stolbec2-2"
          :data-testid="`${dataTestid}-HeadRow-ThPopover`"
        />

        <YTableTh
          class="coming-table__th coming-table__th_designation"
          data-tour-id="ComingTable-Column-Oboznachenie-3"
          :data-testid="`${dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_image"
          data-tour-id="ComingTable-Column-Izobrazhenie-4"
          :data-testid="`${dataTestid}-HeadRow-ThImage`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_name"
          data-tour-id="ComingTable-Column-Naimenovanie-5"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          v-if="isCbed"
          class="coming-table__th coming-table__th_type"
          data-tour-id="ComingTable-Column-Tip-6"
          :data-testid="`${dataTestid}-HeadRow-ThType`"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_counts"
          data-tour-id="ComingTable-Column-Zakazano-7"
          :data-testid="`${dataTestid}-HeadRow-ThCounts`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_count-parish"
          data-tour-id="ComingTable-Column-KolVoNaPrihod-8"
          :data-testid="`${dataTestid}-HeadRow-ThCountParish`"
        >
          Кол-во на приход
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_max"
          data-tour-id="ComingTable-Column-MaksDostupnoePoOtmetkam-9"
          :data-testid="`${dataTestid}-HeadRow-ThMax`"
        >
          Макс. доступное по отметкам
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_procent"
          data-tour-id="ComingTable-Column-ProcentGotovnosti-10"
          :data-testid="`${dataTestid}-HeadRow-ThProcent`"
        >
          Процент готовности
        </YTableTh>

        <TableThSort
          class="coming-table__th coming-table__th_required-date"
          data-tour-id="ComingTable-Column-RequiredDate-11"
          :data-testid="`${dataTestid}-HeadRow-ThRequiredDate`"
          :disabled="props.isLoading || props.isPaginating"
          :model-value="props.requiredDateSortDesc"
          @unmount-change="unmountRequiredDateSort"
        >
          Дата требуемой готовности
        </TableThSort>

        <YTableTh
          class="coming-table__th coming-table__th_production-delay"
          data-tour-id="ComingTable-Column-ProductionDelay-12"
          hint="Просрочка изготовления, чч:мм"
          :data-testid="`${dataTestid}-HeadRow-ThProductionDelay`"
        >
          Просрочка изготовления
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="coming-table__search"
        data-tour-id="ComingTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="coming in props.isLoading ? [] : state.comings"
        :key="coming.id"
        class="coming-table__row"
        :class="{ 'coming-table__row_disabled': !coming.maxCreateKol }"
        :data-testid="`${dataTestid}-Row${coming.id}`"
        @mousedown="handleChangeSelected(coming, !coming.isSelected)"
      >
        <YTableTd
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdCheckbox`"
        >
          <div
            class="coming-table__wrapper"
            :data-testid="`${dataTestid}-Row${coming.id}-TdCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="coming.isSelected"
              class="coming-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-Row${coming.id}-TdCheckbox-Wrapper-Checkbox`"
              :disabled="!coming.maxCreateKol"
              @change="isSelected => handleChangeSelected(coming, isSelected)"
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <YTableTd
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdPopover`"
          @click.stop="togglePopover(coming.id, $event)"
          @mousedown.stop
        >
          <div
            class="coming-table__wrapper"
            :data-testid="`${dataTestid}-Row${coming.id}-TdPopover-Wrapper`"
          >
            <ActionPopover
              class="coming-table__popver"
              tooltip="Список заказов, операции"
              :data-testid="`${dataTestid}-Row${coming.id}-TdPopover-Wrapper-Popover`"
              :is-show="statePopover.popoverOpen[coming.id]"
              :options="coming.popover"
              @close="closePopover(coming.id)"
            />
          </div>
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdDesignation`"
        >
          {{ coming.designation }}
        </YTableTd>

        <!-- Изображение -->
        <YTableTd
          class="coming-table__td coming-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdImage`"
        >
          <TableImage
            class="coming-table__image"
            :ava-alt="coming.name"
            :ava-path="coming?.avaPath"
            :data-testid="`${dataTestid}-Row${coming.id}-TdImage-Image`"
          />
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          v-permission-disabled="getCatalogEntityViewPermission(coming.type)"
          class="coming-table__td coming-table__td_link"
          :data-testid="`${dataTestid}-Row${coming.id}-TdName`"
          @click="handleClickName(coming)"
          @mousedown.stop
        >
          <TableNameCell
            :attention="returnComintEntity(coming)?.attention"
            :dataTestid="`${dataTestid}-Row${coming.id}-TdName-Label-TableNameCell`"
            :description="returnComintEntity(coming)?.description"
            :discontinued="returnComintEntity(coming)?.discontinued"
          >
            {{ coming.name }}
          </TableNameCell>
        </YTableTd>

        <!-- Тип -->
        <YTableTd
          v-if="isCbed"
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdType`"
        >
          <YBadges
            type="contrast-blue"
            disabled
            :data-testid="`${dataTestid}-Row${coming.id}-TdType-Badges`"
            :text="$t(`entityType.${coming.type}`)"
          />
        </YTableTd>

        <!-- Заказано(все заказаны - сделанные) -->
        <YTableTd
          class="coming-table__td coming-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdShipment`"
        >
          {{ coming.kolvo_shipments - coming.kolvo_create }}
        </YTableTd>

        <!-- Кол-во на приход -->
        <YTableTd
          v-if="isMetalloworking"
          class="coming-table__td coming-table__td_input"
          :data-testid="`${dataTestid}-Row${coming.id}-TdInput`"
        >
          <YInputNumber
            v-model="coming.countParish"
            class="coming-table__input secondary"
            size="small"
            is-integer
            :data-testid="`${dataTestid}-Row${coming.id}-TdInput-Input`"
            :disabled="isCbed"
            :max="coming.maxCreateKol"
            :min="coming.maxCreateKol ? 1 : 0"
            @mousedown.stop
          />
        </YTableTd>

        <YTableTd
          v-if="isCbed"
          class="coming-table__td coming-table__td_center coming-table__td_link"
          :data-testid="`${dataTestid}-Row${coming.id}-TdParish`"
          @click="handleClickOnParish(coming)"
          @mousedown.stop
        >
          {{ coming.countParish }}
        </YTableTd>

        <!-- Макс. доступное по отметкам -->
        <YTableTd
          class="coming-table__td coming-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdMax`"
        >
          {{ coming.maxCreateKol }}
        </YTableTd>

        <!-- Процент готовности -->
        <YTableTd
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdPercent`"
        >
          <TableProgressCell :percent="+precentWorksAsOperation(coming)" />
        </YTableTd>

        <!-- Требуемая дата последней производственной операции со временем. -->
        <YTableTd
          class="coming-table__td coming-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdRequiredDate`"
        >
          {{ getLocalDateAndTime(coming.calculatedCreateTime, true) }}
        </YTableTd>

        <!-- Сервер рассчитывает просрочку в минутах; показываем часы. -->
        <YTableTd
          v-number-colored.isPositive
          class="coming-table__td coming-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdProductionDelay`"
        >
          {{
            typeof coming.productionDelay === 'number'
              ? getTimeHoursFromMinutes(coming.productionDelay)
              : '-'
          }}
        </YTableTd>
      </YTableRow>

      <template v-if="props.isLoading || props.isPaginating">
        <YTableRow
          v-for="row in props.isLoading ? 5 : 1"
          :key="`skeleton-${row}`"
          class="coming-table__row"
          :data-testid="
            props.isLoading
              ? `${dataTestid}-SkeletonRow${row}`
              : `${dataTestid}-PaginationRow`
          "
        >
          <YTableTd
            v-for="column in isCbed ? 12 : 11"
            :key="column"
            class="coming-table__td"
          >
            <YSkeleton
              class="coming-table__skeleton"
              :class="{ 'coming-table__skeleton_image': column === 4 }"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalShipmentsToIzed
          v-if="state.keyOrders"
          :id="state.selectedId"
          :key="state.keyOrders"
          :data-testid="`${dataTestid}-ModalShipmentsToIzed`"
          :type="state.selectedType"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalOperationPath`"
          :open="state.isShowAssembleOperation"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkingOperation"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalDetal`"
          :open="state.isShowDetal"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProduct"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbed"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import {
  IComingTableProps,
  IComingTableEmit,
  IComingWithPopover,
  IComing
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableProgressCell from '@/UI/Table/TableProgressCell.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import TableImage from '@/UI/TableImage.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import {
  ModelCbed,
  ModelDetal,
  ModelProduct,
  EntityTypes,
  precentWorksAsOperation,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

defineOptions({
  name: 'ComingTable'
});

const { togglePopover, state: statePopover, closePopover } = usePopover();

const isTotalAvailable = computed(() =>
  state.comings.some(coming => Boolean(coming.maxCreateKol))
);

const props = withDefaults(defineProps<IComingTableProps>(), {
  dataTestid: 'comingTable',
  isLoading: false,
  isPaginating: false,
  requiredDateSortDesc: undefined
});
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const emit = defineEmits<IComingTableEmit>();

const isCbed = computed(() => props.type === WaybilTypeComingEnums.cbed);
const isMetalloworking = computed(
  () => props.type === WaybilTypeComingEnums.metal
);

const state = reactive<{
  comings: IComingWithPopover[];
  isAllSelected: boolean;
  isShowOrders: boolean;
  isShowDetal: boolean;
  isShowProduct: boolean;
  isShowCbed: boolean;
  isShowAssembleOperation: boolean;
  isShowMetalloworkingOperation: boolean;
  selectedId: number | null;
  selectedEntityId: number | null;
  selectedType: EntityTypes;
  selectedIds: number[];
  keyOrders: number;
  keyMetalloworkingOperation: number | null;
}>({
  comings: [],
  isAllSelected: false,
  isShowOrders: false,
  isShowDetal: false,
  isShowCbed: false,
  isShowProduct: false,
  isShowAssembleOperation: false,
  isShowMetalloworkingOperation: false,
  selectedId: null,
  selectedEntityId: null,
  keyOrders: null,
  keyMetalloworkingOperation: null,
  selectedType: EntityTypes.detal,
  selectedIds: []
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

/** Передаёт выбранное направление для сортировки всей серверной выборки. */
const unmountRequiredDateSort = (sortDesc: boolean | undefined): void => {
  emit('unmount-sort', sortDesc);
};

/** Не запускает пагинацию по старому числу строк во время поиска. */
const unmountScroll = (event: Event): void => {
  if (props.isLoading) return;

  emit('unmount-scroll', event);
};

const unmountCloseModal = (): void => {
  state.isShowDetal = false;
  state.selectedEntityId = null;
  state.isShowCbed = false;
  state.isShowProduct = false;
  state.isShowAssembleOperation = false;
  state.isShowMetalloworkingOperation = false;
  state.keyMetalloworkingOperation = null;
};

watch(
  [() => props.comings, () => props.hideIds],
  () => {
    init();
  },
  {
    deep: true
  }
);

const handleClickOrders = (coming: IComing): void => {
  state.selectedId = coming.entityId;
  state.selectedType = coming.type;
  state.isShowOrders = true;
  state.keyOrders = random(1, 999);
};

const handleClickOperations = (coming: IComing): void => {
  state.selectedId = coming.id;

  if (coming.type === EntityTypes.detal) {
    state.isShowMetalloworkingOperation = true;
    state.keyMetalloworkingOperation = random(1, 999);
  } else {
    state.isShowAssembleOperation = true;
  }
};

const handleClickName = (coming: IComingWithPopover): void => {
  if (!canViewCatalogEntity(coming.type)) return;

  state.selectedEntityId = coming.entityId;
  switch (coming.type) {
    case EntityTypes.detal:
      state.isShowDetal = true;
      break;

    case EntityTypes.cbed:
      state.isShowCbed = true;
      break;

    case EntityTypes.product:
      state.isShowProduct = true;
      break;

    default:
      break;
  }
};

/**
 * Обрабатывает клик на количество при сборках
 * @param id
 */
const handleClickOnParish = (coming: IComing): void => {
  if (coming.maxCreateKol > 0) {
    emit('unmount-select-kits', coming.id);
  } else {
    showMessage('', 'У сборки нет кол-ва на приход', 'i');
  }
};

const returnComintEntity = (entity): ModelProduct | ModelCbed | ModelDetal => {
  return entity?.detal || entity?.cbed || entity?.product || null;
};

const handleChangeAllSelected = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;

  state.comings = state.comings.map(coming => ({
    ...coming,
    isSelected: coming.maxCreateKol ? isSelected : false
  }));

  if (isSelected) {
    const permittedComings = state.comings.filter(coming => coming.isSelected);
    emit('unmount-select', permittedComings);
  } else {
    emit('unmount-select', []);
  }
};

const handleChangeSelected = (
  coming: IComingWithPopover,
  isSelected: boolean
): void => {
  if (coming.maxCreateKol) {
    coming.isSelected = isSelected;
    setAllSelected();

    const selectedComings = state.comings.filter(coming => coming.isSelected);
    emit('unmount-select', selectedComings);
  }
};

const setAllSelected = (): void => {
  const isEveryUnavailable = state.comings.every(
    coming => !coming.maxCreateKol
  );
  if (state.comings.length === 0 || isEveryUnavailable) {
    state.isAllSelected = false;
    return;
  }

  state.isAllSelected = state.comings.every(
    coming => coming.isSelected || !coming.maxCreateKol
  );
};

const getComings = (): IComingWithPopover[] => {
  const showingComings = props.comings.filter(
    coming => !props.hideIds.includes(coming.id)
  );

  const result: IComingWithPopover[] = showingComings.map(coming => ({
    ...coming,
    popover: [
      {
        value: 'Список заказов',
        permission: ORDERS_LIST_VIEW_POLICY,
        function: () => {
          handleClickOrders(coming);
        }
      },
      {
        value: 'Операции',
        function: () => {
          handleClickOperations(coming);
        }
      }
    ]
  }));

  return result;
};

const init = (): void => {
  // Получаем уже отмеченные элементы
  const selectedIds = state.comings
    .filter(coming => coming.isSelected)
    .map(coming => coming.id);

  // получаем новые элементы
  state.comings = getComings();

  // если среди новых есть старые отмеченные элементы, то выставляем им значения выбора
  state.comings = state.comings.map(coming => {
    const isSelected = selectedIds.includes(coming.id);
    return {
      ...coming,
      isSelected
    };
  });

  setAllSelected();
  const permittedComings = state.comings.filter(coming => coming.isSelected);
  emit('unmount-select', permittedComings);
};

onMounted(() => {
  init();
});
</script>

<style scoped>
:deep(.scroll-wrapper__slot) {
  background-color: var(--surface-overlay);
}

.coming-table {
  color: var(--text-primary);
}

th.coming-table__th {
  height: 66px;
}
.coming-table__th_checkbox {
  width: 26px;
}

.coming-table__th_popover {
  width: 26px;
}

.coming-table__th_designation {
  width: 140px;
}

.coming-table__th_counts {
  width: 80px;
}
.coming-table__th_required-date {
  width: 105px;
}

.coming-table__th_production-delay {
  width: 90px;
}

.coming-table__th_image {
  width: 95px;
}

.coming-table__th_name {
  width: 180px;
}

.coming-table__th_type {
  width: 50px;
}

.coming-table:has(.coming-table__th_type) .coming-table__th_name {
  width: 190px;
}

.coming-table__th_count-parish {
  width: 85px;
}

.coming-table__th_max {
  width: 82px;
}
.coming-table__th_procent {
  width: 80px;
}

.coming-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-table__wrapper_percent {
  gap: 10px;
}

.coming-table__percent {
  min-width: 4.7ch;
}

.coming-table__search {
  max-width: 580px;
}

.coming-table .coming-table__row_disabled {
  cursor: inherit;
}

.coming-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.coming-table__skeleton {
  min-height: 1lh;
}

.coming-table__skeleton_image {
  width: 85px;
  height: 76px;
  margin: 0 auto;
}

.coming-table__td_center {
  text-align: center;
}

.coming-table__td_link {
  color: var(--text-link);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
  cursor: pointer;
}

.coming-table__input {
  width: 100%;
}

.coming-table__image {
  --width: 85px;
  --height: 76px;
  border-radius: 5px;
}

.coming-table__label {
  display: flex;
  gap: 10px;
  justify-content: space-between;
}

.coming-table__icons {
  display: flex;
  align-items: center;
}

.coming-table__alert {
  color: var(--warning-color);
}
</style>
