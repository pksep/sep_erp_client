<template>
  <YTable class="executive-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="executive-table__head-row"
        :data-testid="`${dataTestid}-HeadRow1`"
      >
        <YTableTh
          class="executive-table__th executive-table__th_number"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          id="executive-table__th_mark"
          class="executive-table__th executive-table__th_mark"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThMark`"
        >
          Создать отметку
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_type"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThType`"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_image"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThImage`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_designation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_name"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_startTime"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThRequiredTime`"
        >
          Начало работ по операции
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_required-time"
          rowspan="2"
        >
          Дата Требуемой готовности на операцию
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_calculated-date"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThCalculatedDate`"
        >
          Дата планируемой готовности на операцию
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_date-shipment"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThDateShipment`"
        >
          Расчетное время выполнения ч/мин
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_count-by-production-task"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThCountByProductionTask`"
        >
          Кол-во заказанное по ПЗ
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_remaining"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThRemaining`"
        >
          Осталось сделать
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_time-to-prepare"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThTimeToPrepare`"
        >
          Время на изготовление ч/мин
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_operation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThOperation`"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_prev-operation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThPrevOperation`"
        >
          Предыдущая операция
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_current-operation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThCurrentOperation`"
        >
          Текущая операция
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_next-operation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThNextOperation`"
        >
          Следующая операция
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_mark-of-completion"
          colspan="3"
          :data-testid="`${dataTestid}-HeadRow1-ThMarkOfCompletion`"
        >
          Отметки о выполнении
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="executive-table__head-row"
        :data-testid="`${dataTestid}-HeadRow2`"
      >
        <YTableTh
          class="executive-table__th executive-table__th_date-execution"
          :data-testid="`${dataTestid}-HeadRow2-ThDateExecute`"
        >
          Дата исполнения
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_time-execution"
          :data-testid="`${dataTestid}-HeadRow2-ThTimeExecute`"
        >
          Время ч/мин
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_count-complited"
          :data-testid="`${dataTestid}-HeadRow2-ThCountComplited`"
        >
          Кол-во, собрано
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="(item, idx) in items" :key="item.id">
        <YTableRow
          class="executive-table__row"
          :data-testid="`${dataTestid}-Row${item.id}`"
        >
          <!-- № -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${item.id}-Number`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Создать отметку -->

          <YTableTd
            id="executive-table__td_mark"
            class="executive-table__td"
            :data-testid="`${dataTestid}-Row${item.id}-CreateMark`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            <div
              class="executive-table__wrapper"
              :data-testid="`${dataTestid}-Row${item.id}-CreateMark-Wrapper`"
            >
              <YButton
                class="executive-table__button"
                type="ghost"
                :data-testid="`${dataTestid}-Row${item.id}-CreateMark-Button`"
                @click="handleClickCreateMark(item)"
              >
                <YIcon
                  class="executive-table__icon"
                  height="16"
                  name="open-document"
                  width="16"
                  :data-testid="`${dataTestid}-Row${item.id}-CreateMark-Button-Icon`"
                />
              </YButton>
            </div>
          </YTableTd>

          <!-- Тип -->
          <YTableTd
            class="executive-table__td"
            :data-testid="`${dataTestid}-Row${item.id}-Type`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            <div
              class="executive-table__wrapper"
              :data-testid="`${dataTestid}-Row${item.id}-Type-Wrapper`"
            >
              <YBadges
                class="executive-table__badges"
                type="contrast-blue"
                disabled
                :data-testid="`${dataTestid}-Row${item.id}-Type-Badges`"
                :text="item.typeLabel"
              />
            </div>
          </YTableTd>

          <!-- Изображение -->
          <YTableTd
            class="executive-table__td"
            :data-testid="`${dataTestid}-Row${item.id}-Image`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            <div
              class="executive-table__wrapper"
              :data-testid="`${dataTestid}-Row${item.id}-Image-Wrapper`"
            >
              <TableImage
                class="executive-table__table-image"
                :ava-alt="item.name"
                :ava-path="item.image"
                :data-testid="`${dataTestid}-Row${item.id}-Image-TableImage`"
              />
            </div>
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="executive-table__td"
            :data-testid="`${dataTestid}-Row${item.id}-Designation`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="executive-table__td link"
            :data-testid="`${dataTestid}-Row${item.id}-Name`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
            @click.stop="handleClickName(item)"
          >
            <TableNameCell
              :attention="item.attention"
              :data-testid="`${dataTestid}-Row${item.id}-Name-TableNameCell`"
              :description="item?.description"
              :discontinued="item.discontinued"
            >
              {{ item.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Начало работ по операции -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${item.id}-RequiredTime`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{ item?.startTime || '-' }}
          </YTableTd>

          <!-- Дата Требуемой готовности на операцию -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${item.id}-DateShipment`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{
              item.requiredTime
                ? getLocalDateAndTime(item.requiredTime, true)
                : '-'
            }}
          </YTableTd>

          <!-- Дата планируемой готовности на операцию -->
          <YTableTd
            class="executive-table__td center"
            :class="{
              'executive-table__td_danger':
                item.requiredTime && item.calculatedTime
                  ? new Date(item.requiredTime) > new Date(item.calculatedTime)
                  : false
            }"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{
              item.calculatedTime
                ? getLocalDateAndTime(item.calculatedTime, true)
                : '-'
            }}
          </YTableTd>

          <!-- Расчетное время выполнения ч/мин -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${item.id}-DateShipment`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{ item.dateShipment }}
          </YTableTd>

          <!-- Кол-во заказанное по ПЗ -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${item.id}-CountByProductionTask`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{ item.countByProductionTask }}
          </YTableTd>

          <!-- Осталось сделать -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${item.id}-Remaining`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{ item.remaining }}</YTableTd
          >

          <!-- Время на изготовление ч/мин -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${item.id}-TimeToPrepare`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{ item.timeToPrepare }}
          </YTableTd>

          <!-- Операции -->
          <YTableTd
            class="executive-table__td center link"
            :data-testid="`${dataTestid}-Row${item.id}-Operation`"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
            @click="handleClickOperation(item)"
          >
            {{ item.operation }}
          </YTableTd>

          <!-- Предыдущая операция -->
          <TableTdOperation
            class="executive-table__td"
            :count="item?.prevOperation?.total"
            :data-testid="`${dataTestid}-Row${item.id}-PrevOperation`"
            :finished-count="item?.prevOperation?.complited"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{ item.prevOperation.name }}
          </TableTdOperation>

          <!-- Текущая операция -->
          <TableTdOperation
            class="executive-table__td"
            :count="item?.currentOperation?.total"
            :data-testid="`${dataTestid}-Row${item.id}-CurrentOperation`"
            :finished-count="item?.currentOperation?.complited"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{ item.currentOperation.name }}
          </TableTdOperation>

          <!-- Следующая операция -->
          <TableTdOperation
            class="executive-table__td"
            :count="item?.nextOperation?.total"
            :data-testid="`${dataTestid}-Row${item.id}-NextOperation`"
            :finished-count="item?.nextOperation?.complited"
            :rowspan="item.marks?.length ? item.marks.length + 1 : 2"
          >
            {{ item.nextOperation.name }}
          </TableTdOperation>
        </YTableRow>

        <template v-if="item.marks.length">
          <YTableRow
            v-for="(mark, idx) in item.marks"
            :key="idx"
            class="executive-table__row executive-table__row_mark"
            :data-testid="`${dataTestid}-Row${item.id}-Mark${idx}`"
            @click="handleClickMark(item, mark)"
          >
            <!-- Дата исполнения -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Mark${idx}-DateExecution`"
            >
              {{ mark.dateExecution }}
            </YTableTd>

            <!-- Время ч/мин -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Mark${idx}-TimeExecution`"
            >
              {{ mark.timeExecution }}
            </YTableTd>

            <!-- Кол-во, собрано -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Mark${idx}-CountComplited`"
            >
              {{ mark.countComplited }}
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow
          v-else
          class="executive-table__row executive-table__row_mark"
          :data-testid="`${dataTestid}-Row${item.id}-Mark`"
        >
          <!-- Дата исполнения -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${item.id}-Mark-DateExecution`"
          />

          <!-- Время ч/мин -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${item.id}-Mark-TimeExecution`"
          />

          <!-- Кол-во, собрано -->
          <YTableTd
            class="executive-table__td center"
            :data-testid="`${dataTestid}-Row${item.id}-Mark-CountComplited`"
          />
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalDetal`"
          :open="state.isShowDetalModal"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkingOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalOperationPath`"
          :open="state.isShowAssembleOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMark
          :id="state.selectedMarkItem?.id"
          :data-testid="`${dataTestid}-ModalMark`"
          :mark-id="state?.selectedMarkId"
          :open="state?.isShowMarkModal"
          :operation-id="state?.selectedMarkItem?.currentOperation?.id"
          :production-taks-id="state?.selectedMarkItem?.productionTaskId"
          :t-operation-id="
            state?.selectedMarkItem?.currentOperation?.typeOperationId
          "
          :type-izd="state?.selectedMarkItem?.productionOperationType"
          :update="isMarkModalUpdate"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import {
  IExecutiveMark,
  IExecutiveTableItem,
  IExecutiveTableProps
} from '@/components/ProductionTask/interface';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableTdOperation from '@/UI/Table/TableTdOperation.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { IzdType, ProductionOperationType } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'ExecutiveTable'
});

withDefaults(defineProps<IExecutiveTableProps>(), {
  isShowExtensionTime: false
});

const isMarkModalUpdate = computed(() => Boolean(state.selectedMarkId));

const state = reactive<{
  selectedId: number | null;
  selectedType: IzdType | null;
  selectedMarkItem: IExecutiveTableItem | null;
  selectedMarkId: number | null;
  isShowCbedModal: boolean;
  isShowProductModal: boolean;
  isShowDetalModal: boolean;
  isShowMetalloworkingOperationModal: boolean;
  isShowAssembleOperationModal: boolean;
  isShowMarkModal: boolean;
}>({
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowMetalloworkingOperationModal: false,
  isShowAssembleOperationModal: false,
  isShowMarkModal: false,
  selectedMarkItem: null,
  selectedMarkId: null,
  selectedId: null,
  selectedType: null
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowMetalloworkingOperationModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowMarkModal = false;
  state.selectedMarkItem = null;
  state.selectedMarkId = null;
  state.selectedId = null;
  state.selectedType = null;
};

const handleClickName = (item: IExecutiveTableItem): void => {
  state.selectedId = item.entityId;
  state.selectedType = item.type;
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
  }
};

const handleClickOperation = (item: IExecutiveTableItem): void => {
  state.selectedId = item.id;
  if (item.productionOperationType === ProductionOperationType.metalworking) {
    state.isShowMetalloworkingOperationModal = true;
  }

  if (item.productionOperationType === ProductionOperationType.assembly) {
    state.isShowAssembleOperationModal = true;
  }
};

const handleClickCreateMark = (item: IExecutiveTableItem): void => {
  state.selectedMarkItem = item;
  state.isShowMarkModal = true;
};

const handleClickMark = (
  item: IExecutiveTableItem,
  mark: IExecutiveMark
): void => {
  state.selectedMarkId = mark.id;
  handleClickCreateMark(item);
};
</script>

<style scoped>
.executive-table {
  color: var(--text-color);
}
.executive-table__head-row {
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-color);
}

th.executive-table__th {
  height: 30px;
  line-height: 100%;
  --th-horizontal-padding: 5px;
}

.executive-table .executive-table__head-row:nth-child(2) .executive-table__th {
  height: 50px;
  color: var(--primary-color);
}

.executive-table__head-row:first-child .executive-table__th {
  border-bottom: 0.5px solid var(--border-color);
}

.executive-table__head-row:first-child .executive-table__th:last-child {
  border-bottom: 0.5px solid transparent;
}
.executive-table__th_number {
  width: 68px;
}

.executive-table__th_mark {
  width: 80px;
}

.executive-table__th_type {
  width: 60px;
}

.executive-table__th_image,
.executive-table__th_designation,
.executive-table__th_time-to-prepare {
  width: 140px;
}

.executive-table__th_name {
  width: 410px;
}

.executive-table__th_date-shipment,
.executive-table__th_remaining,
.executive-table__th_operation,
.executive-table__th_count-complited,
.executive-table__th_startTime {
  width: 100px;
}

.executive-table__th_count-by-production-task,
.executive-table__th_calculated-date {
  width: 120px;
}

.executive-table__th_prev-operation {
  width: 150px;
}

.executive-table__th_current-operation,
.executive-table__th_next-operation,
.executive-table__th_time-execution {
  width: 130px;
}

.executive-table__th_mark-of-completion {
  width: 340px;
}

.executive-table__th_date-execution,
.executive-table__th_required-time {
  width: 110px;
}

.executive-table__row_mark .executive-table__td:first-child {
  border-left: 0.5px solid var(--border-color);
}

.executive-table__row_mark:nth-child(2) .executive-table__td {
  border-top: 0.5px solid transparent;
}

.executive-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.executive-table__td_danger {
  color: var(--error-dark-color);
}

.executive-table__wrapper {
  display: flex;
  justify-content: center;
}

.executive-table__td-operation {
  background-color: var(--orange-light-color);
}

.executive-table__td-operation_complited {
  background-color: var(--positive-color);
}

.executive-table__td-operation_in-work {
  background-color: var(--primary-pressed-light-color);
}

.executive-table__operation {
  text-align: center;
}

.executive-table__operation-count {
  font-weight: 700;
}

.executive-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.executive-table__icons {
  display: flex;
}
.executive-table__table-image {
  --width: 85px;
  --height: 76px;
}

button.executive-table__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;

  background-color: var(--background-light-color);
  color: var(--primary-color);
}
</style>
