<template>
  <section class="result-work__table-section" data-testid="ResultWork-Table">
    <div class="result-work__section" data-testid="ResultWork-Table-Section">
      <YTable
        class="result-work-table"
        @unmount-scroll="callPagination"
        data-testid="ResultWork-TableSection-ScrollTable"
      >
        <template #colspan>
          <col class="result-work__col_popover" />
          <col class="result-work__col_number" />
          <col class="result-work__col_tabel" />
          <col class="result-work__col_employes" />
          <col class="result-work__col_date" />
          <col class="result-work__col_operation" />
          <col class="result-work__table-tr2__col-image" />
          <col class="result-work__table-tr2__col-type" />
          <col class="result-work__table-tr2__col-designation" />
          <col class="result-work__table-tr2__col-name" />
          <col class="result-work__table-tr2__col-count" />
          <col class="result-work__col_time-mark" />
          <col class="result-work__table-tr2__col-time-mark" />
          <col class="result-work__table-tr2__col-categories" />
          <col class="result-work__table-tr2__col-time" />
          <col class="result-work__table-tr2__col-other" />
          <col />
          <col />
          <col />
        </template>
        <template #head>
          <YHeadTableRow data-testid="ResultWork-Thead-Row1">
            <YTableTh
              data-testid="ResultWork-TheadRow1-More"
              rowspan="2"
              class="result-work__table-description"
            />

            <YTableTh
              rowspan="2"
              data-testid="ResultWork-TheadRow1-Number"
              class="result-work__table-number"
            >
              №
            </YTableTh>

            <YTableTh
              v-for="(item, inx) in state.resultWorkItems.header"
              :key="inx"
              :class="[`result-work__table-${item.label}`]"
              :rowspan="item.rowspan || 1"
              :colspan="item?.colspan"
              :data-testid="`ResultWork-TheadRow1-${toPascalCase(item.label)}`"
            >
              {{ $tt(`resultWork.table.${item.label}`) }}
            </YTableTh>
          </YHeadTableRow>

          <YHeadTableRow
            class="result-work__table-tr2"
            data-testid="ResultWork-Thead-Row2"
          >
            <YTableTh
              v-for="(item, inx) in state.resultWorkItems.subHeader"
              :key="inx"
              :class="`result-work__table-${item.label}`"
              :data-testid="`ResultWork-TheadRow2-${toPascalCase(item.label)}`"
              scope="col"
            >
              <AbbreviatedText
                v-if="item.tooltip"
                :short="$tt(`resultWork.table.${item.label}`)"
                :full="$tt(`resultWork.table.${item.tooltip?.label}`)"
                :position="item.tooltip?.position"
              />
              <template v-else>
                {{ $tt(`resultWork.table.${item.label}`) }}
              </template>
            </YTableTh>
          </YHeadTableRow>

          <YHeadTableRow>
            <YTableTh class="search" colspan="19">
              <YSearch
                class="table-yui-kit__td-search__input"
                placeholder="Поиск по детали, сборке и изделию"
                v-model="state.searchData"
                show-history
                @enter="handleSearch"
                @choosed="handleSearch"
              />
            </YTableTh>
          </YHeadTableRow>
        </template>

        <template v-if="state.getMarks?.length" #body>
          <YTableRow
            v-for="(mark, idx) of state.getMarks"
            :key="mark.id"
            class="result-work__tr"
            data-testid="ResultWork-TbodyRow"
          >
            <YTableTd
              class="result-work__table-tbody__td-popover"
              data-testid="ResultWork-TbodyRow-More"
              @click="openPopover(mark.id)"
              @click.stop
            >
              <YPopover
                tooltip="Примечание"
                :is-show="state.openPopover[mark.id]"
                @close="() => (state.openPopover[mark.id] = false)"
                :options="[
                  {
                    value: 'Примечание',
                    function: () => openDescription(mark.description)
                  }
                ]"
              />
            </YTableTd>

            <YTableTd class="center" data-testid="ResultWork-TbodyRow-Number">
              <span>{{ idx + 1 }}</span>
            </YTableTd>

            <YTableTd data-testid="ResultWork-TbodyRow-Tabel">
              {{ mark?.user?.tabel || '-' }}
            </YTableTd>

            <YTableTd
              data-testid="ResultWork-TbodyRow-Login"
              class="link"
              @click="handleOpenUserModal(mark?.user?.id)"
            >
              {{ mark?.user?.login || '-' }}
            </YTableTd>

            <YTableTd data-testid="ResultWork-TbodyRow-Date">
              {{ dateToFormat(mark.date_build) }}
            </YTableTd>

            <YTableTd data-testid="ResultWork-TbodyRow-actionDescription">
              {{ mark.operation?.full_name }}
            </YTableTd>

            <YTableTd data-testid="ResultWork-TbodyRow-Image" class="center">
              <TableImage
                class="result-work__table-image"
                data-testid="ResultWork-TbodyRow-Image"
                :ava-alt="mark.entity?.name || 'Enitity Image'"
                :ava-path="mark.entity?.ava?.path"
              />
            </YTableTd>

            <YTableTd data-testid="ResultWork-TbodyRow-Type">
              {{
                mark.entityType ? $tt(`entityNames.${mark.entityType}`) : '-'
              }}
            </YTableTd>

            <YTableTd
              class="link"
              data-testid="ResultWork-TbodyRow-Designation"
              @click.stop="openModalEntity(mark)"
              @dblclick.stop="openModalEntity(mark)"
            >
              {{ mark.entity?.designation || mark.entity?.articl }}
            </YTableTd>

            <YTableTd
              class="link"
              data-testid="ResultWork-TbodyRow-Name"
              @click.stop="openModalEntity(mark)"
              @dblclick.stop="openModalEntity(mark)"
            >
              {{ mark?.entity?.name }} <br />
              <AlertTriangle
                v-if="mark.entity?.attention"
                :text="mark.entity?.description"
              />
              <DiscontinuedIcon v-if="mark.entity?.discontinued" />
            </YTableTd>

            <YTableTd
              data-testid="ResultWork-TbodyRow-NumberOrder"
              class="center"
            >
              {{ mark.kol }}
            </YTableTd>
            <YTableTd data-testid="ResultWork-TbodyRow-PreTime" class="center">
              {{
                getTimeFromMinute(
                  getTime(mark.operation_execution_time).count * mark.kol
                )
              }}
            </YTableTd>
            <YTableTd
              data-testid="ResultWork-TbodyRow-HelperTime"
              class="center"
            >
              {{ getTimeFromMinute(getTime(mark.operation).preTime) }}
            </YTableTd>
            <YTableTd
              data-testid="ResultWork-TbodyRow-HelperTime"
              class="center"
            >
              {{ getTimeFromMinute(getTime(mark.operation).helperTime) }}
            </YTableTd>

            <YTableTd data-testid="ResultWork-TbodyRow-MainTime" class="center">
              {{ getTimeFromMinute(getTime(mark.operation).mainTime) }}
            </YTableTd>

            <YTableTd
              data-testid="ResultWork-TbodyRow-preparationTime"
              class="center"
            >
              {{ getTimeFromMinute(getTime(mark.operation).preTime) }}
            </YTableTd>

            <YTableTd
              data-testid="ResultWork-TbodyRow-helperTime"
              class="center"
            >
              {{
                getTimeFromMinute(getTime(mark.operation).helperTime * mark.kol)
              }}
            </YTableTd>

            <YTableTd
              data-testid="ResultWork-TbodyRow-machineTime"
              class="center"
            >
              {{
                getTimeFromMinute(getTime(mark.operation).mainTime * mark.kol)
              }}
            </YTableTd>

            <YTableTd
              data-testid="ResultWork-TbodyRow-allTime"
              class="center result-work__td_all-time"
            >
              {{ getTimeFromMinute(calculateTotalTimeMinutes(mark)) }}
            </YTableTd>
          </YTableRow>

          <YTableRow
            class="result-work__tr result-work__tr_result"
            data-testid="ResultWork-TbodyRowTotal"
          >
            <YTableTd
              class="result-work__td result-work__td_result"
              data-testid="ResultWork-TbodyRowTotal-Result"
              colspan="18"
            >
              Итого:
            </YTableTd>

            <YTableTd
              class="result-work__td result-work__td_all-time center"
              data-testid="ResultWork-TbodyRowTotal-AllTime"
            >
              {{ getTimeFromMinute(state.totalTime) }}
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>
    <YButton
      class="result-work__print-button"
      size="small"
      data-testid="ResultWork-Button-Print"
      @click="printPage"
    >
      <template #left-icon>
        <YIcon width="16" height="16" name="printer" />
      </template>
      Печать
    </YButton>
    <ModalDescription
      @close="state.openModal = false"
      :open="state.openModal"
      :parametrs="state.description"
      :data-testid="`ResultWork-ModalDescription`"
    />

    <ModalProduct
      :open="state.showModal[ActionEntityTypes.product]"
      :id="state.selectEntityId"
      :data-testid="`TableDetal-Modal${ActionEntityTypes.product}`"
      @unmount="unmountEntityModal"
    />
    <ModalCbed
      :open="state.showModal[ActionEntityTypes.cbed]"
      :id="state.selectEntityId"
      :data-testid="`TableDetal-Modal${ActionEntityTypes.cbed}`"
      @unmount="unmountEntityModal"
    />
    <ModalDetal
      v-if="state.showModal[ActionEntityTypes.detal]"
      :id="state.selectEntityId"
      :data-testid="`TableDetal-Modal${ActionEntityTypes.detal}`"
      @unmount="unmountEntityModal"
    />
    <ModalUserInfo
      :open="!!state.selectedUserId"
      :id="state.selectedUserId"
      @unmount-close="handleCloseUserModal"
    />

    <Loader v-if="state.loader" data-testid="ResultWork-Loader" />
  </section>
</template>

<script setup lang="ts">
import { computed, onDeactivated, onMounted, reactive, watch } from 'vue';
import print from 'print-js';
import { handleScroll } from '@/utils/pagination';
import { resultWorkItems } from './result-work-items';
import { useMarkStore } from '@/stores/marks';
import { toPascalCase } from '@/utils';
import { $tt } from '@/utils/translate';

import ModalDescription from '@/UI/ModalDescription.vue';
import AbbreviatedText from '@/components/ResultWork/AbbreviatedText.vue';

import {
  ActionEntityTypes,
  dateToFormat,
  ModelMarks,
  OperationTime
} from '@sep-erp-server/zod-shared';
import type {
  IResultWorkModel,
  IResultWorkTableProps
} from './interfaces/interfaces';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { getTimeFromMinute } from '@/utils/time';
import TableImage from '@/UI/TableImage.vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import ModalUserInfo from '../Users/ModalUserInfo.vue';

const marksStore = useMarkStore();

const props = defineProps<IResultWorkTableProps>();

const state = reactive({
  loader: true,
  page: 0,
  isScrolling: false,
  description: '',
  searchData: '',
  openPopover: {},
  dateRange: {
    start: null,
    end: null
  },
  openModal: false,
  getMarksCount: computed(() => marksStore.getMarksCount),
  getMarks: computed(() => marksStore.getMarks),
  selectEntityId: null,
  showModal: {},
  resultWorkItems,
  totalTime: 0,
  selectedUserId: null
});

const entity = defineModel<IResultWorkModel>();

watch(
  [() => entity.value?.typeOperation, () => entity.value?.userIds],
  async () => {
    clearPaginationData();
    state.loader = true;
    await updateData(entity.value);
    state.loader = false;
  },
  { deep: true }
);

watch([() => props.range.start, () => props.range.end], async () => {
  state.loader = true;
  state.dateRange = getTimeForRequest(props.range);
  clearPaginationData();
  await updateData(entity.value);

  state.loader = false;
});

const openDescription = (description: string): void => {
  state.openModal = true;
  state.description = description;
};

const getTime = operation => {
  if (!operation) return { preTime: 0, helperTime: 0, mainTime: 0, count: 0 };
  const ot = new OperationTime(operation);
  return ot;
};

const calculateTotalTimeMinutes = (mark: ModelMarks): number => {
  const operationTime = new OperationTime(mark.operation, mark.kol);

  return operationTime.count;
};

const clearPaginationData = () => {
  state.page = 0;
  marksStore.clearMarksData();
};

const handleSearch = async (newValue: string): Promise<void> => {
  state.searchData = newValue;
  entity.value.searchValue = state.searchData;
  clearPaginationData();
  await updateData(entity.value);
};

const updateData = async (dataObject?: any): Promise<void> => {
  const res = await marksStore.fetchResultWorkMarks({
    page: state.page,
    searchString: state.searchData,
    responsibleUserIds: dataObject?.userIds || [],
    selectTypeOperation: dataObject?.typeOperation,
    dateRange: getTimeForRequest(state.dateRange)
  });

  if (res) {
    state.totalTime = res.resultTime;
  }
};

const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData(entity.value);
  state.loader = false;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const callPagination = (event: Event) => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getMarksCount,
    itemsLength: state.getMarks.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const printPage = (): void => {
  print({
    printable: 'result-work',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Результаты работы',
    font_size: '10pt',
    maxWidth: '100%',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.7;
        }
      }
    `
  });
};

const openModalEntity = (mark): void => {
  state.selectEntityId = mark?.entity?.id;
  state.showModal[mark.entityType] = true;
};

const unmountEntityModal = (): void => {
  state.selectEntityId = null;
  state.showModal = {
    [ActionEntityTypes.product]: false,
    [ActionEntityTypes.cbed]: false,
    [ActionEntityTypes.detal]: false
  };
};

const handleOpenUserModal = (id?: number): void => {
  state.selectedUserId = id;
};

const handleCloseUserModal = (): void => {
  state.selectedUserId = null;
};

onMounted(async () => {
  marksStore.clearMarksData();
  clearPaginationData();

  state.dateRange = props.range;

  if (entity.value?.searchValue) state.searchData = entity.value.searchValue;

  state.loader = true;
  await updateData(entity.value);

  state.loader = false;
});

onDeactivated(() => {
  marksStore.clearMarksData();
  clearPaginationData();
});
</script>
<style scoped>
.result-work__section {
  padding: 15px;
  background: var(--white);
  border-radius: 10px;
  overflow-x: hidden;
  min-width: calc(100vw - 265px);
}

.result-work__table-section {
  display: grid;
  gap: 10px;
}

.result-work__print-button {
  justify-self: end;
}

.result-work__table-tr2,
.result-work__table-tr2:hover {
  color: var(--text-blue);
}

td div.result-work-table__image-div {
  display: flex;
  justify-content: center;
  & img.result-work-table__image {
    object-fit: contain;
    max-width: 100%;
  }
}

.result-work__table-designation {
  text-align: center;
}

.link {
  text-decoration: underline;
  user-select: none;
}

.tooltip-yui-kit {
  width: 100% !important;
}

.tooltip-yui-kit__hint {
  z-index: 10 !important;
}

:deep(.tooltip-yui-kit:has(.popover-yui-kit__wrapper.active-yui-kit)) {
  & .tooltip-yui-kit__hint_show {
    display: none;
  }
}

col.result-work__table-tr2__col-image {
  width: 117px;
}

col.result-work__table-tr2__col-type {
  width: 90px;
}

col.result-work__table-tr2__col-designation {
  width: 120px;
}

col.result-work__table-tr2__col-name {
  width: 150px;
}

col.result-work__table-tr2__col-count {
  width: 70px;
}

.result-work__col_time-mark {
  width: 140px;
}
.result-work__col_popover {
  width: 28px;
}

.result-work__col_number {
  width: 68px;
}

.result-work__col_tabel {
  width: 110px;
}

.result-work__col_employes {
  width: 170px;
}

.result-work__col_date {
  width: 100px;
}

.result-work__col_operation {
  width: 190px;
}

.result-work-table {
  height: calc(100vh - 300px);
  --th-vertical-padding: 10px;
  --th-horizontal-padding: 8px;

  & th {
    line-height: 100%;
  }

  & td {
    --td-vertical-padding: 5.5px;
    --td-horizontal-padding: 8px;
  }

  & th.result-work__table-image {
    border-left: 0.5px solid #e5e5e5;
  }

  & th.result-work__table-description {
    width: 28px;
  }
  & th.result-work__table-number {
    width: 45px;
  }

  & th.result-work__table-tabelNumber {
    width: 110px;
  }

  & th.result-work__table-employee {
    width: 170px;
  }

  & th.result-work__table-date {
    width: 100px;
  }

  & th.result-work__table-operation {
    width: 190px;
  }

  & th.result-work__table-oneItem,
  & th.result-work__table-party {
    width: 240px;
  }

  & th.result-work__table-allTime {
    width: 100px;
  }

  th.table-th.search {
    --th-vertical-padding: 4px;
    --th-horizontal-padding: 5px;
    background-color: var(--white);
  }
  .table-yui-kit__td-search__input {
    max-width: 590px;
    height: 40px !important;
  }
}

.result-work__table-image {
  --width: 85px;
  --height: 76px;
}

.result-work__td_all-time {
  background-color: var(--white);
  transition: all 0.2s ease;
}

:is(
    .result-work__tr:nth-child(2n),
    .result-work__tr:nth-child(2n) .result-work__td_all-time
  ) {
  background-color: var(--blue15);
}

.result-work__tr:nth-child(2n + 1) {
  background-color: var(--white);
}

.result-work .result-work__tr:hover,
.result-work__tr:hover .result-work__td_all-time {
  background-color: var(--blue21);
}

.result-work__tr_result,
.result-work__table-allTime,
.result-work__td_all-time {
  position: sticky;
  z-index: 1;
}

.result-work__table-allTime,
.result-work__td_all-time {
  right: 0;
}

.result-work__tr_result {
  height: 40px;
  bottom: 0;
}

.result-work__td_result {
  font-weight: 700;
  font-size: 16;
}
</style>
