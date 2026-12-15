<template>
  <YTable
    class="coming-to-sclad-table"
    :data-testid="dataTestid"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="coming-to-sclad-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_popover"
          data-tour-id="ComingToScladTable-Column-Stolbec1-1"
          :data-testid="`${dataTestid}-HeadRow-ThPopover`"
        />

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number"
          data-excel-column="number"
          data-tour-id="ComingToScladTable-Column-Element-2"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('number')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number-waybill"
          data-excel-column="waybill"
          data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersNumberwaybill-3"
          :class="{
            'excel-export-column-selected':
              props.selectedColumns?.has('waybill')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThNumberWaybill`"
        >
          {{ $t('comingToSclad.table.headers.numberWaybill') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_date-arrival"
          data-excel-column="date"
          data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersDatearrival-4"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('date')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThDateArrival`"
        >
          {{ $t('comingToSclad.table.headers.dateArrival') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number-order"
          data-excel-column="order"
          data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersNumberorder-5"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('order')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThNumberOrder`"
        >
          {{ $t('comingToSclad.table.headers.numberOrder') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_provider"
          data-excel-column="provider"
          data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersProvider-6"
          :class="{
            'excel-export-column-selected':
              props.selectedColumns?.has('provider')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThProvider`"
        >
          {{ $t('comingToSclad.table.headers.provider') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_cause"
          data-excel-column="base"
          data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersCause-7"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('base')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThCause`"
        >
          {{ $t('comingToSclad.table.headers.cause') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_sum"
          data-excel-column="sum"
          data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersSum-8"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('sum')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThSum`"
        >
          {{ $t('comingToSclad.table.headers.sum') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="coming-to-sclad-table__search"
        data-tour-id="ComingToScladTable-Filter-Filtr1-1"
        show-history
        :data-testid="`${dataTestid}-Search`"
        :placeholder="$t('comingToSclad.table.search.placeholder')"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 25" :key="l" class="coming-to-sclad-table__row">
          <YTableTd v-for="i in 8" :key="i" class="coming-to-sclad-table__td">
            <YSkeleton class="coming-to-sclad-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <OrderTooltip
          v-for="(waybill, idx) in state.waybills"
          :key="waybill.id"
          :data-testid="`${dataTestid}-Table-Body-Tooltip${idx}`"
          :items="waybill.tooltips"
          :total-sum="waybill.tooltipTotalSum"
          :type="waybill.tooltipType"
        >
          <template #default="{ handleMouseEnter, handleMouseLeave }">
            <YTableRow
              class="coming-to-sclad-table__row"
              :data-table-page-row="waybill.id"
              :data-testid="`${dataTestid}-Table-Body-Row${idx}`"
              @dblclick="handleDblclick(waybill)"
              @mouseenter="handleMouseEnter"
              @mouseleave="handleMouseLeave"
            >
              <YTableTd
                class="coming-to-sclad-table__td"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdPopover`"
                @click.stop="togglePopover(waybill.id, $event)"
                @mousedown.stop
              >
                <div
                  class="coming-to-sclad-table__wrapper"
                  :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdPopover-Wrapper`"
                >
                  <YPopover
                    class="coming-to-sclad-table__popover"
                    :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdPopover-Wrapper-Popover`"
                    :is-show="statePopover.popoverOpen[waybill.id]"
                    :options="waybill.popover"
                    :tooltip="$t('comingToSclad.table.tooltips.popover')"
                    @close="closePopover(waybill.id)"
                  />
                </div>
              </YTableTd>

              <!-- Номер -->
              <YTableTd
                class="coming-to-sclad-table__td coming-to-sclad-table__td_center"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdNumber`"
              >
                {{ (props.rowOffset ?? 0) + idx + 1 }}
              </YTableTd>

              <!-- № Накладной -->
              <YTableTd
                class="coming-to-sclad-table__td"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdNumberWaybill`"
              >
                {{ waybill.name }}
              </YTableTd>

              <!-- Дата прихода -->
              <YTableTd
                class="coming-to-sclad-table__td center"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdDateArrival`"
              >
                {{ waybill.arrivalDate }}
              </YTableTd>

              <!-- № Заказа -->
              <YTableTd
                class="coming-to-sclad-table__td"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdNumberOrder`"
              >
                {{ getOrderInfo(waybill) }}
              </YTableTd>

              <!-- Поставщик -->
              <YTableTd
                v-if="waybill.type_сoming !== WaybilTypeComingEnums.provider"
                class="coming-to-sclad-table__td"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdProvider`"
              >
                <YBadges
                  class="coming-to-sclad-table__badges"
                  disabled
                  :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdProvider-Badges`"
                  :text="waybill.providerName"
                  :type="waybill.providerType"
                />
              </YTableTd>

              <YTableTd
                v-else
                class="coming-to-sclad-table__td link"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdProvider`"
                @click.stop="handleClickCopamnyName(waybill)"
              >
                {{ waybill.providerName }}
              </YTableTd>

              <!-- Основание -->
              <YTableTd
                class="coming-to-sclad-table__td coming-to-sclad-table__td_link"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdBase`"
                @click.stop="handleOpenFile(waybill.titleFile)"
                @mousedown="handleMouseDownCause($event, waybill.titleFile)"
              >
                {{ waybill.titleFile?.name }}
              </YTableTd>

              <!-- Сумма,руб -->
              <YTableTd
                class="coming-to-sclad-table__td coming-to-sclad-table__td_center"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdSum`"
              >
                {{ waybill.sum }}
              </YTableTd>
            </YTableRow>
          </template>
        </OrderTooltip>
      </template>

      <YTableRow v-if="isPaginating" class="coming-to-sclad-table__row">
        <YTableTd v-for="i in 8" :key="i" class="coming-to-sclad-table__td">
          <YSkeleton class="coming-to-sclad-table__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport v-if="!props.forPrint" to="body">
        <ModalDescription
          :data-testid="`${dataTestid}-Modal-Description`"
          :open="state.isShowDescrtiptionModal"
          :parametrs="state.description"
          @unmount-close="unmountCloseModal"
        />

        <ModalUpComing
          :data-testid="`${dataTestid}-Modal-UpdateComing`"
          :open="state.isShowUpComingModal"
          :order="state.dblclickWaybill"
          @unmount-close="unmountCloseModal"
        />

        <ModalOpenFile
          :data-testid="`${dataTestid}-Modal-OpenFile`"
          :open="state.isShowFileModal"
          :parametrs="state.itemFiles"
          @unmount-close="unmountCloseModal"
        />

        <ModalCompany
          :id="state.selectedCompanyId"
          :open="state.isShowCompanyModal"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import useComingToSclad from '@/components/Sclad/ComingToSclad/extensions/use-coming-to-sclad';
import {
  IComingToScladTable,
  IComingToScladTableEmit,
  IComingToScladWaybillWithActions
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import OrderTooltip from '@/components/Sclad/Order/OrderTooltip.vue';
import usePopover from '@/extensions/popover/use-popover';
import useTransate from '@/extensions/use-translate';
import { getLocalDate } from '@/utils/date/date-to-locale';
import {
  ModelDocuments,
  ModelWaybill,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';

import { defineAsyncComponent, onMounted, reactive, watch } from 'vue';

const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
const ModalUpComing = defineAsyncComponent(
  () => import('@/components/Sclad/ComingToSclad/ModalUpComing.vue')
);
const ModalOpenFile = defineAsyncComponent(
  () => import('@/components/FileBase/ModalOpenFile.vue')
);
const ModalCompany = defineAsyncComponent(
  () => import('@/components/Company/ModalCompany.vue')
);

defineOptions({
  name: 'ComingToScladTable'
});

const { $tt } = useTransate();
const { getWaybills } = useComingToSclad();
const { state: statePopover, togglePopover, closePopover } = usePopover();
const props = withDefaults(defineProps<IComingToScladTable>(), {
  dataTestid: 'ComingToScladTable',
  isErrorFetch: false
});
const emit = defineEmits<IComingToScladTableEmit>();

/**
 * Запрашивает повторную загрузку приходов на склад у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами и страницей.
  emit('unmount-refresh');
};

const state = reactive<{
  waybills: IComingToScladWaybillWithActions[];
  description: string;
  dblclickWaybill: ModelWaybill | null;
  isShowDescrtiptionModal: boolean;
  isShowFileModal: boolean;
  isShowUpComingModal: boolean;
  isShowCompanyModal: boolean;
  itemFiles: ModelDocuments | null;
  selectedCompanyId: number | null;
}>({
  waybills: [],
  dblclickWaybill: null,
  description: '',
  isShowFileModal: false,
  isShowDescrtiptionModal: false,
  isShowUpComingModal: false,
  isShowCompanyModal: false,
  itemFiles: null,
  selectedCompanyId: null
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

const unmountCloseModal = (): void => {
  state.isShowDescrtiptionModal = false;
  state.isShowFileModal = false;
  state.isShowUpComingModal = false;
  state.isShowCompanyModal = false;
  state.dblclickWaybill = null;
  state.selectedCompanyId = null;
};

watch(
  () => props.waybills,
  () => {
    init();
  },
  {
    deep: true
  }
);

const handleOpenDesciption = (description: string): void => {
  state.description = description;
  state.isShowDescrtiptionModal = true;
};

const handleOpenFile = (file?: ModelDocuments): void => {
  if (!file) return;
  state.itemFiles = file;
  state.isShowFileModal = true;
};

const handleDblclick = (waybill: ModelWaybill): void => {
  state.isShowUpComingModal = true;
  state.dblclickWaybill = waybill;
};

const handleClickCopamnyName = (waybill: ModelWaybill): void => {
  if (waybill.company_id) {
    state.selectedCompanyId = waybill.company_id;
    state.isShowCompanyModal = true;
  }
};

const getOrderInfo = (waybill: ModelWaybill): string => {
  if (!waybill.order_number || !waybill.order_date) return '-';

  return `№ ${waybill.order_number} от ${getLocalDate(waybill.order_date)}`;
};

/**
 * Обрабатывает нажатие мыши на ячейку с основанием.
 * Если файл есть, то прерываем всплытие событий для того, чтобы не показывать подсказку
 * @param {Event} event
 * @param {ModelDocuments | null} file
 */
const handleMouseDownCause = (
  event: Event,
  file?: ModelDocuments | null
): void => {
  if (file) {
    event.stopPropagation();
  }
};

const getWaybillsWithActions = (): IComingToScladWaybillWithActions[] => {
  const waybills = getWaybills(props.waybills);
  const result: IComingToScladWaybillWithActions[] = waybills.map(waybill => {
    const popover = [
      {
        value: $tt('comingToSclad.table.popover.note'),
        function: () => {
          handleOpenDesciption(waybill.description);
        }
      }
    ];

    return {
      ...waybill,
      popover
    };
  });

  return result;
};

const init = (): void => {
  state.waybills = getWaybillsWithActions();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.coming-to-sclad-table__th {
  height: 66px;
}

.coming-to-sclad-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-to-sclad-table__search {
  max-width: 655px;
}

.coming-to-sclad-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.coming-to-sclad-table__td {
  height: 40px;
}

.coming-to-sclad-table__td_link {
  color: var(--text-link);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
}

.coming-to-sclad-table__td_center {
  text-align: center;
}

.coming-to-sclad-table__th_popover {
  width: 28px;
}

.coming-to-sclad-table__th_number {
  width: 45px;
}

.coming-to-sclad-table__th_number-waybill {
  width: 200px;
}

.coming-to-sclad-table__th_date-arrival {
  width: 120px;
}

.coming-to-sclad-table__th_number-order {
  width: 196px;
}

.coming-to-sclad-table__th_provider {
  width: 150px;
}

.coming-to-sclad-table__th_cause {
  width: 350px;
}

.coming-to-sclad-table__th_sum {
  width: 120px;
}

.coming-to-sclad-table__skeleton {
  min-height: 1lh;
}
.excel-export-column-selected {
  background-color: var(--table-surface-accent) !important;
}
</style>
