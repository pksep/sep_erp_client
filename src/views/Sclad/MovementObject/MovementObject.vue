<template>
  <BasePage
    data-testid="MovementObject"
    class="movement-object"
    id="movement-object"
  >
    <template #title>
      {{ $tt('views.movement.title') }}
    </template>
    <div class="movement-object__filters">
      <ParentFilter
        data-testid="MovementObject-ParentFilter"
        @unmount="unmountParentFilter"
        is-one
      />
      <YCalendar
        data-testid="MovementObject-MovementObject-DatePicterRange"
        is-range
        :range="state.range"
        class="movement-object__calendar"
        @change="unmountDate"
      />
    </div>
    <section class="movement-object__section">
      <YTableNew
        class="movement-object__table"
        @unmount-scroll="callPagination"
        data-testid="MovementObject-MovementObject-Table"
      >
        <template #head>
          <YHeadTableRowNew
            data-testid="MovementObject-MovementObject-TableHeaderRow"
            class="movement-object__table-row"
          >
            <YTableTh
              data-testid="MovementObject-MovementObject-TableHeaderNumber"
              class="movement-object-table__th-number"
            >
              №
            </YTableTh>
            <template
              v-for="item of state.movementTableItems.header"
              :key="item.label"
            >
              <YTableTh
                :class="`${transformToClasses(item.label, ['movement-object', 'table'])}`"
                :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
              >
                {{ $tt(item.label) }}
              </YTableTh>
            </template>
          </YHeadTableRowNew>
        </template>
        <template #body>
          <YTableRowNew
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
            <YTableTd
              :data-testid="`MovementObject-MovementObject-TableCell-CreationDate${hist.id}`"
            >
              {{ getLocalDate(hist.createdAt) }}
            </YTableTd>
            <!-- Дата и время создания -->
            <YTableTd
              class="center"
              @click="openComing(hist.waybill_id)"
              :data-testid="`MovementObject-MovementObject-TableCell-Incoming${hist.id}`"
            >
              <template v-if="hist.coming && hist.coming > 0">
                <span
                  :class="[
                    `movement-object__table__td-coming`,
                    {
                      'text-underline': hist.waybill_id
                    }
                  ]"
                >
                  {{ hist.coming }}
                  <YIcon name="arrow-up" width="16" height="16" />
                </span>
              </template>
              <template v-else> 0 </template>
            </YTableTd>
            <!-- Приход -->
            <YTableTd
              class="movement-object__table__td-consumption center"
              :data-testid="`MovementObject-TableCell-Outgoing${hist.id}`"
            >
              <span
                class="movement-object__table__td-consumption"
                v-if="hist.consumption && hist.consumption > 0"
              >
                {{ hist.consumption }}
                <YIcon name="arrow-down" width="16" height="16" />
              </span>
              <template v-else> 0 </template>
            </YTableTd>
            <!-- Расход -->
            <YTableTd
              class="movement-object__table__td-outgoing center"
              :data-testid="`MovementObject-MovementObject-TableCell-Balance${hist.id}`"
            >
              {{ hist.remainder || 0 }}
            </YTableTd>
            <!-- Остаток -->
            <YTableTd
              :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
            >
              {{ hist.base }}
            </YTableTd>
            <!-- Основание -->
          </YTableRowNew>
        </template>
      </YTableNew>
    </section>
    <ButtonSaveAndCancel
      class="movement-object__buttons"
      data-testid="MovementObject-ButtonsRight"
    >
      <div class="editor-button__right">
        <YButton
          type="primary"
          class="editor-buttons__button"
          disabled
          @click="printPage"
          size="small"
          :data-testid="`MovementObject-ButtonsRight-Print`"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="printer" />
          </template>
          Печать
        </YButton>
      </div>
    </ButtonSaveAndCancel>
    <ModalUpComing
      :open="state.isShowWaybillModal"
      :waybill-id="state.waybillId"
      :data-testid="`MovementObject-MovementObject-ModalUpComing-UpComingModal${state.waybillId}`"
      @unmount-close="unmountCloseWaybillModal"
    />
    <YLoader
      data-testid="MovementObject-MovementObject-Loader-Loading"
      v-if="state.loader"
    />
  </BasePage>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils';
import { reactive, computed, onUnmounted } from 'vue';
import { useMovementObjectStore } from '@/stores/movement-object';
import { movementTableItems } from './movements-items';
import { transformToClasses } from '@/utils/translate';
import { toPascalCase } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { $tt } from '@/utils/translate';
import print from 'print-js';

import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import type { IRangeForDatePicker } from 'sep-yui';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';
import { handleScroll } from '@/utils/pagination';

const movementObjectStore = useMovementObjectStore();
const state = reactive({
  loader: false,
  page: 0,
  data: null,
  isPrint: false,
  date: {
    start: null,
    end: null
  },
  range: {
    start: null,
    end: null
  },
  waybillId: null,
  isShowWaybillModal: false,
  movementObjectsHistoryCount: computed(
    () => movementObjectStore.movementObjectsHistoryCount
  ),
  movementObjectsHistory: computed(
    () => movementObjectStore.movementObjectsHistory
  ),
  movementTableItems
});

const wrapDate = (range: IRangeForDatePicker): void => {
  if (range.start === null) {
    state.date.end = range.end || new Date(8.64e15);
    state.date.start = new Date(0);
    return;
  }
  if (range.end === null) {
    state.date.start = range.start || new Date(0);
    state.date.end = new Date(8.64e15);
    return;
  }
  state.date = range;
};

const unmountDate = async (range: IRangeForDatePicker): Promise<void> => {
  state.range = range;
  wrapDate(state.range);
  await fetchHistory();
};

const clearHistory = (): void => {
  state.page = 0;
  movementObjectStore.clearMovementObjectHistory();
};

const unmountParentFilter = async (data: IParentItems): Promise<void> => {
  if (!data) {
    state.data = null;
    state.range = null;
    clearHistory();
    return;
  }
  state.data = { id: data.id, type: data.type };
  clearHistory();
  await fetchHistory();
};

const fetchHistory = async (): Promise<void> => {
  if (!state.data) return;
  state.loader = true;
  if (state.range.start === null && state.range.end === null) {
    wrapDate(state.date);
  }
  await movementObjectStore.fetchOneObjectHistory({
    parentItems: state.data,
    date: state.date,
    page: state.page
  });
  state.loader = false;
};

const paginationFetch = async (): Promise<any> => {
  state.page++;
  const res = await fetchHistory();
  return res;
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
  print({
    printable: 'movement-object',
    type: 'html',
    targetStyles: ['*'],
    scanStyles: true,
    documentTitle: $tt('views.movement.title'),
    ignoreElements: ['buttons']
  });
};

const unmountCloseWaybillModal = (): void => {
  state.isShowWaybillModal = false;
};

const openComing = (waybillId: number): void => {
  if (!waybillId) return showMessage('', 'Приход не найден', 'w');
  state.waybillId = waybillId;
  state.isShowWaybillModal = true;
};

onUnmounted(() => {
  clearHistory();
});
</script>

<style scoped>
.movement-object {
  display: grid;
  grid-template-columns: min-content;
  gap: 10px;
}

.movement-object__filters {
  display: grid;
  grid-template-columns: 400px 1fr;
  justify-content: start;
  gap: 10px;
  margin-top: -10px;

  & :deep(.select-list-yui-kit) {
    --width: 400px;
  }
}

:deep(.movement-object__buttons.editor-buttons) {
  height: initial;
  padding: 10px;
  margin-bottom: 10px;
  position: static;
  width: inherit;
  & > div {
    height: initial;
  }
}

.movement-object__section {
  padding: 10px;
  background-color: var(--white);
}

.movement-object__table {
  height: calc(100vh - 305px);

  & .table-td {
    --td-vertical-padding: 11px;
  }

  & th {
    height: 66px;
  }

  & th.movement-object-table__th-number {
    width: 65px;
  }

  & th.movement-object-table__th-dateTime {
    width: 300px;
  }

  & th.movement-object-table__th-incoming {
    width: 125px;
  }

  & th.movement-object-table__th-outgoing {
    width: 125px;
  }

  & th.movement-object-table__th-balance {
    width: 125px;
  }

  & th.movement-object-table__th-base {
    width: 400px;
  }
}

span.movement-object__table__td-coming {
  display: inline-flex;
  align-items: center;
  place-content: center;
  text-align: center;
  color: var(--text-green);
  position: relative;

  &.text-underline::after {
    content: '';
    position: absolute;
    bottom: -2px;
    margin-left: auto;
    margin-right: auto;
    width: 100%;
    height: 1px;
    background-color: var(--text-green);
  }
}

span.movement-object__table__td-consumption {
  color: var(--text-red);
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
</style>

<style>
@media print {
  .movement-object {
    rotate: 90deg;
    background-color: #f8f9fd !important;
    -webkit-print-color-adjust: exact; /* Forces background color to print */
    print-color-adjust: exact;
  }
}
</style>
