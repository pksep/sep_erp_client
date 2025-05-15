<template>
  <section class="result-work__table-section" data-testid="ResultWork-Table">
    <div class="result-work__section" data-testid="ResultWork-Table-Section">
      <div
        @scroll="callPagination"
        class="result-work__table-scroll table-yui-kit__border"
        data-testid="ResultWork-TableSection-Scroll"
      >
        <table
          class="table-yui-kit"
          id="result-work__table"
          data-testid="ResultWork-TableSection-ScrollTable"
        >
          <colgroup>
            <template v-for="i in 6" :key="i">
              <col />
            </template>
            <col class="result-work__table-tr2__col-image" />
            <col class="result-work__table-tr2__col-type" />
            <col class="result-work__table-tr2__col-designation" />
            <col class="result-work__table-tr2__col-name" />
            <col class="result-work__table-tr2__col-count" />
            <col class="result-work__table-tr2__col-categories" />
            <col class="result-work__table-tr2__col-time" />
            <col class="result-work__table-tr2__col-other" />
          </colgroup>
          <thead
            class="table-yui-kit__thead"
            data-testid="ResultWork-TableThead"
          >
            <tr class="table-yui-kit__tr" data-testid="ResultWork-Thead-Row1">
              <th
                class="table-yui-kit__th__icon table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow1-More"
                rowspan="2"
              ></th>
              <th
                class="table-yui-kit__th colored"
                rowspan="2"
                data-testid="ResultWork-TheadRow1-Number"
              >
                №
              </th>
              <th
                class="table-yui-kit__th colored"
                rowspan="2"
                data-testid="ResultWork-TheadRow1-TabelNumber"
              >
                Табельный номер
              </th>
              <th
                class="table-yui-kit__th colored"
                rowspan="2"
                data-testid="ResultWork-TheadRow1-Employee"
              >
                Сотрудник
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow1-Date"
                rowspan="2"
              >
                Дата
              </th>
              <th
                class="table-yui-kit__th colored table-yui-kit__operation"
                data-testid="ResultWork-TheadRow1-Operation"
                rowspan="2"
              >
                Операция
              </th>
              <th
                class="table-yui-kit__th colored table-yui-kit__th_essense"
                data-testid="ResultWork-TheadRow1-Essence"
                colspan="5"
              >
                Сущность
              </th>
              <th
                data-testid="ResultWork-TheadRow1-1Item"
                class="table-yui-kit__th colored"
                colspan="3"
              >
                За 1 шт.
              </th>
              <th
                data-testid="ResultWork-TheadRow1-1Item"
                class="table-yui-kit__th colored"
                colspan="3"
              >
                За партию
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow2-AllTime"
                rowspan="2"
              >
                Всего н.ч.
              </th>
            </tr>

            <tr
              class="table-yui-kit__tr result-work__table-tr2"
              data-testid="ResultWork-Thead-Row2"
            >
              <th
                class="table-yui-kit__th table-yui-kit__th_no-rounded colored"
                data-testid="ResultWork-TheadRow2-Image"
                scope="col"
              >
                Изображение
              </th>
              <th
                class="table-yui-kit__th table-yui-kit__th_no-rounded colored"
                data-testid="ResultWork-TheadRow2-Type"
                scope="col"
              >
                Тип
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow2-Designation"
                scope="col"
              >
                Обозначение
              </th>
              <th
                class="table-yui-kit__th colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-Name"
              >
                Наименование
              </th>
              <th
                class="table-yui-kit__th colored table-yui-kit__th_quantity"
                data-testid="ResultWork-TheadRow2-Quantity"
                scope="col"
              >
                Кол-во
              </th>
              <th
                class="table-yui-kit__th colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-PreTime"
              >
                <AbbreviatedText
                  short="Подг. вр., Н.Ч."
                  full="Подготовительное время Н.Ч."
                />
              </th>
              <th
                class="table-yui-kit__th colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-AuxTime"
              >
                <AbbreviatedText
                  short="Всп.&nbsp;&nbsp;&nbsp; вр., Н.Ч."
                  full="Вспомогательное время Н.Ч."
                />
              </th>
              <th
                class="table-yui-kit__th table-yui-kit__th_no-rounded colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-MachTime"
              >
                <AbbreviatedText
                  short="Маш.&nbsp;&nbsp;&nbsp; вр., Н.Ч."
                  full="Машинное время Н.Ч."
                />
              </th>
              <th
                class="table-yui-kit__th colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-PreparationTime"
              >
                <AbbreviatedText
                  short="Подг. вр., Н.Ч."
                  full="Подготовительное время Н.Ч."
                  position="bottom-right"
                />
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow2-HelperTime"
                scope="col"
              >
                <AbbreviatedText
                  short="Всп.&nbsp;&nbsp;&nbsp; вр., Н.Ч."
                  full="Вспомогательное время Н.Ч."
                  position="bottom-right"
                />
              </th>
              <th
                class="table-yui-kit__th table-yui-kit__th_no-rounded colored"
                data-testid="ResultWork-TheadRow2-MachineTime"
                scope="col"
              >
                <AbbreviatedText
                  short="Маш.&nbsp;&nbsp;&nbsp; вр., Н.Ч."
                  full="Машинное время Н.Ч."
                  position="bottom-right"
                />
              </th>
            </tr>
            <tr class="table-yui-kit__tr table-yui-kit__tr-search">
              <th
                class="table-yui-kit__th table-yui-kit__td-search"
                colspan="18"
              >
                <YSearch
                  class="table-yui-kit__td-search__input"
                  placeholder="Поиск по детали, сборке и изделию"
                  v-model="state.searchData"
                  show-history
                />
              </th>
            </tr>
          </thead>

          <tbody
            class="table-yui-kit__tbody"
            data-testid="ResultWork-TableTbody"
          >
            <tr
              v-for="(mark, idx) of state.getMarks"
              :key="mark.id"
              class="table-yui-kit__tr result-work__table-tbody__tr"
              data-testid="ResultWork-TbodyRow"
            >
              <td
                class="table-yui-kit__td result-work__table-tbody__td-popover"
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
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-Number"
              >
                <span>{{ idx + 1 }}</span>
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-Tabel"
              >
                {{ mark?.user?.tabel || '-' }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-Login"
              >
                {{ mark?.user?.login || '-' }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-Date"
              >
                {{ dateToFormat(mark.date_build) }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-actionDescription"
              >
                {{ mark.operation?.full_name }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-Image"
              >
                <div>
                  <img
                    class="result-work-table__image"
                    v-if="isImage(getAvatar(mark)?.path)"
                    :src="PATH_TO_FILE_CDN + getAvatar(mark)?.path"
                    :alt="getAvatar(mark)?.alt || 'Enitity Image'"
                  />
                  <img
                    class="result-work-table__image"
                    v-else
                    src="@/assets/img/no-content-middle.png"
                    alt="No content"
                  />
                </div>
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-Type"
              >
                {{
                  mark.entityType ? $tt(`entityNames.${mark.entityType}`) : '-'
                }}
              </td>
              <td
                class="table-yui-kit__td link"
                data-testid="ResultWork-TbodyRow-Designation"
                @click.stop="openModalEntity(mark)"
                @dblclick.stop="openModalEntity(mark)"
              >
                <div class="result-work__table-designation">
                  {{ mark.entity?.designation || mark.entity?.articl }}
                </div>
              </td>
              <td
                class="table-yui-kit__td link"
                data-testid="ResultWork-TbodyRow-Name"
                @click.stop="openModalEntity(mark)"
                @dblclick.stop="openModalEntity(mark)"
              >
                {{ mark?.entity?.name }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-NumberOrder"
              >
                {{ mark.kol }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-PreTime"
              >
                {{ getTime(mark.operation_execution_time).preTime }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-HelperTime"
              >
                {{ getTime(mark.operation_execution_time).helperTime }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-MainTime"
              >
                {{ getTime(mark.operation_execution_time).mainTime }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-preparationTime"
              >
                {{ getTime(mark.operation_execution_time).preTime * mark.kol }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-helperTime"
              >
                {{
                  getTime(mark.operation_execution_time).helperTime * mark.kol
                }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TbodyRow-machineTime"
              >
                {{ getTime(mark.operation_execution_time).mainTime * mark.kol }}
              </td>
              <td class="table-yui-kit__td">
                {{
                  getTime(mark.operation_execution_time).preTime +
                  (Number(getTime(mark.operation_execution_time).helperTime) +
                    Number(getTime(mark.operation_execution_time).mainTime)) *
                    mark.kol
                }}
              </td>
            </tr>
          </tbody>
        </table>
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
      v-if="state.openModal"
      @close="state.openModal = false"
      :open-modal="state.openModal"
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
import getUTCDate from '@/utils/date/get-utc-date';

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
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';

const marksStore = useMarkStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const productStore = useProductStore();

const props = defineProps<IResultWorkTableProps>();

const state = reactive({
  loader: true,
  page: 0,
  isScrolling: false,
  description: '',
  searchData: '',
  openPopover: {},
  avas: {
    [ActionEntityTypes.cbed]: [],
    [ActionEntityTypes.detal]: [],
    [ActionEntityTypes.product]: []
  },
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

const obj = defineModel<IResultWorkModel>();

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
  [() => obj.value?.typeOperation, () => obj.value?.userIds],
  async (newValue, OldValue) => {
    clearPaginationData();
    if (obj.value?.typeOperation === null || obj.value?.userIds === null) {
      state.searchData = '';
    }
    if (newValue[0] !== OldValue[0]) {
      state.searchData = '';
    }
    state.loader = true;
    await updateData(obj.value);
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
    end: dateRange.end
      ? getUTCDate(new Date(dateRange?.end.setHours(0, 0, 0, 0)))
      : defaultDate.end
  };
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
    await updateData(obj.value);

    state.loader = false;
  }
);

watch(
  () => state.searchData,
  async newValue => {
    state.searchData = newValue;
    clearPaginationData();
    await updateData(obj.value);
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
  await fullAvatarsImage();
};

const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData(obj.value);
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
    allFilesLength: state.getMarks.length,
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

const getAvatar = (mark): { path: string; alt: string } | null => {
  if (!mark.entity || !mark.entityType) return null;
  const entity = state.avas[mark.entityType]?.find(
    item => item.id === mark.entity?.id
  );
  if (entity) {
    return {
      path: entity.path,
      alt: entity.alt
    };
  }
  return null;
};

const fullAvatarsImage = async (): Promise<void> => {
  for (const mark of state.getMarks) {
    switch (mark.entityType) {
      case ActionEntityTypes.cbed: {
        const cbed = await cbedStore.getOneCbEdById({ id: mark?.entity?.id });
        if (cbed) {
          state.avas[mark.entityType].push({
            id: cbed.id,
            path: cbed.ava_path,
            alt: cbed.name
          });
        }
        break;
      }
      case ActionEntityTypes.detal: {
        const detal = await detalStore.getOneDetal({
          id: mark?.entity?.id
        });
        if (detal) {
          state.avas[mark.entityType].push({
            id: detal.id,
            path: detal.ava_path,
            alt: detal.name
          });
        }
        break;
      }
      case ActionEntityTypes.product: {
        const product = await productStore.getAllProductByIdLight(
          mark?.entity?.id
        );
        if (product) {
          state.avas[mark.entityType].push({
            id: product.id,
            path: product.ava_path,
            alt: product.name
          });
        }
        break;
      }
      default:
        break;
    }
  }
};

onMounted(async () => {
  marksStore.clearMarksData();
  clearPaginationData();

  state.dateRange = wrapDate(props.dateRange);

  state.loader = true;
  await updateData(obj.value);

  state.loader = false;
});

onDeactivated(() => {
  marksStore.clearMarksData();
  clearPaginationData();
});
</script>
<style scoped>
table.table-yui-kit {
  border: none;
  margin-top: 0;
  table-layout: fixed;

  & th.table-yui-kit__th,
  td.table-yui-kit__td {
    font-size: 14px;
  }

  & th.table-yui-kit__th {
    padding: 6px;
    word-wrap: break-word;
    overflow: visible;
  }

  & tr.table-yui-kit__tr.table-yui-kit__tr-search:hover {
    --background: var(--white);
  }

  & td.table-yui-kit__td:not(:nth-child(-n + 2)) {
    text-align: left;
  }

  & td.table-yui-kit__td:nth-child(n + 10) {
    text-align: center;
  }
}

table.table-yui-kit {
  width: 100%;

  & th.table-yui-kit__th:first-child {
    width: 33px;
  }

  & th.table-yui-kit__th:nth-child(2) {
    width: 68px;
  }

  & th.table-yui-kit__th:nth-child(3) {
    width: 110px;
  }

  & th.table-yui-kit__th:nth-child(4) {
    width: 170px;
  }

  & th.table-yui-kit__th:nth-child(5) {
    width: 100px;
  }

  & th.table-yui-kit__th:nth-child(6) {
    width: 190px;
  }

  & th.table-yui-kit__th:nth-child(8),
  th.table-yui-kit__th:nth-child(9) {
    width: 240px;
  }

  & th.table-yui-kit__th:last-child {
    width: 60px;
  }
}

table.table-yui-kit
  tr.table-yui-kit__tr.result-work__table-tbody__tr:nth-child(2n) {
  --background: var(--blue15);

  &:hover {
    --background: var(--blue11);
  }
}

table.table-yui-kit thead.table-yui-kit__thead {
  z-index: 1;
}

table.table-yui-kit th.table-yui-kit__th.table-yui-kit__th_no-rounded {
  border-top-left-radius: 0;
  border-top-right-radius: 0;

  &:last-child {
    border-right: 0.5px solid var(--grey13);
  }
}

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

.result-work__table-scroll {
  height: calc(100vh - 301px);
  overflow: scroll;
  display: grid;
  align-content: start;
  padding: 0;
  margin: 0;
}

table.table-yui-kit td.result-work__table-tbody__td-popover {
  & :deep(.popover-yui-kit__wrapper) {
    color: var(--grey4);

    &:hover,
    &.active-yui-kit {
      color: var(--border-blue);
    }
  }
}

tr.table-yui-kit__tr.result-work__table-tr2,
tr.table-yui-kit__tr.result-work__table-tr2:hover {
  color: var(--text-blue);
}

table.table-yui-kit th.table-yui-kit__td-search {
  div.search-yui-kit.table-yui-kit__td-search__input {
    width: 566px !important;
  }
}

table.table-yui-kit td.table-yui-kit__td:first-child {
  overflow: visible;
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

img.result-work-table__image {
  object-fit: contain;
  max-width: 100%;
}

td.result-work__table-helper-time {
    width: 81px;
}

.result-work__table-designation {
  text-align: center;
}

.link {
  cursor: pointer;
  color: var(--blue1);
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
</style>
