<template>
  <section class="result-work__table-section" data-testid="ResultWork-Table">
    <div class="result-work__section" data-testid="ResultWork-Table-Section">
      <div
        @scroll="callPagination"
        data-testid="ResultWork-TableSection-Scroll"
      >
        <YTableNew
          class="result-work-table"
          id="result-work__table"
          data-testid="ResultWork-TableSection-ScrollTable"
        >
          <template #head>
            <YHeadTableRowNew data-testid="ResultWork-Thead-Row1">
              <YTableTh
                class="colored"
                data-testid="ResultWork-TheadRow1-More"
                rowspan="2"
                width="33"
              />
              <YTableTh
                class="colored"
                rowspan="2"
                data-testid="ResultWork-TheadRow1-Number"
                width="68"
              >
                №
              </YTableTh>
              <YTableTh
                class="colored"
                rowspan="2"
                data-testid="ResultWork-TheadRow1-TabelNumber"
                width="110"
              >
                Табельный номер
              </YTableTh>
              <YTableTh
                class="colored"
                rowspan="2"
                data-testid="ResultWork-TheadRow1-Employee"
                width="170"
              >
                Сотрудник
              </YTableTh>
              <YTableTh
                class="colored"
                data-testid="ResultWork-TheadRow1-Date"
                rowspan="2"
                width="100"
              >
                Дата
              </YTableTh>
              <YTableTh
                class="colored table-yui-kit__operation"
                data-testid="ResultWork-TheadRow1-Operation"
                rowspan="2"
                width="190"
              >
                Операция
              </YTableTh>
              <YTableTh
                class="colored"
                data-testid="ResultWork-TheadRow1-Essence"
                colspan="5"
                width="547"
                height="30"
              >
                Сущность
              </YTableTh>
              <YTableTh
                data-testid="ResultWork-TheadRow1-1Item"
                class="colored"
                colspan="3"
                width="240"
              >
                За 1 шт.
              </YTableTh>
              <YTableTh
                data-testid="ResultWork-TheadRow1-1Item"
                class="colored"
                colspan="3"
                width="240"
              >
                За партию
              </YTableTh>
              <YTableTh
                class="colored"
                data-testid="ResultWork-TheadRow2-AllTime"
                rowspan="2"
                width="60"
              >
                Всего н.ч.
              </YTableTh>
            </YHeadTableRowNew>

            <YHeadTableRowNew
              class="result-work__table-tr2"
              data-testid="ResultWork-Thead-Row2"
            >
              <YTableTh
                class="colored"
                data-testid="ResultWork-TheadRow2-Image"
                scope="col"
                width="117"
                height="43"
              >
                Изображение
              </YTableTh>
              <YTableTh
                class="colored"
                data-testid="ResultWork-TheadRow2-Type"
                scope="col"
                width="90"
              >
                Тип
              </YTableTh>
              <YTableTh
                class="colored"
                data-testid="ResultWork-TheadRow2-Designation"
                scope="col"
                width="120"
              >
                Обозначение
              </YTableTh>
              <YTableTh
                class="colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-Name"
                width="150"
              >
                Наименование
              </YTableTh>
              <YTableTh
                class="colored _quantity"
                data-testid="ResultWork-TheadRow2-Quantity"
                scope="col"
                width="70"
              >
                Кол-во
              </YTableTh>
              <YTableTh
                class="colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-PreTime"
              >
                <AbbreviatedText
                  short="Подг. вр., Н.Ч."
                  full="Подготовительное время Н.Ч."
                />
              </YTableTh>
              <YTableTh
                class="colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-AuxTime"
              >
                <AbbreviatedText
                  short="Всп.&nbsp;&nbsp;&nbsp; вр., Н.Ч."
                  full="Вспомогательное время Н.Ч."
                />
              </YTableTh>
              <YTableTh
                class="colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-MachTime"
              >
                <AbbreviatedText
                  short="Маш.&nbsp;&nbsp;&nbsp; вр., Н.Ч."
                  full="Машинное время Н.Ч."
                />
              </YTableTh>
              <YTableTh
                class="colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-PreparationTime"
              >
                <AbbreviatedText
                  short="Подг. вр., Н.Ч."
                  full="Подготовительное время Н.Ч."
                  position="bottom-right"
                />
              </YTableTh>
              <YTableTh
                class="colored"
                data-testid="ResultWork-TheadRow2-HelperTime"
                scope="col"
              >
                <AbbreviatedText
                  short="Всп.&nbsp;&nbsp;&nbsp; вр., Н.Ч."
                  full="Вспомогательное время Н.Ч."
                  position="bottom-right"
                />
              </YTableTh>
              <YTableTh
                class="colored"
                data-testid="ResultWork-TheadRow2-MachineTime"
                scope="col"
              >
                <AbbreviatedText
                  short="Маш.&nbsp;&nbsp;&nbsp; вр., Н.Ч."
                  full="Машинное время Н.Ч."
                  position="bottom-right"
                />
              </YTableTh>
            </YHeadTableRowNew>

            <YHeadTableRowNew
              class="table-yui-kit__tr table-yui-kit__tr-search"
            >
              <YTableTh class="table-yui-kit__td-search" colspan="18">
                <YSearch
                  class="table-yui-kit__td-search__input"
                  placeholder="Поиск по детали, сборке и изделию"
                  v-model="state.searchData"
                  show-history
                  @enter="handleSearch"
                  @choosed="handleSearch"
                />
              </YTableTh>
            </YHeadTableRowNew>
          </template>

          <template #body>
            <YTableRowNew
              v-for="(mark, idx) of state.getMarks"
              :key="mark.id"
              class="result-work__table-tbody__tr"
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
              <YTableTd data-testid="ResultWork-TbodyRow-Number">
                <span>{{ idx + 1 }}</span>
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-Tabel">
                {{ mark?.user?.tabel || '-' }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-Login">
                {{ mark?.user?.login || '-' }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-Date">
                {{ dateToFormat(mark.date_build) }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-actionDescription">
                {{ mark.operation?.full_name }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-Image">
                <div class="result-work-table__image-div">
                  <img
                    class="result-work-table__image"
                    v-if="isImage(mark.entity?.ava.path)"
                    :src="PATH_TO_FILE_CDN + mark.entity?.ava.path"
                    :alt="mark.entity?.name || 'Enitity Image'"
                  />
                  <img
                    class="result-work-table__image"
                    v-else
                    src="@/assets/img/no-content-middle.png"
                    alt="No content"
                  />
                </div>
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
                <div class="result-work__table-designation">
                  {{ mark.entity?.designation || mark.entity?.articl }}
                </div>
              </YTableTd>
              <YTableTd
                class="link"
                data-testid="ResultWork-TbodyRow-Name"
                @click.stop="openModalEntity(mark)"
                @dblclick.stop="openModalEntity(mark)"
              >
                {{ mark?.entity?.name }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-NumberOrder">
                {{ mark.kol }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-PreTime">
                {{ getTime(mark.operation_execution_time).preTime }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-HelperTime">
                {{ getTime(mark.operation_execution_time).helperTime }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-MainTime">
                {{ getTime(mark.operation_execution_time).mainTime }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-preparationTime">
                {{ getTime(mark.operation_execution_time).preTime * mark.kol }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-helperTime">
                {{
                  getTime(mark.operation_execution_time).helperTime * mark.kol
                }}
              </YTableTd>
              <YTableTd data-testid="ResultWork-TbodyRow-machineTime">
                {{ getTime(mark.operation_execution_time).mainTime * mark.kol }}
              </YTableTd>
              <YTableTd>
                {{
                  getTime(mark.operation_execution_time).preTime +
                  (Number(getTime(mark.operation_execution_time).helperTime) +
                    Number(getTime(mark.operation_execution_time).mainTime)) *
                    mark.kol
                }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>
      </div>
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
      v-if="state.showModal[ActionEntityTypes.product]"
      :id="state.selectEntityId"
      :data-testid="`TableDetal-Modal${ActionEntityTypes.product}`"
      @unmount="unmountEntityModal"
    />
    <ModalCbed
      v-if="state.showModal[ActionEntityTypes.cbed]"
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
    <Loader v-if="state.loader" data-testid="ResultWork-Loader" />
  </section>
</template>

<script setup lang="ts">
import { computed, onDeactivated, onMounted, reactive, watch } from 'vue';
import print from 'print-js';
import { handleScroll } from '@/utils/pagination';

import { useMarkStore } from '@/stores/marks';

import ModalDescription from '@/UI/ModalDescription.vue';
import AbbreviatedText from '@/components/ResultWork/AbbreviatedText.vue';

import { ONE_DAY, getDefaultDate } from '@/utils';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { getUTCDate } from '@/utils/date/get-utc-date';

import {
  ActionEntityTypes,
  dateToFormat,
  isImage,
  OperationTime
} from '@sep-erp-server/zod-shared';
import type { IRangeForDatePicker } from 'sep-yui';
import type {
  IResultWorkModel,
  IResultWorkTableProps
} from './interfaces/interfaces';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';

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
  showModal: {}
});

const entity = defineModel<IResultWorkModel>();

const openDescription = description => {
  state.openModal = true;
  state.description = description;
};

const getTime = operation => {
  if (!operation) return { preTime: 0, helperTime: 0, mainTime: 0 };
  const ot = new OperationTime(operation);
  return ot;
};

const clearPaginationData = () => {
  state.page = 0;
  marksStore.clearMarksData();
};

watch(
  [() => entity.value?.typeOperation, () => entity.value?.userIds],
  async () => {
    clearPaginationData();
    state.loader = true;
    await updateData(entity.value);
    state.loader = false;
  }
);

const wrapDate = (
  dateRange: IRangeForDatePicker
): { start: Date; end: Date } => {
  const defaultDate = getDefaultDate();
  return {
    start: dateRange?.start
      ? getUTCDate(new Date(dateRange?.start?.getTime() + ONE_DAY))
      : defaultDate.start,
    end: dateRange.end ? getUTCDate(dateRange?.end) : defaultDate.end
  };
};

const handleSearch = async (newValue: string): Promise<void> => {
  state.searchData = newValue;
  entity.value.searchValue = state.searchData;
  clearPaginationData();
  await updateData(entity.value);
};

watch(
  [() => props.dateRange.start, () => props.dateRange.end],
  async newValue => {
    state.loader = true;
    state.dateRange = wrapDate({
      start: newValue[0],
      end: newValue[1]
    });
    clearPaginationData();
    await updateData(entity.value);

    state.loader = false;
  }
);

const updateData = async (dataObject?: any): Promise<void> => {
  await marksStore.fetchResultWorkMarks({
    page: state.page,
    searchString: state.searchData,
    responsibleUserIds: dataObject?.userIds || [],
    selectTypeOperation: dataObject?.typeOperation,
    dateRange: { ...state.dateRange }
  });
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
    filesCount: state.getMarksCount,
    itemsLength: state.getMarks.length,
    state: state,
    scrollElement: '.result-work__table-scroll'
  });
};

const printPage = (): void => {
  print({
    printable: 'result-work__table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Результаты работы',
    font_size: '10pt'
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

onMounted(async () => {
  marksStore.clearMarksData();
  clearPaginationData();

  state.dateRange = wrapDate(props.dateRange);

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

.result-work-table {
  max-height: calc(100vh - 300px);

  & th {
    line-height: 100%;
  }

  & td {
    width: 100px;
    word-break: break-word;
  }

  & .td-flex {
    margin-left: 22px;
    display: flex;
    gap: 10px;

    & > div {
      margin: 0;
    }
  }

  .table-yui-kit__td-search__input {
    max-width: 590px;
    height: 40px !important;
  }
}
</style>
