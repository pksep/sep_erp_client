<template>
  <BasePage
    id="movement-object"
    class="movement-object"
    data-testid="MovementObject"
    data-tour-id="MovementObject-Main"
    @unmount-support="startThisTour"
  >
    <template #title> {{ $tt('views.movement.title') }} </template>
    <template #default>
      <div class="movement-object__content">
        <div class="movement-object__filters">
          <ParentFilter
            data-testid="MovementObject-ParentFilter"
            multiple
            :initial-ids="initialParentIds"
            @unmount-select="unmountParentFilter"
            data-tour-id="MovementObject-Filter-Filtr1-1"
          />
          <YCalendar
            class="movement-object__calendar"
            data-testid="MovementObject-MovementObject-DatePicterRange"
            is-range
            :range
            @change="handleChange"
          />
        </div>
        <div class="movement-object__table-section">
          <section class="movement-object__section">
            <YTable
              class="movement-object__table"
              data-testid="MovementObject-MovementObject-Table"
              @unmount-scroll="callPagination"
            >
              <template #head>
                <YHeadTableRow
                  class="movement-object__table-row"
                  data-testid="MovementObject-MovementObject-TableHeaderRow"
                >
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th-number"
                    data-testid="MovementObject-MovementObject-TableHeaderNumber"
                    data-tour-id="MovementObject-Column-Element-1"
                  >
                    №
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_date"
                    :data-testid="`DeficitCbed-TableHeader-Date`"
                    data-tour-id="MovementObject-Column-DataIVremyaSozdaniya-2"
                  >
                    Дата и время создания
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_name"
                    :data-testid="`DeficitCbed-TableHeader-Name`"
                    data-tour-id="MovementObject-Column-Naimenovanie-3"
                  >
                    Наименование
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_responseble"
                    :data-testid="`DeficitCbed-TableHeader-Responseble`"
                    data-tour-id="MovementObject-Column-Otvetstvennyi-4"
                  >
                    Ответственный
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_type"
                    :data-testid="`DeficitCbed-TableHeader-Type`"
                    data-tour-id="MovementObject-Column-Tip-5"
                  >
                    Тип
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_start-remaining"
                    :data-testid="`DeficitCbed-TableHeader-StartRemaining`"
                    data-tour-id="MovementObject-Column-NachalnyiOstatok-6"
                  >
                    Начальный остаток
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_income"
                    :data-testid="`DeficitCbed-TableHeader-Income`"
                    data-tour-id="MovementObject-Column-PrihodRashod-7"
                  >
                    Приход / Расход
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_end-remaining"
                    :data-testid="`DeficitCbed-TableHeader-EndRemaining`"
                    data-tour-id="MovementObject-Column-KonechnyiOstatok-8"
                  >
                    Конечный остаток
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_base"
                    :data-testid="`DeficitCbed-TableHeader-Base`"
                    data-tour-id="MovementObject-Column-Osnovanie-9"
                  >
                    Основание
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #body>
                <template v-if="state.loader">
                  <YTableRow
                    v-for="l in 25"
                    :key="l"
                    class="movement-object-table__row"
                  >
                    <YTableTd
                      v-for="i in 9"
                      :key="i"
                      class="movement-object-table__td"
                    >
                      <YSkeleton class="movement-object-table__skeleton" />
                    </YTableTd>
                  </YTableRow>
                </template>
                <template v-else>
                  <YTableRow
                    v-for="(hist, inx) of state.movementObjectsHistory"
                    :key="hist.id"
                    :data-testid="`MovementObject-MovementObject-TableRow-${hist.id}`"
                  >
                    <YTableTd
                      class="center"
                      :data-testid="`MovementObject-MovementObject-TableCell-Number${hist.id}`"
                    >
                      {{ inx + 1 }}
                    </YTableTd>
                    <!-- Дата и время создания -->
                    <YTableTd
                      :data-testid="`MovementObject-MovementObject-TableCell-CreationDate${hist.id}`"
                    >
                      {{ getLocalDateAndTime(hist.createdAt) }}
                    </YTableTd>
                    <!-- Наименование -->
                    <YTableTd
                      class="link"
                      :data-testid="`MovementObject-MovementObject-TableCell-Name${hist.id}`"
                      @click="handleClickOnName(hist)"
                    >
                      {{
                        hist?.product?.name ||
                        hist?.cbed?.name ||
                        hist?.detal?.name ||
                        hist?.material?.name
                      }}
                    </YTableTd>
                    <!-- Ответственный -->
                    <YTableTd
                      class="link"
                      :data-testid="`MovementObject-MovementObject-TableCell-Responseble${hist.id}`"
                      @click="handleClickOnUser(hist?.user?.id)"
                    >
                      {{ hist?.user?.login || '' }}
                    </YTableTd>
                    <!-- Тип -->
                    <YTableTd
                      :data-testid="`MovementObject-MovementObject-TableCell-Name${hist.id}`"
                    >
                      <div class="movement-object__wrapper">
                        <YBadges
                          class="movement-object__badges"
                          type="contrast-blue"
                          disabled
                          :text="assigneType[hist.type]"
                        />
                      </div>
                    </YTableTd>
                    <!-- Начальный остаток -->
                    <YTableTd
                      class="center"
                      :data-testid="`MovementObject-MovementObject-TableCell-Name${hist.id}`"
                    >
                      {{ hist.remindsBefore }}
                    </YTableTd>
                    <!-- Приход / Расход -->
                    <YTableTd
                      class="center"
                      :data-testid="`MovementObject-MovementObject-TableCell-Incoming${hist.id}`"
                      @click="openComing(hist.waybill_id)"
                    >
                      <template v-if="hist.coming && hist.coming > 0">
                        <span
                          :class="[
                            `movement-object__table__td-coming`,
                            { 'text-underline': hist.waybill_id }
                          ]"
                        >
                          {{ hist.coming }}
                          <YIcon height="16" name="arrow-up" width="16" />
                        </span>
                      </template>
                      <span
                        v-else-if="hist.consumption && hist.consumption > 0"
                        class="movement-object__table__td-consumption"
                      >
                        {{ hist.consumption }}
                        <YIcon height="16" name="arrow-down" width="16" />
                      </span>
                      <template v-else> 0 </template>
                    </YTableTd>
                    <!-- Конечный остаток -->
                    <YTableTd
                      class="movement-object__table__td-outgoing center"
                      :data-testid="`MovementObject-MovementObject-TableCell-Balance${hist.id}`"
                    >
                      {{ hist.remainder || 0 }}
                    </YTableTd>
                    <!-- Основание -->
                    <template v-if="hist.sh_complit_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="handleClickShComplit(hist.sh_complit_id)"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else-if="hist.waybill_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="openComing(hist.waybill_id)"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else-if="hist.revision_id && hist.cbed_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="handleClickRevision(hist.cbed_id, hist.type)"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else-if="hist.revision_id && hist.detal_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="handleClickRevision(hist.detal_id, hist.type)"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else-if="hist.revision_id && hist.product_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="handleClickRevision(hist.product_id, hist.type)"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else-if="hist.revision_id && hist.material_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="
                          handleClickRevision(hist.material_id, hist.type)
                        "
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else>
                      <YTableTd
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                  </YTableRow>
                </template>
                <YTableRow
                  v-if="state.isPaginating"
                  class="movement-object-table__row"
                >
                  <YTableTd
                    v-for="i in 9"
                    :key="i"
                    class="movement-object-table__td"
                  >
                    <YSkeleton class="movement-object-table__skeleton" />
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </section>
          <div class="movement-object__buttons">
            <YButton
              class="editor-buttons__button"
              size="small"
              type="primary"
              :data-testid="`MovementObject-ButtonsRight-Print`"
              @click="printPage"
              data-tour-id="MovementObject-Button-Pechat-1"
            >
              <template v-slot:left-icon>
                <YIcon height="16" name="printer" width="16" />
              </template>
              Печать
            </YButton>
          </div>
        </div>
      </div>
      <ModalUpComing
        :data-testid="`MovementObject-MovementObject-ModalUpComing-UpComingModal${state.waybillId}`"
        :open="state.isShowWaybillModal"
        :waybill-id="state.waybillId"
        @unmount-close="unmountCloseModal"
      />
      <ModalShComlitUpdate
        :complit-id="state.shComplitId"
        :open="state.isShowShComplitModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalDetal
        :id="state.selectedId"
        :open="state.isShowDetalModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalCbed
        :id="state.selectedId"
        :open="state.isShowCbedModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalMaterialInformation
        :id="state.selectedId"
        :open="state.isShowMaterialModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalProduct
        :id="state.selectedId"
        :open="state.isShowProductModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalUserInfo
        :id="state.selectedId"
        :open="state.isShowUserModal"
        @unmount-close="unmountCloseModal"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { movementObjectTour } from './movement-object.tour';
import { showMessage } from '@/utils';
import {
  reactive,
  computed,
  onUnmounted,
  onMounted,
  watch,
  defineAsyncComponent
} from 'vue';
import { useMovementObjectStore } from '@/stores/movement-object';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { $tt } from '@/utils/translate';
import ParentFilter from '@/UI/ParentFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import { handleScroll } from '@/utils/pagination';
import { printFromHtml } from '@/utils/print/print-from-html';
import { useRouter } from 'vue-router';
import {
  EntityTypes,
  IzdType,
  ModelCbed,
  ModelDetal,
  ModelMaterial,
  ModelProduct,
  openInNewTab
} from '@pksep/zod-shared';
import { useShipmentStore } from '@/stores/shipments';
import { nextTick } from 'process';
import { ProductTypeEnum } from '@/utils/enums';
import useCalendar from '@/extensions/use-calendar';
import { getTimeForRequest } from '@/utils/date/default-date';
import useFilters from '@/extensions/filters/use-filter';
import parseInitialParentIds from '@/utils/filters/parse-initial-parent-ids';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
const ModalUserInfo = defineAsyncComponent(
  () => import('@/components/Users/ModalUserInfo.vue')
);
const ModalUpComing = defineAsyncComponent(
  () => import('@/components/Sclad/ComingToSclad/ModalUpComing.vue')
);
const ModalShComlitUpdate = defineAsyncComponent(
  () => import('@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const router = useRouter();
const movementObjectStore = useMovementObjectStore();
const shipmentsStore = useShipmentStore();
const { setQueries } = useFilters();
const props = defineProps<{
  parentIds?: string;
  rangeStart?: string;
  rangeEnd?: string;
}>();
const initialParentIds = parseInitialParentIds(props.parentIds || '');
const { range, handleChange } = useCalendar({
  defaultRange: {
    start: props.rangeStart ? new Date(props.rangeStart) : null,
    end: props.rangeEnd ? new Date(props.rangeEnd) : null
  }
});
const assigneType = {
  [IzdType.product]: ProductTypeEnum.product,
  [IzdType.cbed]: ProductTypeEnum.cbed,
  [IzdType.detal]: ProductTypeEnum.detal,
  [IzdType.material]: ProductTypeEnum.material
};
const state = reactive({
  loader: false,
  page: 0,
  data: null,
  isPrint: false,
  isShowShComplitModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowCbedModal: false,
  isShowMaterialModal: false,
  isShowUserModal: false,
  selectedId: null,
  shComplitId: null,
  isPaginating: false,
  date: { start: null, end: null },
  waybillId: null,
  isShowWaybillModal: false,
  movementObjectsHistoryCount: computed(
    () => movementObjectStore.movementObjectsHistoryCount
  ),
  movementObjectsHistory: computed(
    () => movementObjectStore.movementObjectsHistory
  ),
  byParents: {
    productIds: initialParentIds
      .filter(item => item.type === EntityTypes.product)
      .map(item => item.id),
    cbedIds: initialParentIds
      .filter(item => item.type === EntityTypes.cbed)
      .map(item => item.id),
    detalIds: initialParentIds
      .filter(item => item.type === EntityTypes.detal)
      .map(item => item.id)
  },
  isCanFetch: true
});
/** * Сериализует текущие фильтры страницы в query, * чтобы их можно было восстановить по ссылке после reload. */ const syncQueries =
  (): void => {
    const parentIds: IParentItems[] = [
      ...state.byParents.cbedIds.map(id => ({
        id,
        type: EntityTypes.cbed as EntityTypes
      })),
      ...state.byParents.productIds.map(id => ({
        id,
        type: EntityTypes.product as EntityTypes
      })),
      ...state.byParents.detalIds.map(id => ({
        id,
        type: EntityTypes.detal as EntityTypes
      }))
    ];
    setQueries({
      parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,
      rangeStart: range.value.start?.toString() || undefined,
      rangeEnd: range.value.end?.toString() || undefined
    });
  };
const unmountCloseModal = (): void => {
  state.isShowShComplitModal = false;
  state.isShowWaybillModal = false;
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowUserModal = false;
  state.isShowMaterialModal = false;
  state.selectedId = null;
};
const unmountParentFilter = async (data: IParentItems[]): Promise<void> => {
  state.byParents = { productIds: [], cbedIds: [], detalIds: [] };
  data.forEach(item => {
    if (item.type === EntityTypes.product) {
      state.byParents.productIds.push(item.id);
    }
    if (item.type === EntityTypes.cbed) {
      state.byParents.cbedIds.push(item.id);
    }
    if (item.type === EntityTypes.detal) {
      state.byParents.detalIds.push(item.id);
    }
  });
  clearHistory();
  state.loader = true;
  syncQueries();
  await fetchHistory();
};
const handleClickOnUser = (id?: number): void => {
  if (!id) return;
  state.selectedId = id;
  state.isShowUserModal = true;
};
/** * Обрабатывает клик по наименованию * * Открывает модальное окно элемента * @param item */ const handleClickOnName =
  (item: {
    product?: ModelProduct;
    cbed?: ModelCbed;
    detal?: ModelDetal;
    material?: ModelMaterial;
    type: IzdType;
  }) => {
    state.selectedId =
      item.product?.id || item.cbed?.id || item.detal?.id || item.material?.id;
    switch (item.type) {
      case IzdType.cbed:
        state.isShowCbedModal = true;
        break;
      case IzdType.product:
        state.isShowProductModal = true;
        break;
      case IzdType.detal:
        state.isShowDetalModal = true;
        break;
      case IzdType.material:
        state.isShowMaterialModal = true;
        break;
    }
  };
const handleClickShComplit = async (id: number): Promise<void> => {
  const res = await shipmentsStore.fetchShComplitByIdHead(id);
  if (!res) {
    showMessage('', 'Невозможно открыть отгрузку, либо она уже отменена', 'w');
    return;
  }
  state.shComplitId = id;
  state.isShowShComplitModal = true;
};
const handleClickRevision = (id: number, type: string): void => {
  const route = router.resolve({
    name: 'revision',
    params: { entityId: id, entityType: type }
  });
  openInNewTab(route.fullPath);
};
watch([() => range.value.start, () => range.value.end], () => {
  clearHistory();
  state.loader = true;
  syncQueries();
  fetchHistory();
});
const clearHistory = (): void => {
  state.page = 0;
  movementObjectStore.clearMovementObjectHistory();
};
const fetchHistory = async (): Promise<void> => {
  if (!state.isCanFetch) return;
  state.isCanFetch = false;
  const date = getTimeForRequest(range.value);
  try {
    await movementObjectStore.fetchOneObjectHistory({
      byParents: state.byParents,
      date,
      isCheckChildrens: false,
      page: state.page
    });
  } finally {
    state.loader = false;
    nextTick(() => {
      state.isCanFetch = true;
    });
  }
};
const paginationFetch = async (): Promise<any> => {
  try {
    state.page++;
    state.isPaginating = true;
    const res = await fetchHistory();
    return res;
  } catch {
    state.page--;
  } finally {
    state.isPaginating = false;
  }
};
const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.movementObjectsHistoryCount,
    itemsLength: state.movementObjectsHistory.length,
    state: state,
    scrollElement: '.movement-object__table'
  });
};
const printPage = (): void => {
  state.isPrint = true;
  printFromHtml('#movement-object');
};
const openComing = (waybillId: number): void => {
  if (!waybillId) return showMessage('', 'Приход не найден', 'w');
  state.waybillId = waybillId;
  state.isShowWaybillModal = true;
};
onMounted(async () => {
  clearHistory();
  state.loader = true;
  await fetchHistory();
});
onUnmounted(() => {
  clearHistory();
});
const { startThisTour } = useTour('movement-object-tour', movementObjectTour);
</script>
<style scoped>
.movement-object__content {
  width: 100%;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: 382px auto;
  grid-template-rows: 44px auto;
  grid-template-areas: 'filter filter' 'table table' 'footer footer';
}
.movement-object__order-filter {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 338px);
}
.movement-object__filters {
  display: grid;
  grid-template-columns: 400px 1fr;
  justify-content: start;
  gap: 10px;
  margin-bottom: 15px;
  grid-area: filter;
  & :deep(.select-list-yui-kit) {
    --width: 400px;
  }
}
.movement-object__buttons {
  display: flex;
  justify-content: flex-end;
  height: initial;
  width: 100%;
}
.movement-object__section {
  width: 100%;
  padding: 10px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
}
th.movement-object-table__th {
  hyphens: auto;
  overflow-wrap: anywhere;
}
.movement-object__table .movement-object-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}
.movement-object__table {
  height: calc(100vh - 308px);
  & th {
    height: 66px;
  }
  & th.movement-object-table__th-number {
    width: 40px;
  }
  & th.movement-object-table__th_date {
    width: 100px;
  }
  & th.movement-object-table__th_name {
    width: 180px;
  }
  & th.movement-object-table__th_responseble {
    width: 140px;
  }
  & th.movement-object-table__th_type {
    width: 50px;
  }
  & th.movement-object-table__th_start-remaining,
  & th.movement-object-table__th_end-remaining {
    width: 80px;
  }
  & th.movement-object-table__th_income {
    width: 80px;
  }
  & th.movement-object-table__th_base {
    width: 180px;
  }
}
.movement-object__table-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  grid-area: table;
}
.movement-object__table td {
  height: 40px;
}
span.movement-object__table__td-coming {
  display: inline-flex;
  align-items: center;
  place-content: center;
  text-align: center;
  color: var(--success-color);
  position: relative;
  &.text-underline::after {
    content: '';
    position: absolute;
    bottom: -2px;
    margin-left: auto;
    margin-right: auto;
    width: 100%;
    height: 1px;
    background-color: var(--success-color);
  }
}
span.movement-object__table__td-consumption {
  color: var(--status-errorDark);
  display: inline-flex;
  align-items: center;
  place-content: center;
}
:deep(button.date-picker-yui-kit__header-btn) {
  & button.ghost-yui-kit {
    padding: 0;
    margin: 0;
    min-height: 24px;
  }
}
.editor-button__right {
  display: grid;
  grid-auto-flow: column;
  grid-column-start: 3;
  gap: 18px;
  justify-self: end;
}
button.editor-buttons__button.button-yui-kit {
  height: 40px;
}
.movement-object__wrapper {
  display: flex;
  justify-content: center;
}
.movement-object-table__skeleton {
  min-height: 1lh;
}
</style>
<style>
@media print {
  .movement-object {
    rotate: 90deg;
    -webkit-print-color-adjust: exact; /* Forces background color to print */
    print-color-adjust: exact;
  }
}
</style>
<template>
  <BasePage
    id="movement-object"
    class="movement-object"
    data-testid="MovementObject"
  >
    <template #title> {{ $tt('views.movement.title') }} </template>
    <template #default>
      <div class="movement-object__content">
        <div class="movement-object__filters">
          <ParentFilter
            data-testid="MovementObject-ParentFilter"
            multiple
            :initial-ids="initialParentIds"
            @unmount-select="unmountParentFilter"
          />
          <YCalendar
            class="movement-object__calendar"
            data-testid="MovementObject-MovementObject-DatePicterRange"
            is-range
            :range
            @change="handleChange"
          />
        </div>
        <div class="movement-object__table-section">
          <section class="movement-object__section">
            <YTable
              class="movement-object__table"
              data-testid="MovementObject-MovementObject-Table"
              @unmount-scroll="callPagination"
            >
              <template #head>
                <YHeadTableRow
                  class="movement-object__table-row"
                  data-testid="MovementObject-MovementObject-TableHeaderRow"
                >
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th-number"
                    data-excel-column="number"
                    data-testid="MovementObject-MovementObject-TableHeaderNumber"
                    :class="{
                      'excel-export-column-selected':
                        selectedExcelColumns.has('number')
                    }"
                  >
                    №
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_date"
                    data-excel-column="date"
                    :class="{
                      'excel-export-column-selected':
                        selectedExcelColumns.has('date')
                    }"
                    :data-testid="`DeficitCbed-TableHeader-Date`"
                  >
                    Дата и время создания
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_name"
                    data-excel-column="name"
                    :class="{
                      'excel-export-column-selected':
                        selectedExcelColumns.has('name')
                    }"
                    :data-testid="`DeficitCbed-TableHeader-Name`"
                  >
                    Наименование
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_responseble"
                    data-excel-column="user"
                    :class="{
                      'excel-export-column-selected':
                        selectedExcelColumns.has('user')
                    }"
                    :data-testid="`DeficitCbed-TableHeader-Responseble`"
                  >
                    Ответственный
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_type"
                    data-excel-column="type"
                    :class="{
                      'excel-export-column-selected':
                        selectedExcelColumns.has('type')
                    }"
                    :data-testid="`DeficitCbed-TableHeader-Type`"
                  >
                    Тип
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_start-remaining"
                    data-excel-column="before"
                    :class="{
                      'excel-export-column-selected':
                        selectedExcelColumns.has('before')
                    }"
                    :data-testid="`DeficitCbed-TableHeader-StartRemaining`"
                  >
                    Начальный остаток
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_income"
                    data-excel-column="movement"
                    :class="{
                      'excel-export-column-selected':
                        selectedExcelColumns.has('movement')
                    }"
                    :data-testid="`DeficitCbed-TableHeader-Income`"
                  >
                    Приход / Расход
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_end-remaining"
                    data-excel-column="remainder"
                    :class="{
                      'excel-export-column-selected':
                        selectedExcelColumns.has('remainder')
                    }"
                    :data-testid="`DeficitCbed-TableHeader-EndRemaining`"
                  >
                    Конечный остаток
                  </YTableTh>
                  <YTableTh
                    class="movement-object-table__th movement-object-table__th_base"
                    data-excel-column="base"
                    :class="{
                      'excel-export-column-selected':
                        selectedExcelColumns.has('base')
                    }"
                    :data-testid="`DeficitCbed-TableHeader-Base`"
                  >
                    Основание
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #body>
                <template v-if="state.loader">
                  <YTableRow
                    v-for="l in 25"
                    :key="l"
                    class="movement-object-table__row"
                  >
                    <YTableTd
                      v-for="i in 9"
                      :key="i"
                      class="movement-object-table__td"
                    >
                      <YSkeleton class="movement-object-table__skeleton" />
                    </YTableTd>
                  </YTableRow>
                </template>
                <template v-else>
                  <YTableRow
                    v-for="(hist, inx) of state.movementObjectsHistory"
                    :key="hist.id"
                    :data-testid="`MovementObject-MovementObject-TableRow-${hist.id}`"
                  >
                    <YTableTd
                      class="center"
                      :data-testid="`MovementObject-MovementObject-TableCell-Number${hist.id}`"
                    >
                      {{ inx + 1 }}
                    </YTableTd>
                    <!-- Дата и время создания -->
                    <YTableTd
                      :data-testid="`MovementObject-MovementObject-TableCell-CreationDate${hist.id}`"
                    >
                      {{ getLocalDateAndTime(hist.createdAt) }}
                    </YTableTd>
                    <!-- Наименование -->
                    <YTableTd
                      v-permission-disabled="
                        getCatalogEntityViewPermission(hist.type)
                      "
                      class="link"
                      :data-testid="`MovementObject-MovementObject-TableCell-Name${hist.id}`"
                      @click="handleClickOnName(hist)"
                    >
                      {{
                        hist?.product?.name ||
                        hist?.cbed?.name ||
                        hist?.detal?.name ||
                        hist?.material?.name
                      }}
                    </YTableTd>
                    <!-- Ответственный -->
                    <YTableTd
                      v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
                      class="link"
                      :data-testid="`MovementObject-MovementObject-TableCell-Responseble${hist.id}`"
                      @click="handleClickOnUser(hist?.user?.id)"
                    >
                      {{ hist?.user?.login || '' }}
                    </YTableTd>
                    <!-- Тип -->
                    <YTableTd
                      :data-testid="`MovementObject-MovementObject-TableCell-Name${hist.id}`"
                    >
                      <div class="movement-object__wrapper">
                        <YBadges
                          class="movement-object__badges"
                          type="contrast-blue"
                          disabled
                          :text="assigneType[hist.type]"
                        />
                      </div>
                    </YTableTd>
                    <!-- Начальный остаток -->
                    <YTableTd
                      class="center"
                      :data-testid="`MovementObject-MovementObject-TableCell-Name${hist.id}`"
                    >
                      {{ hist.remindsBefore }}
                    </YTableTd>
                    <!-- Приход / Расход -->
                    <YTableTd
                      class="center"
                      :data-testid="`MovementObject-MovementObject-TableCell-Incoming${hist.id}`"
                      @click="openComing(hist.waybill_id)"
                    >
                      <template v-if="hist.coming && hist.coming > 0">
                        <span
                          :class="[
                            `movement-object__table__td-coming`,
                            { 'text-underline': hist.waybill_id }
                          ]"
                        >
                          {{ hist.coming }}
                          <YIcon height="16" name="arrow-up" width="16" />
                        </span>
                      </template>
                      <span
                        v-else-if="hist.consumption && hist.consumption > 0"
                        class="movement-object__table__td-consumption"
                      >
                        {{ hist.consumption }}
                        <YIcon height="16" name="arrow-down" width="16" />
                      </span>
                      <template v-else> 0 </template>
                    </YTableTd>
                    <!-- Конечный остаток -->
                    <YTableTd
                      class="movement-object__table__td-outgoing center"
                      :data-testid="`MovementObject-MovementObject-TableCell-Balance${hist.id}`"
                    >
                      {{ hist.remainder || 0 }}
                    </YTableTd>
                    <!-- Основание -->
                    <template v-if="hist.sh_complit_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="handleClickShComplit(hist.sh_complit_id)"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else-if="hist.waybill_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="openComing(hist.waybill_id)"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else-if="hist.revision_id && hist.cbed_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="handleClickRevision(hist.cbed_id, hist.type)"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else-if="hist.revision_id && hist.detal_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="handleClickRevision(hist.detal_id, hist.type)"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else-if="hist.revision_id && hist.product_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="handleClickRevision(hist.product_id, hist.type)"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else-if="hist.revision_id && hist.material_id">
                      <YTableTd
                        class="link"
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                        @click="
                          handleClickRevision(hist.material_id, hist.type)
                        "
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                    <template v-else>
                      <YTableTd
                        :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
                      >
                        {{ hist.base }}
                      </YTableTd>
                    </template>
                  </YTableRow>
                </template>
                <YTableRow
                  v-if="state.isPaginating"
                  class="movement-object-table__row"
                >
                  <YTableTd
                    v-for="i in 9"
                    :key="i"
                    class="movement-object-table__td"
                  >
                    <YSkeleton class="movement-object-table__skeleton" />
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </section>
          <div class="movement-object__buttons">
            <TableExcelExportControl
              class="editor-buttons__button"
              data-testid="MovementObject-ExcelExport"
              side-panel-target=".movement-object__section"
              type="primary"
              side-panel
              :column-definitions="MovementObjectExcelExportColumnDefinitions"
              :create-request="createExcelExportRequest"
              :disabled="state.loader || !state.isCanFetch"
              @selection-change="selectedExcelColumns = $event"
            />
          </div>
        </div>
      </div>
      <ModalUpComing
        :data-testid="`MovementObject-MovementObject-ModalUpComing-UpComingModal${state.waybillId}`"
        :open="state.isShowWaybillModal"
        :waybill-id="state.waybillId"
        @unmount-close="unmountCloseModal"
      />
      <ModalShComlitUpdate
        :complit-id="state.shComplitId"
        :open="state.isShowShComplitModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalDetal
        :id="state.selectedId"
        :open="state.isShowDetalModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalCbed
        :id="state.selectedId"
        :open="state.isShowCbedModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalMaterialInformation
        :id="state.selectedId"
        :open="state.isShowMaterialModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalProduct
        :id="state.selectedId"
        :open="state.isShowProductModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalUserInfo
        :id="state.selectedId"
        :open="state.isShowUserModal"
        @unmount-close="unmountCloseModal"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils';import {  ref,  reactive,  computed,  onUnmounted,  onMounted,  watch,  defineAsyncComponent} from 'vue';import { useMovementObjectStore } from '@/stores/movement-object';import { getLocalDateAndTime } from '@/utils/date/date-to-locale';import { $tt } from '@/utils/translate';import ParentFilter from '@/UI/ParentFilter.vue';import BasePage from '@/components/BasePage/BasePage.vue';import type { IParentItems } from '@/UI/interfaces/parent-filter';import { handleScroll } from '@/utils/pagination';import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';import {  ExcelExportReportType,  MovementObjectExcelExportColumnDefinitions,  type CreateMovementObjectExcelExport} from '@pksep/zod-shared';import { useRouter } from 'vue-router';import {  EntityTypes,  IzdType,  ModelCbed,  ModelDetal,  ModelMaterial,  ModelProduct,  openInNewTab} from '@pksep/zod-shared';import { useShipmentStore } from '@/stores/shipments';import { nextTick } from 'process';import { ProductTypeEnum } from '@/utils/enums';import useCalendar from '@/extensions/use-calendar';import { getTimeForRequest } from '@/utils/date/default-date';import useFilters from '@/extensions/filters/use-filter';import parseInitialParentIds from '@/utils/filters/parse-initial-parent-ids';import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';const ModalUserInfo = defineAsyncComponent(  () => import('@/components/Users/ModalUserInfo.vue'));const ModalUpComing = defineAsyncComponent(  () => import('@/components/Sclad/ComingToSclad/ModalUpComing.vue'));const ModalShComlitUpdate = defineAsyncComponent(  () => import('@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue'));const ModalDetal = defineAsyncComponent(  () => import('@/components/BaseDetal/ModalDetal.vue'));const ModalCbed = defineAsyncComponent(  () => import('@/components/CbEd/ModalCbed.vue'));const ModalProduct = defineAsyncComponent(  () => import('@/components/BaseProduct/ModalProduct.vue'));const router = useRouter();const movementObjectStore = useMovementObjectStore();const shipmentsStore = useShipmentStore();const { setQueries } = useFilters();const { canViewCatalogEntity, getCatalogEntityViewPermission } =  useCatalogEntityPermissions();const selectedExcelColumns = ref<Set<string>>(new Set());const props = defineProps<{  parentIds?: string;  rangeStart?: string;  rangeEnd?: string;}>();const initialParentIds = parseInitialParentIds(props.parentIds || '');const { range, handleChange } = useCalendar({  defaultRange: {    start: props.rangeStart ? new Date(props.rangeStart) : null,    end: props.rangeEnd ? new Date(props.rangeEnd) : null  }});const assigneType = {  [IzdType.product]: ProductTypeEnum.product,  [IzdType.cbed]: ProductTypeEnum.cbed,  [IzdType.detal]: ProductTypeEnum.detal,  [IzdType.material]: ProductTypeEnum.material};const state = reactive({  loader: false,  page: 0,  data: null,  isShowShComplitModal: false,  isShowDetalModal: false,  isShowProductModal: false,  isShowCbedModal: false,  isShowMaterialModal: false,  isShowUserModal: false,  selectedId: null,  shComplitId: null,  isPaginating: false,  date: {    start: null,    end: null  },  waybillId: null,  isShowWaybillModal: false,  movementObjectsHistoryCount: computed(    () => movementObjectStore.movementObjectsHistoryCount  ),  movementObjectsHistory: computed(    () => movementObjectStore.movementObjectsHistory  ),  byParents: {    productIds: initialParentIds      .filter(item => item.type === EntityTypes.product)      .map(item => item.id),    cbedIds: initialParentIds      .filter(item => item.type === EntityTypes.cbed)      .map(item => item.id),    detalIds: initialParentIds      .filter(item => item.type === EntityTypes.detal)      .map(item => item.id)  },  isCanFetch: true});/** * Сериализует текущие фильтры страницы в query, * чтобы их можно было восстановить по ссылке после reload. */const syncQueries = (): void => {  const parentIds: IParentItems[] = [    ...state.byParents.cbedIds.map(id => ({      id,      type: EntityTypes.cbed as EntityTypes    })),    ...state.byParents.productIds.map(id => ({      id,      type: EntityTypes.product as EntityTypes    })),    ...state.byParents.detalIds.map(id => ({      id,      type: EntityTypes.detal as EntityTypes    }))  ];  setQueries({    parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,    rangeStart: range.value.start?.toString() || undefined,    rangeEnd: range.value.end?.toString() || undefined  });};const unmountCloseModal = (): void => {  state.isShowShComplitModal = false;  state.isShowWaybillModal = false;  state.isShowCbedModal = false;  state.isShowDetalModal = false;  state.isShowProductModal = false;  state.isShowUserModal = false;  state.isShowMaterialModal = false;  state.selectedId = null;};const unmountParentFilter = async (data: IParentItems[]): Promise<void> => {  state.byParents = {    productIds: [],    cbedIds: [],    detalIds: []  };  data.forEach(item => {    if (item.type === EntityTypes.product) {      state.byParents.productIds.push(item.id);    }    if (item.type === EntityTypes.cbed) {      state.byParents.cbedIds.push(item.id);    }    if (item.type === EntityTypes.detal) {      state.byParents.detalIds.push(item.id);    }  });  clearHistory();  state.loader = true;  syncQueries();  await fetchHistory();};const handleClickOnUser = (id?: number): void => {  if (!id) return;  state.selectedId = id;  state.isShowUserModal = true;};/** * Обрабатывает клик по наименованию * * Открывает модальное окно элемента * @param item */const handleClickOnName = (item: {  product?: ModelProduct;  cbed?: ModelCbed;  detal?: ModelDetal;  material?: ModelMaterial;  type: IzdType;}) => {  if (!canViewCatalogEntity(item.type)) return;  state.selectedId =    item.product?.id || item.cbed?.id || item.detal?.id || item.material?.id;  switch (item.type) {    case IzdType.cbed:      state.isShowCbedModal = true;      break;    case IzdType.product:      state.isShowProductModal = true;      break;    case IzdType.detal:      state.isShowDetalModal = true;      break;    case IzdType.material:      state.isShowMaterialModal = true;      break;  }};const handleClickShComplit = async (id: number): Promise<void> => {  const res = await shipmentsStore.fetchShComplitByIdHead(id);  if (!res) {    showMessage('', 'Невозможно открыть отгрузку, либо она уже отменена', 'w');    return;  }  state.shComplitId = id;  state.isShowShComplitModal = true;};const handleClickRevision = (id: number, type: string): void => {  const route = router.resolve({    name: 'revision',    params: {      entityId: id,      entityType: type    }  });  openInNewTab(route.fullPath);};watch([() => range.value.start, () => range.value.end], () => {  clearHistory();  state.loader = true;  syncQueries();  fetchHistory();});const clearHistory = (): void => {  state.page = 0;  movementObjectStore.clearMovementObjectHistory();};const fetchHistory = async (): Promise<void> => {  if (!state.isCanFetch) return;  state.isCanFetch = false;  const date = getTimeForRequest(range.value);  try {    await movementObjectStore.fetchOneObjectHistory({      byParents: state.byParents,      date,      isCheckChildrens: false,      page: state.page    });  } finally {    state.loader = false;    nextTick(() => {      state.isCanFetch = true;    });  }};const paginationFetch = async (): Promise<any> => {  try {    state.page++;    state.isPaginating = true;    const res = await fetchHistory();    return res;  } catch {    state.page--;  } finally {    state.isPaginating = false;  }};const callPagination = (event: Event): void => {  handleScroll({    event,    fetchFunction: paginationFetch,    itemsCount: state.movementObjectsHistoryCount,    itemsLength: state.movementObjectsHistory.length,    state: state,    scrollElement: '.movement-object__table'  });};/** Выгружает движения с выбранными родительскими объектами и периодом. */const createExcelExportRequest = (  columns: string[]): CreateMovementObjectExcelExport => {  // Как и экран, не запрашиваем дочерние сущности; сервер читает все страницы.  return {    reportType: ExcelExportReportType.movementObjectList,    columns: columns as CreateMovementObjectExcelExport['columns'],    filters: {      byParents: { ...state.byParents, materialIds: [] },      date: getTimeForRequest(range.value)    }  };};const openComing = (waybillId: number): void => {  if (!waybillId) return showMessage('', 'Приход не найден', 'w');  state.waybillId = waybillId;  state.isShowWaybillModal = true;};onMounted(async () => {  clearHistory();  state.loader = true;  await fetchHistory();});onUnmounted(() => {  clearHistory();});
</script>
<style scoped>
.movement-object__content {
  width: 100%;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: 382px auto;
  grid-template-rows: 44px auto;
  grid-template-areas: 'filter filter' 'table table' 'footer footer';
}
.movement-object__order-filter {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 338px);
}
.movement-object__filters {
  display: grid;
  grid-template-columns: 400px 1fr;
  justify-content: start;
  gap: 10px;
  margin-bottom: 15px;
  grid-area: filter;
  & :deep(.select-list-yui-kit) {
    --width: 400px;
  }
}
.movement-object__buttons {
  display: flex;
  justify-content: flex-end;
  height: initial;
  width: 100%;
}
.movement-object__section {
  width: 100%;
  padding: 10px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
}
th.movement-object-table__th {
  hyphens: auto;
  overflow-wrap: anywhere;
}
.movement-object__table .movement-object-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}
.movement-object__table {
  height: calc(100vh - 308px);
  & th {
    height: 66px;
  }
  & th.movement-object-table__th-number {
    width: 40px;
  }
  & th.movement-object-table__th_date {
    width: 100px;
  }
  & th.movement-object-table__th_name {
    width: 180px;
  }
  & th.movement-object-table__th_responseble {
    width: 140px;
  }
  & th.movement-object-table__th_type {
    width: 50px;
  }
  & th.movement-object-table__th_start-remaining,
  & th.movement-object-table__th_end-remaining {
    width: 80px;
  }
  & th.movement-object-table__th_income {
    width: 80px;
  }
  & th.movement-object-table__th_base {
    width: 180px;
  }
}
.movement-object__table-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  grid-area: table;
}
.movement-object__table td {
  height: 40px;
}
span.movement-object__table__td-coming {
  display: inline-flex;
  align-items: center;
  place-content: center;
  text-align: center;
  color: var(--success-color);
  position: relative;
  &.text-underline::after {
    content: '';
    position: absolute;
    bottom: -2px;
    margin-left: auto;
    margin-right: auto;
    width: 100%;
    height: 1px;
    background-color: var(--success-color);
  }
}
span.movement-object__table__td-consumption {
  color: var(--status-errorDark);
  display: inline-flex;
  align-items: center;
  place-content: center;
}
:deep(button.date-picker-yui-kit__header-btn) {
  & button.ghost-yui-kit {
    padding: 0;
    margin: 0;
    min-height: 24px;
  }
}
.editor-button__right {
  display: grid;
  grid-auto-flow: column;
  grid-column-start: 3;
  gap: 18px;
  justify-self: end;
}
:deep(button.editor-buttons__button.button-yui-kit) {
  height: 40px;
}
.movement-object__wrapper {
  display: flex;
  justify-content: center;
}
.movement-object-table__skeleton {
  min-height: 1lh;
} /* Панель занимает высоту таблицы и действий, не меняя верхние фильтры. */
.movement-object__table-section {
  position: relative;
  min-width: 0;
}
.movement-object__section,
.movement-object__buttons {
  min-width: 0;
}
.movement-object__buttons {
  display: flex;
  justify-content: flex-end;
}
:global(
    .movement-object__table-section:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.movement-object__section, .movement-object__buttons)
  ) {
  margin-right: 322px;
  min-width: 0;
  width: auto;
}
.excel-export-column-selected {
  background-color: var(--table-surface-accent) !important;
}
</style>
