<template>
  <YTable
    class="result-work-table"
    column-count="18"
    data-testid="ResultWork-TableSection-ScrollTable"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-paginate="unmountPaginate"
    @unmount-scroll="emit('unmount-scroll', $event)"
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
      <col class="result-work__table-tr2__col-quantity" />
      <col class="result-work__table-tr2__col-pre-time" />
      <col class="result-work__table-tr2__col-help-time" />
      <col class="result-work__table-tr2__col-main-time" />
      <col class="result-work__table-tr2__col-pre-time" />
      <col class="result-work__table-tr2__col-help-time" />
      <col class="result-work__table-tr2__col-main-time" />
      <col class="result-work__table-tr2__col-fact-time" />
    </template>

    <template #head>
      <YHeadTableRow data-testid="ResultWork-Thead-Row1">
        <YTableTh
          class="result-work__table-description"
          data-testid="ResultWork-TheadRow1-More"
          data-tour-id="ResultWork-TheadRow1-More"
          rowspan="2"
        />

        <YTableTh
          class="result-work__table-number"
          data-excel-column="number"
          data-testid="ResultWork-TheadRow1-Number"
          data-tour-id="ResultWork-TheadRow1-Number"
          rowspan="2"
          :class="{
            'result-work__table-th_selected':
              props.selectedColumns.has('number')
          }"
        >
          №
        </YTableTh>

        <YTableTh
          v-for="(item, inx) in resultWorkItems.header"
          :key="inx"
          :class="[
            `result-work__table-${item.label}`,
            {
              'result-work__table-th_selected': isResultWorkHeaderSelected(
                item.label
              )
            }
          ]"
          :colspan="item?.colspan"
          :data-excel-column="resultWorkHeaderColumnFields[item.label]"
          :data-testid="`ResultWork-TheadRow1-${toPascalCase(item.label)}`"
          :data-tour-id="`ResultWork-TheadRow1-${toPascalCase(item.label)}`"
          :rowspan="item.rowspan || 1"
        >
          {{ $tt(`resultWork.table.${item.label}`) }}
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="result-work__table-tr2"
        data-testid="ResultWork-Thead-Row2"
      >
        <YTableTh
          v-for="(item, inx) in resultWorkItems.subHeader"
          :key="inx"
          scope="col"
          :class="[
            `result-work__table-${item.label}`,
            {
              'result-work__table-th_selected':
                isResultWorkSubHeaderSelected(inx)
            }
          ]"
          :data-excel-column="resultWorkSubHeaderColumnFields[inx]"
          :data-testid="`ResultWork-TheadRow2-${toPascalCase(item.label)}`"
          :data-tour-id="`ResultWork-TheadRow2-${toPascalCase(item.label)}-${inx}`"
        >
          <AbbreviatedText
            v-if="item.tooltip"
            :full="$tt(`resultWork.table.${item.tooltip?.label}`)"
            :position="item.tooltip?.position"
            :short="$tt(`resultWork.table.${item.label}`)"
          />

          <template v-else>
            {{ $tt(`resultWork.table.${item.label}`) }}
          </template>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="stateNew.searchValue"
        class="table-yui-kit__td-search__input"
        data-tour-id="ResultWork-Table-Search"
        placeholder="Поиск по детали, сборке и изделию"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow
          v-for="row in SKELETON_ROWS_COUNT"
          :key="row"
          class="result-work__tr"
          :data-testid="`ResultWork-TbodyRowSkeleton-${row}`"
        >
          <YTableTd
            v-for="column in RESULT_WORK_TABLE_COLUMNS_COUNT"
            :key="column"
            class="result-work__td"
            :class="{
              center: column === RESULT_WORK_TABLE_IMAGE_COLUMN_INDEX
            }"
            :data-testid="`ResultWork-TbodyRowSkeleton-${row}-Cell-${column}`"
          >
            <YSkeleton
              class="result-work-table__skeleton"
              :class="{
                'result-work-table__skeleton_image':
                  column === RESULT_WORK_TABLE_IMAGE_COLUMN_INDEX
              }"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(mark, idx) of stateNew.items"
          :key="mark.id"
          class="result-work__tr"
          data-testid="ResultWork-TbodyRow"
        >
          <!-- popover -->
          <YTableTd
            class="result-work__table-tbody__td-popover"
            data-testid="ResultWork-TbodyRow-More"
            @click="togglePopover(mark.id, $event)"
            @click.stop
          >
            <div class="result-work__wrapper">
              <YPopover
                tooltip="Примечание"
                :is-show="statePopover.popoverOpen[mark.id]"
                :options="mark.popover"
                @close="closePopover(mark.id)"
              />
            </div>
          </YTableTd>

          <!-- № -->
          <YTableTd class="center" data-testid="ResultWork-TbodyRow-Number">
            <span>{{ idx + 1 }}</span>
          </YTableTd>

          <!-- Табельный номер -->
          <YTableTd class="center" data-testid="ResultWork-TbodyRow-Tabel">
            {{ mark?.user?.tabel || '-' }}
          </YTableTd>

          <!-- Сотрудник -->
          <YTableTd
            v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
            class="link"
            data-testid="ResultWork-TbodyRow-Login"
            @click="handleOpenUserModal(mark?.user?.id)"
          >
            {{ mark?.user?.login || '-' }}
          </YTableTd>

          <!-- Дата -->
          <YTableTd data-testid="ResultWork-TbodyRow-Date">
            {{ getLocalDate(mark.date_build) }}
          </YTableTd>

          <!-- Операция -->
          <YTableTd data-testid="ResultWork-TbodyRow-actionDescription">
            {{ mark.operation?.full_name }}
          </YTableTd>

          <!-- Изображение -->
          <YTableTd class="center" data-testid="ResultWork-TbodyRow-Image">
            <TableImage
              class="result-work__table-image"
              data-testid="ResultWork-TbodyRow-Image"
              :ava-alt="mark.entity?.name || 'Enitity Image'"
              :ava-path="mark.entity?.ava?.path"
            />
          </YTableTd>

          <!-- Тип -->
          <YTableTd data-testid="ResultWork-TbodyRow-Type">
            <div class="result-work__wrapper">
              <YBadges
                type="contrast-blue"
                disabled
                :text="ProductTypeEnum[mark.entityType]"
              />
            </div>
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            v-permission-disabled="
              getCatalogEntityViewPermission(mark.entityType)
            "
            class="link"
            data-testid="ResultWork-TbodyRow-Designation"
            @click.stop="openModalEntity(mark)"
            @dblclick.stop="openModalEntity(mark)"
          >
            {{ mark.entity?.designation || mark.entity?.articl }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-permission-disabled="
              getCatalogEntityViewPermission(mark.entityType)
            "
            class="link"
            data-testid="ResultWork-TbodyRow-Name"
            @click.stop="openModalEntity(mark)"
            @dblclick.stop="openModalEntity(mark)"
          >
            <TableNameCell
              :attention="mark.entity?.attention"
              :description="mark.entity?.description"
              :discontinued="mark.entity?.discontinued"
            >
              {{ mark?.entity?.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Кол-во -->
          <YTableTd
            class="center"
            data-testid="ResultWork-TbodyRow-NumberOrder"
          >
            {{ mark.kol }}
          </YTableTd>

          <!-- Подг.вр., н-ч/мин -->
          <YTableTd class="center" data-testid="ResultWork-TbodyRow-HelperTime">
            {{
              getTimeFromMinute(
                mark.operation_execution_time?.preTime ?? 0,
                true
              )
            }}
          </YTableTd>

          <!-- Всп.вр., н-ч/мин -->
          <YTableTd class="center" data-testid="ResultWork-TbodyRow-HelperTime">
            {{
              getTimeFromMinute(
                mark.operation_execution_time?.helperTime ?? 0,
                true
              )
            }}
          </YTableTd>

          <!-- Маш.вр., н-ч/мин -->
          <YTableTd class="center" data-testid="ResultWork-TbodyRow-MainTime">
            {{
              getTimeFromMinute(
                mark.operation_execution_time?.mainTime ?? 0,
                true
              )
            }}
          </YTableTd>

          <!-- Подг.вр., н-ч/мин -->
          <YTableTd
            class="center"
            data-testid="ResultWork-TbodyRow-preparationTime"
          >
            {{
              getTimeFromMinute(
                mark.operation_execution_time?.preTime ?? 0,
                true
              )
            }}
          </YTableTd>

          <!-- Всп.вр., н-ч/мин -->
          <YTableTd class="center" data-testid="ResultWork-TbodyRow-helperTime">
            {{
              getTimeFromMinute(
                (mark.operation_execution_time?.helperTime ?? 0) * mark.kol,
                true
              )
            }}
          </YTableTd>

          <!-- Маш.вр., н-ч/мин -->
          <YTableTd
            class="center"
            data-testid="ResultWork-TbodyRow-machineTime"
          >
            {{
              getTimeFromMinute(
                (mark.operation_execution_time?.mainTime ?? 0) * mark.kol,
                true
              )
            }}
          </YTableTd>

          <!-- Всего н-ч/ мин -->
          <YTableTd
            class="center result-work__td_all-time"
            data-testid="ResultWork-TbodyRow-allTime"
          >
            {{ getTimeFromMinute(mark.execution_time, true) }}
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-if="isPaginating && !isLoading"
          class="result-work__tr"
          data-testid="ResultWork-TbodyRowPaginationSkeleton"
        >
          <YTableTd
            v-for="column in RESULT_WORK_TABLE_COLUMNS_COUNT"
            :key="column"
            class="result-work__td"
            :class="{
              center: column === RESULT_WORK_TABLE_IMAGE_COLUMN_INDEX
            }"
            :data-testid="`ResultWork-TbodyRowPaginationSkeleton-Cell-${column}`"
          >
            <YSkeleton
              class="result-work-table__skeleton"
              :class="{
                'result-work-table__skeleton_image':
                  column === RESULT_WORK_TABLE_IMAGE_COLUMN_INDEX
              }"
            />
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-if="stateNew.items?.length"
          class="result-work__tr result-work__tr_result"
          data-testid="ResultWork-TbodyRowTotal"
        >
          <YTableTd
            class="result-work__td result-work__td_result"
            colspan="17"
            data-testid="ResultWork-TbodyRowTotal-Result"
            data-tour-id="ResultWork-TbodyRowTotal-Result"
          >
            Итого:
          </YTableTd>

          <YTableTd
            class="result-work__td result-work__td_all-time center"
            data-testid="ResultWork-TbodyRowTotal-AllTime"
            data-tour-id="ResultWork-TbodyRowTotal-Alltime"
          >
            {{ getTimeFromMinute(props.totalTime, true) }}
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalDescription
          :data-testid="`ResultWork-ModalDescription`"
          :open="stateNew.isShowDescriptionModal"
          :parametrs="stateNew.description"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="stateNew.selectEntityId"
          :data-testid="`TableDetal-Modal${ActionEntityTypes.product}`"
          :open="stateNew.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="stateNew.selectEntityId"
          :data-testid="`TableDetal-Modal${ActionEntityTypes.cbed}`"
          :open="stateNew.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="stateNew.selectEntityId"
          :data-testid="`TableDetal-Modal${ActionEntityTypes.detal}`"
          :open="stateNew.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalUserInfo
          :id="stateNew.selectedUserId"
          :open="stateNew.isShowUserModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { defineAsyncComponent, reactive, watch } from 'vue';
import { toPascalCase } from '@/utils';
import { $tt } from '@/utils/translate';

import AbbreviatedText from '@/components/ResultWork/AbbreviatedText.vue';

import { ActionEntityTypes, ModelMarks } from '@pksep/zod-shared';
import type {
  IResultWorkTableEmit,
  IResultWorkTableProps
} from './interfaces/interfaces';
import { getTimeFromMinute } from '@/utils/time';
import TableImage from '@/UI/TableImage.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import usePopover from '@/extensions/popover/use-popover';
import { resultWorkItems } from '@/components/ResultWork/result-work-items';
import { ITableItemPopover } from '@/UI/interfaces/interfaces';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { ProductTypeEnum } from '@/utils/enums';
import {
  EMPLOYEES_VIEW_PERMISSION,
  getCatalogEntityViewPermission
} from '@/utils/permissions/permission-policies';

const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalUserInfo = defineAsyncComponent(
  () => import('../Users/ModalUserInfo.vue')
);

const props = withDefaults(defineProps<IResultWorkTableProps>(), {
  isErrorFetch: false,
  selectedColumns: () => new Set()
});
const emit = defineEmits<IResultWorkTableEmit>();

/**
 * Запрашивает повторную загрузку результатов работ у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами и страницей.
  emit('unmount-refresh');
};

const SKELETON_ROWS_COUNT = 25;
const RESULT_WORK_TABLE_COLUMNS_COUNT = 18;
const RESULT_WORK_TABLE_IMAGE_COLUMN_INDEX = 7;
const resultWorkHeaderColumnFields: Readonly<Record<string, string>> = {
  tabelNumber: 'tabelNumber',
  employee: 'employee',
  date: 'date',
  operation: 'operation',
  allTime: 'allTime'
};
const resultWorkSubHeaderColumnFields = [
  'image',
  'type',
  'designation',
  'name',
  'quantity',
  'oneItemPreTime',
  'oneItemAuxTime',
  'oneItemMachTime',
  'batchPreTime',
  'batchAuxTime',
  'batchMachTime'
] as const;

const isResultWorkHeaderSelected = (label: string): boolean => {
  const column = resultWorkHeaderColumnFields[label];

  return Boolean(column && props.selectedColumns.has(column));
};

const isResultWorkSubHeaderSelected = (index: number): boolean => {
  const column = resultWorkSubHeaderColumnFields[index];

  return Boolean(column && props.selectedColumns.has(column));
};

const { closePopover, togglePopover, state: statePopover } = usePopover();

const stateNew = reactive<{
  items: (ModelMarks & {
    entity?: {
      id: number;
      name: string;
      designation: string;
      articl: string;
      attention: boolean;
      description: string;
      discontinued: boolean;
      ava: {
        path: string;
      };
    };
    entityType?: string;
  } & ITableItemPopover)[];
  searchValue: string;
  description: string;
  selectedUserId: number | null;
  selectEntityId: number | null;
  isShowUserModal: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowDetalModal: boolean;
  isShowDescriptionModal: boolean;
}>({
  items: [],
  searchValue: props.searchValue,
  description: '',
  selectedUserId: null,
  selectEntityId: null,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowDescriptionModal: false,
  isShowUserModal: false
});

const unmountPaginate = (value: boolean): void => {
  emit('unmount-paginate', value);
};

/** Добавляет действия строки без сериализации всех накопленных данных. */
const initItems = (): void => {
  if (!props.items || !Array.isArray(props.items)) return;

  // Вложенные данные здесь только читаются; отдельная копия всей таблицы не нужна.
  stateNew.items = props.items.map(item => {
    const popover: ITableItemPopover = {
      popover: [
        {
          value: 'Примечание',
          function: () => {
            openDescription(item.description);
          }
        }
      ]
    };
    return {
      ...item,
      ...popover
    };
  });
};

watch(
  () => props.searchValue,
  () => {
    stateNew.searchValue = props.searchValue;
  }
);

watch(
  () => props.items,
  () => {
    initItems();
  },
  {
    deep: true,
    immediate: true
  }
);

const openDescription = (description: string): void => {
  stateNew.isShowDescriptionModal = true;
  stateNew.description = description;
};

const handleSearch = async (newValue: string): Promise<void> => {
  emit('unmount-search', newValue);
};

const openModalEntity = (
  mark: ModelMarks & {
    entity?: {
      id: number;
    };
    entityType?: string;
  }
): void => {
  stateNew.selectEntityId = mark?.entity?.id;
  switch (mark.entityType) {
    case ActionEntityTypes.product:
      stateNew.isShowProductModal = true;
      break;

    case ActionEntityTypes.cbed:
      stateNew.isShowCbedModal = true;
      break;

    case ActionEntityTypes.detal:
      stateNew.isShowDetalModal = true;
      break;
  }
};

const unmountCloseModal = (): void => {
  stateNew.selectEntityId = null;
  stateNew.selectedUserId = null;
  stateNew.isShowCbedModal = false;
  stateNew.isShowProductModal = false;
  stateNew.isShowDetalModal = false;
  stateNew.isShowDescriptionModal = false;
  stateNew.isShowUserModal = false;
};

const handleOpenUserModal = (id?: number): void => {
  stateNew.selectedUserId = id;
  stateNew.isShowUserModal = true;
};
</script>
<style scoped>
th.result-work__table-th_selected {
  background-color: var(--table-surface-accent);
}

.result-work__table-tr2,
.result-work__table-tr2:hover {
  color: var(--text-brand);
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

.tooltip-yui-kit__hint {
  z-index: 10 !important;
}

:deep(.tooltip-yui-kit:has(.popover-yui-kit__wrapper.active-yui-kit)) {
  & .tooltip-yui-kit__hint_show {
    display: none;
  }
}

col.result-work__table-tr2__col-image {
  width: 95px;
}

col.result-work__table-tr2__col-type {
  width: 50px;
}

col.result-work__table-tr2__col-designation {
  width: 140px;
}

col.result-work__table-tr2__col-name {
  width: 180px;
}

col.result-work__table-tr2__col-quantity,
col.result-work__table-tr2__col-help-time,
col.result-work__table-tr2__col-main-time,
col.result-work__table-tr2__col-pre-time {
  width: 70px;
}

col.result-work__table-tr2__col-fact-time {
  width: 100px;
}

.result-work__col_time-mark {
  width: 140px;
}
.result-work__col_popover {
  width: 26px;
}

.result-work__col_number {
  width: 40px;
}

.result-work__col_tabel {
  width: 100px;
}

.result-work__col_employes {
  width: 140px;
}

.result-work__col_date {
  width: 80px;
}

.result-work__col_operation {
  width: 100px;
}

.result-work-table {
  height: calc(100vh - 300px);
  --th-vertical-padding: 10px;
  --th-horizontal-padding: 8px;

  & th.result-work__table-image {
    border-left: 0.5px solid var(--border-table);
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

  .table-yui-kit__td-search__input {
    max-width: 590px;
    height: 40px !important;
  }
}

.result-work__table-image {
  --width: 85px;
  --height: 76px;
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

/* Закреплённая ячейка перекрывает прокручиваемый текст, сохраняя цвет строки. */
.result-work__tr {
  background-color: var(--table-surface);
}

.result-work__td_all-time {
  background-color: inherit;
}

.result-work .result-work__tr_result {
  background-color: var(--table-surface-accent);
  height: 40px;
  bottom: 0;
}

.result-work__td_result {
  font-weight: 700;
  font-size: 16;
}

.result-work-table__skeleton {
  min-height: 1lh;
}

.result-work-table__skeleton_image {
  width: 85px;
  height: 76px;
  min-height: 76px;
  margin: 0 auto;
}

.result-work__wrapper {
  display: flex;
  justify-content: center;
}
</style>
