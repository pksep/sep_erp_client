<template>
  <div class="executive-content" :data-testid>
    <YTable
      ref="table"
      class="executive-table"
      :column-count="dynamicCountColumn"
      :data-testid="`${dataTestid}-Table`"
      @unmount-scroll="$emit('unmount-scroll', $event)"
    >
      <template #colspan>
        <!-- drag -->
        <col
          style="width: 50px"
          :data-testid="`${dataTestid}-Table-ColumnDrag`"
        />

        <!-- popover -->
        <col
          style="width: 28px"
          :data-testid="`${dataTestid}-Table-ColumnPopover`"
        />

        <col
          v-for="column in sortedColumnItems"
          :key="column.key"
          :data-testid="`${dataTestid}-Table-Column${column.key}`"
          :style="{ width: `${column.width}px` }"
        />

        <!-- № -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.number)"
          style="width: 38px"
          :data-testid="`${dataTestid}-Table-ColumnNumber`"
        /> -->

        <!-- № ПЗ -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
          style="width: 96px"
          :data-testid="`${dataTestid}-Table-ColumnNumberPZ`"
        /> -->

        <!-- Исполнитель -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.responsibleUserName)"
          style="width: 140px"
          :data-testid="`${dataTestid}-Table-ColumnExecutor`"
        /> -->

        <!-- Дата выполнения -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)"
          style="width: 110px"
          :data-testid="`${dataTestid}-Table-ColumnDate`"
        /> -->

        <!-- Описание -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.description)"
          style="width: 150px"
          :data-testid="`${dataTestid}-Table-ColumnDescription`"
        /> -->

        <!-- Создать отметку -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.createMarkLabel)"
          class="no-print"
          style="width: 80px"
          :data-testid="`${dataTestid}-Table-ColumnCreateMark`"
        /> -->

        <!-- тип -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
          style="width: 60px"
          :data-testid="`${dataTestid}-Table-ColumnType`"
        /> -->

        <!-- Изображение -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.image)"
          style="width: 140px"
          :data-testid="`${dataTestid}-Table-ColumnImage`"
        /> -->

        <!-- Обозначение -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.designation)"
          style="width: 140px"
          :data-testid="`${dataTestid}-Table-ColumnDesignation`"
        /> -->

        <!-- Наименование -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.name)"
          style="width: 200px"
          :data-testid="`${dataTestid}-Table-ColumnName`"
        /> -->

        <!-- Время изг. дефицитных Д/СБ -->
        <!-- <col
          v-if="
            visibleColumns.includes(tablesEnumConfig.deficitChildCreateTime)
          "
          style="width: 150px"
          :data-testid="`${dataTestid}-Table-ColumnTime`"
        /> -->

        <!-- Начало работ по операции -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
          style="width: 100px"
          :data-testid="`${dataTestid}-Table-ColumnStartTime`"
        /> -->

        <!-- Дата требуемой готовности на операцию -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
          style="width: 110px"
          :data-testid="`${dataTestid}-Table-ColumnReadyTime`"
        /> -->

        <!-- Дата планируемой готовности на операцию -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
          style="width: 120px"
          :data-testid="`${dataTestid}-Table-ColumnCalculateDate`"
        /> -->

        <!-- Дельта по времени -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
          style="width: 100px"
          :data-testid="`${dataTestid}-Table-ColumnDeltaTime`"
        /> -->

        <!-- Кол-во заказанное по ПЗ -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
          style="width: 120px"
          :data-testid="`${dataTestid}-Table-ColumnQuantity`"
        /> -->

        <!-- Осталось сделать -->
        <!-- <col
          v-if="
            visibleColumns.includes(tablesEnumConfig.remainingByProductionTask)
          "
          style="width: 100px"
          :data-testid="`${dataTestid}-Table-ColumnQuantityLeft`"
        /> -->

        <!-- Время на изготовление ч/мин  -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
          style="width: 140px"
          :data-testid="`${dataTestid}-Table-ColumnTimePerMinute`"
        /> -->

        <!-- Операции -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
          style="width: 100px"
          :data-testid="`${dataTestid}-Table-ColumnOperations`"
        /> -->

        <!-- Предыдущая операция -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
          style="width: 150px"
          :data-testid="`${dataTestid}-Table-ColumnPreviousOperation`"
        /> -->

        <!-- Текущая операция -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.currentOperation)"
          style="width: 130px"
          :data-testid="`${dataTestid}-Table-ColumnCurrentOperation`"
        /> -->

        <!-- Следующая операция -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
          style="width: 130px"
          :data-testid="`${dataTestid}-Table-ColumnNextOperation`"
        /> -->

        <!-- Дата исполнения -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
          style="width: 110px"
          :data-testid="`${dataTestid}-Table-ColumnExecutorDate`"
        /> -->

        <!-- Время ч/мин -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
          style="width: 130px"
          :data-testid="`${dataTestid}-Table-ColumnTimePerMinute`"
        /> -->

        <!-- Кол-во, собрано -->
        <!-- <col
          v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
          style="width: 100px"
          :data-testid="`${dataTestid}-Table-ColumnQuantity`"
        /> -->
      </template>

      <template #head>
        <YHeadTableRow
          class="executive-table__head-row executive-table__head-row-1"
          :data-testid="`${dataTestid}-Table-HeadRow1`"
        >
          <YTableTh
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Drag"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDrag`"
          />

          <YTableTh
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Popup"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThPopover`"
          />

          <!-- <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.number)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Number"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.number)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThNumberPZ`"
          >
            №
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-NumberPT"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.productionTaskId
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDate`"
          >
            № ПЗ
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.responsibleUserName)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Equipment"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.responsibleUserName
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThExecutor`"
          >
            Исполнитель
          </YTableTh>

          <YTableTh
            v-if="
              visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)
            "
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-DateExecute"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.productionTaskDueDate
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDate`"
          >
            Дата выполнения
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.description)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Description"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.description)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDescription`"
          >
            Описание
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.createMarkLabel)"
            class="executive-table__th no-print"
            data-tour-id="ExecutiveTable-Th-Mark"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.createMarkLabel
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThCreateMark`"
          >
            Создать отметку
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Type"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.entityType)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThType`"
          >
            Тип
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.image)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Image"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.image)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThImage`"
          >
            Изображение
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.designation)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Designation"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.designation)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDesignation`"
          >
            Обозначение
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.name)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Name"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.name)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThName`"
          >
            Наименование
          </YTableTh>

          <YTableTh
            v-if="
              visibleColumns.includes(tablesEnumConfig.deficitChildCreateTime)
            "
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Time"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.deficitChildCreateTime
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThTime`"
          >
            Время изг. дефицитных Д/СБ
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-StartTime"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.startTime)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThTimeStart`"
          >
            Начало работ по операции
          </YTableTh>

          <YTableTh
            v-if="
              visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)
            "
            class="executive-table__th p-5"
            data-tour-id="ExecutiveTable-Th-RequiredTime"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.calculatedCreateTime
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThTimeEnd`"
          >
            Дата требуемой готовности на операцию
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-CalculatedDate"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.calculateNeedsTime
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThCalculatedDate`"
          >
            Дата планируемой готовности на операцию
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-DeltaTime"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.deltaTime)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDeltaTime`"
          >
            Дельта по времени
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-CountByProductionTask"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.orderedByProduction
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThQuantity`"
          >
            Кол-во заказанное по ПЗ
          </YTableTh>

          <YTableTh
            v-if="
              visibleColumns.includes(
                tablesEnumConfig.remainingByProductionTask
              )
            "
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Remaining"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.remainingByProductionTask
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThRemaining`"
          >
            Осталось сделать
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
            class="executive-table__th p-5"
            data-tour-id="ExecutiveTable-Th-TimeToPrepare"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.timeToProduction
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThTimeProduction`"
          >
            Время на изготовление ч/мин
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Operation"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.operationsLength
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThOperations`"
          >
            Операции
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-PrevOperation"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.prevOperation)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThPreviousOperation`"
          >
            Предыдущая операция
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.currentOperation)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-CurrentOperation"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.currentOperation
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThCurrentOperation`"
          >
            Текущая операция
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-NextOperation"
            rowspan="2"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.nextOperation)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThNextOperation`"
          >
            Следующая операция
          </YTableTh> -->

          <template v-for="column in sortedColumnItems" :key="column.key">
            <YTableTh
              v-if="!markColumns.includes(column.key)"
              class="executive-table__th"
              :class="{ 'selected-th': selectedColumns.has(column.key) }"
              :rowspan="2"
            >
              {{ column.headerLabel() }}
            </YTableTh>
          </template>

          <YTableTh
            v-if="
              visibleColumns.includes(tablesEnumConfig.totalTimePerItem) ||
              visibleColumns.includes(tablesEnumConfig.totalTime) ||
              visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
            "
            class="executive-table__th"
            :class="{
              'selected-th':
                selectedColumns.has(tablesEnumConfig.totalTimePerItem) ||
                selectedColumns.has(tablesEnumConfig.totalTime) ||
                selectedColumns.has(tablesEnumConfig.totalRemainingTime)
            }"
            :colspan="markCountColumn"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThMarks`"
          >
            Отметки о выполнении
          </YTableTh>
        </YHeadTableRow>

        <YHeadTableRow
          class="executive-table__head-row executive-table__head-row-2"
          :data-testid="`${dataTestid}-Table-HeadRow2`"
        >
          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-DateExecuteMark"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.totalTimePerItem
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow2-ThDateExecute`"
          >
            Дата исполнения
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-TimeExecuteMark"
            style="padding-inline: 40px"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.totalTime)
            }"
            :data-testid="`${dataTestid}-Table-HeadRow2-ThTimeExecute`"
          >
            Время ч/мин
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-CountComplitedMark"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.totalRemainingTime
              )
            }"
            :data-testid="`${dataTestid}-Table-HeadRow2-ThQuantity`"
          >
            Кол-во, собрано
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          v-model="state.searchValue"
          class="executive-table__search"
          data-tour-id="ExecutiveTable-Search"
          placeholder="Поиск по обозначению и наименованию"
          show-history
          :data-testid="`${dataTestid}-Table-Search`"
          @choosed="handleSearch"
          @enter="handleSearch"
        />
      </template>

      <template #body>
        <Draggable
          v-model="state.positions"
          class="table-yui-kit__body"
          group="positions"
          handle=".drag-handle_active"
          item-key="operationPositionId"
          style="display: contents"
          tag="tbody"
          :data-testid="`${dataTestid}-Tbody`"
          @change="handleChangeOrder"
        >
          <template #item="{ element: position, index: pIdx }">
            <YTableRow
              class="executive-table__row"
              is-observed
              :data-testid="`${dataTestid}-Tbody-Row${pIdx}`"
              :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
            >
              <template #default>
                <!-- drag -->
                <YTableTd
                  class="executive-table__td drag-handle"
                  :class="{
                    'drag-handle_active':
                      position.type !== IzdType.detal &&
                      position?.currentOperation?.typeOperationId !== 26
                  }"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDrag`"
                >
                  <div
                    class="center_block"
                    style="height: 100%"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDrag-Div`"
                  >
                    <YIcon
                      name="move"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDrag-Div-IconMove`"
                    />
                  </div>
                </YTableTd>

                <!-- Popopover -->
                <YTableTd
                  class="executive-table__td center"
                  :data-testid="`${dataTestid}-Row${position.id}-Popover`"
                  @click.stop="
                    togglePopover(position.operationPositionId, $event)
                  "
                >
                  <div
                    class="executive-table__wrapper"
                    :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
                  >
                    <YPopover
                      class="executive-table__popover"
                      :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
                      :is-show="
                        statePopover.popoverOpen[position.operationPositionId]
                      "
                      :options="[
                        {
                          value: 'Список заказов',
                          function: () => {
                            openShipmentsModal(position);
                          }
                        },

                        {
                          value: 'ПЗ по родителям',
                          function: () => {
                            openModalPTByParents(position);
                          }
                        }
                      ]"
                      @click.stop="
                        togglePopover(position.operationPositionId, $event)
                      "
                      @close="closePopover"
                    />
                  </div>
                </YTableTd>

                <template
                  v-for="column in sortedColumnItemsBody"
                  :key="column.key"
                >
                  <component :is="column.render({ position, pIdx })" />
                </template>

                <!-- № -->
                <!-- <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.number)"
                  class="executive-table__td center"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdNumber`"
                >
                  {{ pIdx + 1 }}
                </YTableTd> -->

                <!-- № ПЗ -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.productionTaskId)
                  "
                  class="executive-table__td center"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdNumberTask`"
                >
                  {{ position.numberTask }}
                </YTableTd> -->

                <!-- Исполнитель -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.responsibleUserName
                    )
                  "
                  class="executive-table__td"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdResponsible`"
                >
                  <YBaseFilter
                    class="executive-table__equipment-filter"
                    is-search
                    is-use-anchor
                    :data-testid="`${dataTestid}-Main-Info-Executer-Filter`"
                    :options="
                      stateUsers.optionsByTypeOperationId[
                        position.currentOperation.typeOperationId
                      ] || []
                    "
                    @change="
                      (id: string) =>
                        unmountChangeUser(id, position.operationPositionId)
                    "
                    @unmount-open.once="
                      handleLoadOptionsUsers(
                        position.currentOperation.typeOperationId
                      )
                    "
                  >
                    <template #body="slotBodyProps">
                      <div
                        v-if="!!position.responsibleUser?.login"
                        class="executive-table__executer-wrapper"
                        :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Wrapper`"
                      >
                        <div
                          class="executive-table__executer link"
                          :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Executer`"
                          @click="
                            handleClickOnUser(position.responsibleUser?.id)
                          "
                        >
                          {{ position.responsibleUser?.login }}
                        </div>

                        <YButton
                          v-if="!!position.responsibleUser?.login"
                          class="executive-table__executer-button"
                          size="little"
                          type="secondary"
                          :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Reset`"
                          @click="
                            () => {
                              slotBodyProps.closeOpenList();
                            }
                          "
                        >
                          <YIcon
                            class="executive-table__executer-icon"
                            height="16"
                            name="reset"
                            width="16"
                            :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Reset-Icon`"
                          />
                        </YButton>
                      </div>

                      <div
                        v-else
                        class="executive-table__executer-empty"
                        :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Empty`"
                      >
                        <YButton
                          class="executive-table__executer-button"
                          size="little"
                          type="secondary"
                          :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Empty-Button`"
                          @click="slotBodyProps.closeOpenList"
                        >
                          Выбрать
                        </YButton>
                      </div>
                    </template>
                  </YBaseFilter>
                </YTableTd> -->

                <!-- Дата выполнения -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.productionTaskDueDate
                    )
                  "
                  class="executive-table__td center"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDateExecute`"
                >
                  {{ position.dateExecution }}
                </YTableTd> -->

                <!-- Описание -->
                <!-- <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.description)"
                  class="executive-table__td"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDescription`"
                >
                  {{ position.productionTaskDescription }}
                </YTableTd> -->

                <!-- Создать отметку -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.createMarkLabel)
                  "
                  id="executive-table__td_mark"
                  class="executive-table__td no-print"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMark`"
                >
                  <div
                    class="center_block"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMark-Div`"
                  >
                    <YButton
                      class="executive-table__button"
                      type="ghost"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMark-Div-Button`"
                      @click="handleClickCreateMark(position)"
                    >
                      <YIcon
                        class="executive-table__icon"
                        height="16"
                        name="open-document"
                        width="16"
                        :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMark-Div-Button-Icon`"
                      />
                    </YButton>
                  </div>
                </YTableTd> -->

                <!-- Тип -->
                <!-- <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
                  class="executive-table__td"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdType`"
                >
                  <div
                    class="center_block"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdType-Div`"
                  >
                    <YBadges
                      class="executive-table__badges"
                      type="contrast-blue"
                      disabled
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdType-Div-Badges`"
                      :text="position.typeLabel"
                    />
                  </div>
                </YTableTd> -->

                <!-- Изображение -->
                <!-- <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.image)"
                  class="executive-table__td"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdImage`"
                >
                  <TableImage
                    class="executive-table__table-image"
                    :ava-alt="position.name"
                    :ava-path="position.image"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdImage-TableImage`"
                    :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
                  />
                </YTableTd> -->

                <!-- Обозначение -->
                <!-- <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.designation)"
                  class="executive-table__td"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDesignation`"
                >
                  {{ position.designation }}
                </YTableTd> -->

                <!-- Наименование -->
                <!-- <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.name)"
                  class="executive-table__td link"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdName`"
                  @click.stop="handleClickName(position)"
                >
                  <TableNameCell
                    :attention="position.attention"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdName-TableNameCell`"
                    :description="position.description"
                    :discontinued="position.discontinued"
                  >
                    {{ position.name }}
                  </TableNameCell>
                </YTableTd> -->

                <!-- Время изг. дефицитных Д/СБ -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.deficitChildCreateTime
                    )
                  "
                  class="executive-table__td center"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdTimeFabrication`"
                >
                  {{ getTimeFromMinute(position.fabricationTime) }}
                </YTableTd> -->

                <!-- Начало работ по операции -->
                <!-- <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
                  class="executive-table__td center"
                  :class="[
                    getStartTimeClass(
                      position.startTime,
                      position.firstPlanReadyDate
                    )
                  ]"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdStartTime`"
                >
                  {{ position.startTime }}

                  <TableTimeAttentionIcon
                    v-if="
                      getCheckOverlayStartTime(
                        position.startTime,
                        position.firstPlanReadyDate
                      ) || getCheckLateStartTime(position.startTime)
                    "
                    class="executive-table__icon_time"
                    :tooltip="
                      getDateTooltip([
                        [
                          getCheckOverlayStartTime(
                            position.startTime,
                            position.firstPlanReadyDate
                          ),
                          DateAlertMessage.earlyStartTimeOperation
                        ],
                        [
                          getCheckLateStartTime(position.startTime),
                          DateAlertMessage.earlyStartTime
                        ]
                      ])
                    "
                  />
                </YTableTd> -->

                <!-- Дата требуемой готовности на операцию -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.calculatedCreateTime
                    )
                  "
                  class="executive-table__td center"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdRequiredTime`"
                >
                  {{
                    position.calculatedTime
                      ? getLocalDateAndTime(position.calculatedTime, true)
                      : '-'
                  }}
                </YTableTd> -->

                <!-- Дата планируемой готовности на операцию -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)
                  "
                  class="executive-table__td center"
                  :class="{
                    'executive-table__td_danger': getAlertDateClass(
                      position.requiredTime,
                      position.calculatedTime
                    ),
                    color_red: getAlertIsNotExistMainTime(position.operationArr)
                  }"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdCalculatedTime`"
                >
                  {{
                    position.requiredTime
                      ? getLocalDateAndTime(position.requiredTime, true)
                      : '-'
                  }}

                  <TableTimeAttentionIcon
                    v-if="
                      getAlertDateClass(
                        position.requiredTime,
                        position.calculatedTime
                      )
                    "
                    class="executive-table__icon_time"
                    :tooltip="
                      getDateTooltip([
                        [
                          getAlertDateClass(
                            position.requiredTime,
                            position.calculatedTime
                          ),
                          DateAlertMessage.latePlaned
                        ]
                      ])
                    "
                  />

                  <TableIsNotExistTimeIcon
                    v-if="getAlertIsNotExistMainTime(position.operationArr)"
                    class="executive-table__icon executive-table__icon_not-exist"
                  />
                </YTableTd> -->

                <!-- Дельта по времени -->
                <!-- <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
                  class="executive-table__td center"
                  :class="{
                    color_red: +getTimeHoursFromMinutes(position?.deltaTime) < 0
                  }"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDeltaTime`"
                >
                  {{ getTimeHoursFromMinutes(position?.deltaTime) }}
                </YTableTd> -->

                <!-- Кол-во заказанное по ПЗ -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.orderedByProduction
                    )
                  "
                  class="executive-table__td center"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdCountByProductionTask`"
                >
                  {{ position?.countByProductionTask || '-' }}
                </YTableTd> -->

                <!-- Осталось сделать -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.remainingByProductionTask
                    )
                  "
                  class="executive-table__td center"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdRemaining`"
                >
                  {{ position.remaining }}
                </YTableTd> -->

                <!-- Время на изготовление ч/мин -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.timeToProduction)
                  "
                  class="executive-table__td center"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdTimeFabricationMinute`"
                >
                  {{ getTimeFromMinute(position.createTimeMax) }}
                </YTableTd> -->

                <!-- Операции -->
                <!-- <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.operationsLength)
                  "
                  class="executive-table__td center link"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdOperation`"
                  @click="handleClickOperation(position)"
                >
                  {{ position.operation }}
                </YTableTd> -->

                <!-- <TableTdOperationExtension
                  v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
                  :id="position?.prevOperation?.id"
                  class="executive-table__td executive-table__td-operation"
                  :count="position.prevOperation?.total"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-PrevOperation`"
                  :date-execute="position?.prevOperation?.dateExecute"
                  :execution-time="position?.prevOperation?.executionTime"
                  :finished-count="position.prevOperation?.complited"
                  :is-correct-date="position?.prevOperation?.isCorrectDate"
                  :is-show-material-info="
                    position.type === IzdType.detal &&
                    position?.prevOperation?.id ===
                      position?.operationArr[0]?.id
                  "
                  :main-time="position?.prevOperation?.mainTime"
                  @unmount-click="
                    operationId =>
                      handleClickOnOperationCell(
                        operationId,
                        position.productionTaskId,
                        position.id,
                        StockOrderType.ass,
                        position.countByProductionTask
                      )
                  "
                >
                  {{ position.prevOperation.name }}
                </TableTdOperationExtension>

                <TableTdOperationExtension
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.currentOperation)
                  "
                  :id="position?.currentOperation?.id"
                  class="executive-table__td executive-table__td-operation"
                  :count="position.currentOperation?.total"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-CurrentOperation`"
                  :date-execute="position?.currentOperation?.dateExecute"
                  :execution-time="position?.currentOperation?.executionTime"
                  :finished-count="position.currentOperation?.complited"
                  :is-correct-date="position?.currentOperation?.isCorrectDate"
                  :is-show-material-info="
                    position.type === IzdType.detal &&
                    position?.currentOperation?.id ===
                      position?.operationArr[0]?.id
                  "
                  :main-time="position?.currentOperation?.mainTime"
                  @unmount-click="
                    operationId =>
                      handleClickOnOperationCell(
                        operationId,
                        position.productionTaskId,
                        position.id,
                        StockOrderType.ass,
                        position.countByProductionTask
                      )
                  "
                >
                  {{ position.currentOperation.name }}
                </TableTdOperationExtension>

                <TableTdOperationExtension
                  v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
                  :id="position?.nextOperation?.id"
                  class="executive-table__td executive-table__td-operation"
                  :count="position.nextOperation?.total"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-NextOperation`"
                  :date-execute="position.nextOperation?.dateExecute"
                  :execution-time="position?.nextOperation?.executionTime"
                  :finished-count="position.nextOperation?.complited"
                  :is-correct-date="position?.nextOperation?.isCorrectDate"
                  :main-time="position?.nextOperation?.mainTime"
                  @unmount-click="
                    operationId =>
                      handleClickOnOperationCell(
                        operationId,
                        position.productionTaskId,
                        position.id,
                        StockOrderType.ass,
                        position.countByProductionTask
                      )
                  "
                >
                  {{ position.nextOperation.name }}
                </TableTdOperationExtension> -->

                <!-- marks -->
                <!-- <YTableTd
                  v-if="markCountColumn"
                  class="executive-table__td center p-0"
                  :colspan="markCountColumn"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks`"
                >
                  <div
                    v-if="position.marks.length"
                    class="marks"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div`"
                  >
                    <div
                      v-for="(mark, idx) in position.marks"
                      :key="idx"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Mark${mark.id}`"
                      @click="handleClickMark(position, mark)"
                    >
                      <div
                        v-if="
                          visibleColumns.includes(
                            tablesEnumConfig.totalTimePerItem
                          )
                        "
                        class="center_block executive-content__date-execution-mark"
                        :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Mark${mark.id}-DateExecute`"
                      >
                        {{ mark.dateExecution }}
                      </div>

                      <div
                        v-if="
                          visibleColumns.includes(tablesEnumConfig.totalTime)
                        "
                        class="center_block executive-content__time-mark"
                        :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Mark${mark.id}-TimeExecute`"
                      >
                        {{ mark.timeExecution }}
                      </div>

                      <div
                        v-if="
                          visibleColumns.includes(
                            tablesEnumConfig.totalRemainingTime
                          )
                        "
                        class="center_block executive-content__complited-mark"
                        :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Mark${mark.id}-CountComplited`"
                      >
                        {{ mark.countComplited }}
                      </div>
                    </div>
                  </div>

                  <div
                    v-else
                    class="marks"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div`"
                  >
                    <div
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Empty`"
                    >
                      <div
                        v-if="
                          visibleColumns.includes(
                            tablesEnumConfig.totalTimePerItem
                          )
                        "
                        class="center_block executive-content__date-execution-mark"
                        :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Empty-DateExecute`"
                      >
                        -
                      </div>

                      <div
                        v-if="
                          visibleColumns.includes(tablesEnumConfig.totalTime)
                        "
                        class="center_block executive-content__time-mark"
                        :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Empty-TimeExecute`"
                      >
                        -
                      </div>

                      <div
                        v-if="
                          visibleColumns.includes(
                            tablesEnumConfig.totalRemainingTime
                          )
                        "
                        class="center_block executive-content__complited-mark"
                        :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Empty-CountComplited`"
                      >
                        -
                      </div>
                    </div>
                  </div>
                </YTableTd> -->
              </template>

              <template #skeleton>
                <!-- Drag -->
                <YTableTd class="executive-table__td no-print">
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- popover -->
                <YTableTd class="executive-table__td no-print">
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- № -->
                <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.number)"
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- № ПЗ -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.productionTaskId)
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Исполнитель -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.responsibleUserName
                    )
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Дата выполнения -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.productionTaskDueDate
                    )
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Описание -->
                <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.description)"
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Создать отметку -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.createMarkLabel)
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Тип -->
                <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Изображение -->
                <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.image)"
                  class="executive-table__td no-print"
                >
                  <YSkeleton
                    class="executive-table__skeleton executive-table__skeleton_image"
                  />
                </YTableTd>

                <!-- Обозначение -->
                <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.designation)"
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Наименование -->
                <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.name)"
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Время изг. дефицитных Д/СБ -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.deficitChildCreateTime
                    )
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Начало работ по операции -->
                <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Дата требуемой готовности на операцию -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.calculatedCreateTime
                    )
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Дата планируемой готовности на операцию -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Дельта по времени -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.createMarkLabel)
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Кол-во заказанное по ПЗ -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.orderedByProduction
                    )
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Осталось сделать -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(
                      tablesEnumConfig.remainingByProductionTask
                    )
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Время на изготовление ч/мин -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.timeToProduction)
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Операции -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.operationsLength)
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Предыдущая операция -->
                <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
                  class="executive-table__td no-print executive-table__td_operation"
                >
                  <YSkeleton
                    class="executive-table__skeleton executive-table__skeleton_operation"
                  />
                </YTableTd>

                <!-- Текущая операция -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.currentOperation)
                  "
                  class="executive-table__td no-print executive-table__td_operation"
                >
                  <YSkeleton
                    class="executive-table__skeleton executive-table__skeleton_operation"
                  />
                </YTableTd>

                <!-- Следующая операция -->
                <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
                  class="executive-table__td no-print executive-table__td_operation"
                >
                  <YSkeleton
                    class="executive-table__skeleton executive-table__skeleton_operation"
                  />
                </YTableTd>

                <!-- Дата исполнения -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.totalTimePerItem)
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Время ч/мин -->
                <YTableTd
                  v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <!-- Кол-во, собрано -->
                <YTableTd
                  v-if="
                    visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
                  "
                  class="executive-table__td no-print"
                >
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>
              </template>
            </YTableRow>
          </template>
        </Draggable>

        <YTableRow
          v-if="positions.length"
          class="executive-table__row executive-table__row_result no-print"
        >
          <YTableTd
            class="executive-table__td executive-table__td_bold"
            :colspan="mainCountColumn"
          >
            Итого:
          </YTableTd>

          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.deficitChildCreateTime)
            "
            class="executive-table__td center"
          >
            {{ getTimeFromMinute(totalInfo?.deficitTime || 0) }}
          </YTableTd>

          <YTableTd
            v-if="
              visibleColumns.includes(
                tablesEnumConfig.deficitChildCreateTime
              ) && isCountColumnsExist
            "
            class="executive-table__td"
            :colspan="betweenCountColumn"
          />

          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
            class="executive-table__td center"
          >
            {{ totalInfo?.remainingForPt || 0 }}
          </YTableTd>

          <YTableTd
            v-if="
              visibleColumns.includes(
                tablesEnumConfig.remainingByProductionTask
              )
            "
            class="executive-table__td center"
          >
            {{ totalInfo?.remaining || 0 }}
          </YTableTd>

          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
            class="executive-table__td center"
          >
            {{ getTimeFromMinute(totalInfo?.timeToPrepare || 0) }}
          </YTableTd>

          <YTableTd
            v-if="
              visibleColumns.includes(
                tablesEnumConfig.deficitChildCreateTime
              ) || isCountColumnsExist
            "
            class="executive-table__td"
            :colspan="afterCountColumn"
          />
        </YTableRow>
      </template>
    </YTable>
  </div>
  <YButton
    id="task-by-user-print"
    class="task-by-user__button"
    data-tour-id="TaskByUser-PrintButton"
    size="small"
    :data-testid="`${dataTestid}-PrintButton`"
    @click="handlePrint"
  >
    <template #left-icon>
      <YIcon
        class="task-by-user__icon"
        height="16"
        name="printer"
        width="16"
        :data-testid="`${dataTestid}-PrintButton-Icon`"
      />
    </template>

    <template #default> Печать </template>
  </YButton>

  <!-- Modals -->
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
      v-if="state.isShowDetalModal"
      :id="state.selectedId"
      :key="state.keyModal"
      :data-testid="`${dataTestid}-ModalDetal`"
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
      :data-testid="`${dataTestid}-ModalOperationPathAssemble`"
      :open="state.isShowAssembleOperationModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalShipmentsToIzed
      :id="state.selectedId"
      :open="state.isShowOrdersModal"
      :type="state.selectedType"
      @unmount-close="unmountCloseModal"
    />

    <ModalMark
      :id="state?.selectedMarkItem?.id"
      :data-testid="`${dataTestid}-ModalMark`"
      :mark-id="state?.selectedMarkId"
      :open="state?.isShowMarkModal"
      :operation-id="state?.selectedMarkItem?.currentOperation?.id"
      :production-taks-id="state?.selectedMarkItem?.productionTaskId"
      :t-operation-id="
        state?.selectedMarkItem?.currentOperation?.typeOperationId
      "
      :type-izd="state?.selectedMarkItem?.productionOperationType"
      :update="!!state?.selectedMarkId"
      @close="unmountCloseModal"
    />

    <ModalOperationByPt
      :entity-id="state.selectedEntityId"
      :entity-type="state.selecteEntityType"
      :open="state.isShowOperationByPtModal"
      :operation-id="state.selectedId"
      :production-task-id="state.selectProductionTaskId"
      @unmount-close="unmountCloseModal"
    />

    <ModalProductionTaskByParents
      :id="state.selectedEntityId"
      :open="state.isShowPTByParentModal"
      :type="state.selectedType"
      @unmount-close="unmountCloseModal"
    />

    <ModalUserInfo
      :id="state.selectedId"
      :open="state.isShowUserModal"
      @unmount-close="unmountCloseModal"
    />
  </Teleport>
</template>

<script setup lang="ts">
import {
  IExecutiveContentEmit,
  IExecutiveContentItem,
  IExecutiveContentProps,
  IExecutiveMark
} from '@/components/ProductionTask/interface';
import { computed, h, reactive, useTemplateRef, watch } from 'vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import TableImage from '@/UI/TableImage.vue';
import {
  IzdType,
  ProductionOperationType,
  productionTaskByUserTableConfig,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import printJS from 'print-js';
import Draggable from 'vuedraggable';
import { getTimeFromMinute } from '@/utils/time';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import usePopover from '@/extensions/popover/use-popover';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import ModalOperationByPt from '@/components/ProductionTask/ModalOperationByPt.vue';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import ModalProductionTaskByParents from '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import getStartTimeClass, {
  getCheckLateStartTime,
  getCheckOverlayStartTime
} from '@/utils/date/get-start-time-class';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';
import useUsersFilter from '@/extensions/users/use-users-filter';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import { ITableSortItem } from '@/UI/interfaces/interfaces';
import {
  Badges,
  BadgesTypeEnum,
  BaseFilter,
  Button,
  ButtonTypeEnum,
  Icon,
  IconNameEnum,
  SizesEnum,
  Table,
  TableTd
} from '@pksep/yui';

defineOptions({ name: 'ExecutiveContent' });
const emit = defineEmits<IExecutiveContentEmit>();

const { closePopover, togglePopover, state: statePopover } = usePopover();

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const { loadUsersForFilter, state: stateUsers, getUserById } = useUsersFilter();

const props = withDefaults(defineProps<IExecutiveContentProps>(), {
  dataTestid: 'ExecutiveContent',
  searchValue: '',
  sortArr: () => [
    tablesEnumConfig.number,
    tablesEnumConfig.productionTaskId,
    tablesEnumConfig.responsibleUserName,
    tablesEnumConfig.productionTaskDueDate,
    tablesEnumConfig.description,
    tablesEnumConfig.createMarkLabel,
    tablesEnumConfig.entityType,
    tablesEnumConfig.image,
    tablesEnumConfig.designation,
    tablesEnumConfig.name,
    tablesEnumConfig.deficitChildCreateTime,
    tablesEnumConfig.startTime,
    tablesEnumConfig.calculatedCreateTime,
    tablesEnumConfig.calculateNeedsTime,
    tablesEnumConfig.createMarkLabel,
    tablesEnumConfig.orderedByProduction,
    tablesEnumConfig.remainingByProductionTask,
    tablesEnumConfig.timeToProduction,
    tablesEnumConfig.operationsLength,
    tablesEnumConfig.prevOperation,
    tablesEnumConfig.currentOperation,
    tablesEnumConfig.nextOperation,
    tablesEnumConfig.totalTimePerItem,
    tablesEnumConfig.totalTime,
    tablesEnumConfig.totalRemainingTime
  ]
});

const state = reactive({
  positions: JSON.parse(JSON.stringify(props.positions)),
  oldPositions: JSON.parse(JSON.stringify(props.positions)),
  selectedId: null,
  selectedType: null,
  selectedEntityId: null,
  selecteEntityType: null,
  selectProductionTaskId: null,
  selectedMarkItem: null,
  selectedMarkId: null,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowMetalloworkingOperationModal: false,
  isShowAssembleOperationModal: false,
  isShowPTByParentModal: false,
  isShowUserModal: false,
  isShowOrdersModal: false,
  isShowMarkModal: false,
  isShowOperationByPtModal: false,
  keyModal: 0,
  searchValue: props.searchValue
});

const markColumns = [
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
];

const beforeTimePrepareColumns = [
  tablesEnumConfig.number,
  tablesEnumConfig.productionTaskId,
  tablesEnumConfig.responsibleUserName,
  tablesEnumConfig.productionTaskDueDate,
  tablesEnumConfig.description,
  tablesEnumConfig.createMarkLabel,
  tablesEnumConfig.entityType,
  tablesEnumConfig.image,
  tablesEnumConfig.designation,
  tablesEnumConfig.name
];

const afterTimePrepareColumns = [
  tablesEnumConfig.startTime,
  tablesEnumConfig.calculatedCreateTime,
  tablesEnumConfig.calculateNeedsTime,
  tablesEnumConfig.deltaTime
];

const operationsColumns = [
  tablesEnumConfig.operationsLength,
  tablesEnumConfig.prevOperation,
  tablesEnumConfig.currentOperation,
  tablesEnumConfig.nextOperation
];

const markCountColumn = computed(() => {
  return markColumns.filter(item => visibleColumns.value.includes(item)).length;
});

const dynamicCountColumn = computed<number>(() => {
  let count = visibleColumns.value.length;

  count += 2;

  return count;
});

const isCountColumnsExist = computed(
  () =>
    visibleColumns.value.includes(tablesEnumConfig.orderedByProduction) ||
    visibleColumns.value.includes(tablesEnumConfig.remainingByProductionTask) ||
    visibleColumns.value.includes(tablesEnumConfig.timeToProduction)
);

const betweenCountColumn = computed(() => {
  let count = 0;

  visibleColumns.value.forEach(item => {
    if (afterTimePrepareColumns.includes(item)) count++;
  });

  return count;
});

const mainCountColumn = computed(() => {
  let count = dynamicCountColumn.value;

  if (
    visibleColumns.value.includes(tablesEnumConfig.deficitChildCreateTime) ||
    isCountColumnsExist.value
  ) {
    count = 2;

    visibleColumns.value.forEach(item => {
      if (beforeTimePrepareColumns.includes(item)) {
        count++;
      }
    });
    if (
      !visibleColumns.value.includes(tablesEnumConfig.deficitChildCreateTime)
    ) {
      if (isCountColumnsExist.value) {
        count += betweenCountColumn.value;
      }
    }
  }

  return count;
});

const afterCountColumn = computed(() => {
  let count = 0;

  visibleColumns.value.forEach(item => {
    if (operationsColumns.includes(item)) count++;
  });

  count += markCountColumn.value;

  return count;
});

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.production_task_by_user
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || productionTaskByUserTableConfig
);

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

/**
 * Рендерит ячейку с наименованием через функциональные слоты Vue.
 *
 * @param data - Данные строки таблицы для построения ячейки.
 */
function renderNameCell(data: {
  position: IExecutiveContentItem;
  pIdx: number;
}) {
  // Останавливаем всплытие клика, чтобы открывалась только карточка позиции.
  const handleClick = (event: Event): void => {
    // Блокируем обработчики родительской строки таблицы.
    event.stopPropagation();

    // Открываем модальное окно сущности по наименованию.
    handleClickName(data.position);
  };

  return h(
    TableTd,
    {
      onClick: handleClick
    },
    {
      default: () =>
        h(
          TableNameCell,
          {
            attention: data.position.attention,
            description: data.position.description,
            discontinued: data.position.discontinued,
            dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdName-TableNameCell`
          },
          {
            default: () => data.position.name
          }
        )
    }
  );
}

const visibleItems = computed<ITableSortItem<tablesEnumConfig>[]>(() => {
  const visibleItems: ITableSortItem<tablesEnumConfig>[] = [];

  const marksRender = (data: {
    position: IExecutiveContentItem;
    pIdx: number;
  }) =>
    h(
      TableTd,
      {
        colspan: markCountColumn.value,
        class: 'executive-table__td center p-0',
        dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks`
      },

      {
        default: () =>
          data.position.marks.length
            ? h(
                'div',
                {
                  class: 'marks',
                  dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div`
                },
                data.position.marks.map((mark, idx) => {
                  const marksCell = [];

                  if (
                    visibleColumns.value.includes(
                      tablesEnumConfig.totalTimePerItem
                    )
                  ) {
                    marksCell.push(
                      h(
                        'div',
                        {
                          dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-Mark${mark.id}-DateExecute`,
                          class:
                            'center_block executive-content__date-execution-mark'
                        },
                        mark.dateExecution
                      )
                    );
                  }

                  if (
                    visibleColumns.value.includes(tablesEnumConfig.totalTime)
                  ) {
                    marksCell.push(
                      h(
                        'div',
                        {
                          dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-Mark${mark.id}-TimeExecute`,
                          class: 'center_block executive-content__time-mark'
                        },
                        mark.timeExecution
                      )
                    );
                  }

                  if (
                    visibleColumns.value.includes(
                      tablesEnumConfig.totalRemainingTime
                    )
                  ) {
                    marksCell.push(
                      h(
                        'div',
                        {
                          dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-Mark${mark.id}-CountComplited`,
                          class:
                            'center_block executive-content__complited-mark'
                        },
                        mark.countComplited
                      )
                    );
                  }

                  return h(
                    'div',
                    {
                      dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-Mark${mark.id}`,
                      key: idx,
                      onClick: () => handleClickMark(data.position, mark)
                    },
                    marksCell
                  );
                })
              )
            : h(
                'div',
                {
                  class: 'marks',
                  dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div`
                },
                h(
                  'div',
                  {
                    dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-MarkEmpty`,
                    key: data.pIdx
                  },
                  (() => {
                    const marksCell = [];

                    if (
                      visibleColumns.value.includes(
                        tablesEnumConfig.totalTimePerItem
                      )
                    ) {
                      marksCell.push(
                        h(
                          'div',
                          {
                            dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-Empty-DateExecute`,
                            class:
                              'center_block executive-content__date-execution-mark'
                          },
                          '-'
                        )
                      );
                    }

                    if (
                      visibleColumns.value.includes(tablesEnumConfig.totalTime)
                    ) {
                      marksCell.push(
                        h(
                          'div',
                          {
                            dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-Empty-TimeExecute`,
                            class: 'center_block executive-content__time-mark'
                          },
                          '-'
                        )
                      );
                    }

                    if (
                      visibleColumns.value.includes(
                        tablesEnumConfig.totalRemainingTime
                      )
                    ) {
                      marksCell.push(
                        h(
                          'div',
                          {
                            dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-Empty-CountComplited`,
                            class:
                              'center_block executive-content__complited-mark'
                          },
                          '-'
                        )
                      );
                    }

                    return marksCell;
                  })()
                )
              )
      }
    );

  for (const item of visibleColumns.value) {
    switch (item) {
      case tablesEnumConfig.responsibleUserName:
        {
          visibleItems.push({
            key: item,
            headerLabel: () => 'Исполнитель',
            width: 140,
            render: (data: { position: IExecutiveContentItem }) =>
              h(TableTd, null, {
                default: () =>
                  h(
                    BaseFilter,
                    {
                      class: 'executive-table__equipment-filter',
                      isSearch: true,
                      isUseAnchor: true,
                      dataTestid: `${props.dataTestid}-Main-Info-Executer-Filter`,
                      title: '',
                      options:
                        stateUsers.optionsByTypeOperationId[
                          data.position.currentOperation.typeOperationId
                        ] || [],
                      onChange: (id: string) =>
                        unmountChangeUser(
                          id,
                          data.position.operationPositionId
                        ),
                      onUnmountOpenOnce: () =>
                        handleLoadOptionsUsers(
                          data.position.currentOperation.typeOperationId
                        )
                    },
                    {
                      body: slotBodyProps =>
                        data.position?.responsibleUser?.login
                          ? h(
                              'div',
                              {
                                class: 'executive-table__executer-wrapper',
                                'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Wrapper`
                              },
                              [
                                h(
                                  'div',
                                  {
                                    class: 'executive-table__executer link',
                                    'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Executer`,
                                    onClick: () =>
                                      handleClickOnUser(
                                        data.position.responsibleUser?.id
                                      )
                                  },
                                  data.position.responsibleUser?.login
                                ),
                                h(
                                  Button,
                                  {
                                    class: 'executive-table__executer-button',
                                    size: SizesEnum.little,
                                    type: ButtonTypeEnum.secondary,
                                    'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Reset`,
                                    onClick: () => {
                                      slotBodyProps.closeOpenList();
                                    }
                                  },
                                  () =>
                                    h(Icon, {
                                      class: 'executive-table__executer-icon',
                                      height: 16,
                                      name: IconNameEnum.reset,
                                      width: 16,
                                      'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Reset-Icon`
                                    })
                                )
                              ]
                            )
                          : h(
                              'div',
                              {
                                class: 'executive-table__executer-empty',
                                'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Empty`
                              },
                              h(Button, {
                                class: 'executive-table__executer-button',
                                size: SizesEnum.little,
                                type: ButtonTypeEnum.secondary,
                                'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Empty-Button`,
                                onClick: () => {
                                  slotBodyProps.closeOpenList();
                                }
                              })
                            )
                    }
                  )
              })
          });
        }
        break;

      case tablesEnumConfig.image:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Изображение',
          width: 140,
          render: (data: { position: IExecutiveContentItem; pIdx: number }) =>
            h(TableTd, null, {
              default: () =>
                h(TableImage, {
                  class: 'executive-table__table-image',
                  avaAlt: data.position.name,
                  avaPath: data.position.image,
                  dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdImage-TableImage`,
                  scrolledElement: tableRef?.value?.scrollWrapperRef?.slotRef
                })
            })
        });
        break;

      case tablesEnumConfig.name:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Наименование',
          width: 200,
          render: renderNameCell
        });
        break;

      case tablesEnumConfig.deficitChildCreateTime:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Время изг. дефицитных Д/СБ',
          width: 150,
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              {
                default: () => getTimeFromMinute(+data.position.fabricationTime)
              }
            )
        });
        break;

      case tablesEnumConfig.startTime:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Начало работ по операции',
          width: 100,
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: [
                  'executive-table__td center',
                  getStartTimeClass(
                    data.position.startTime,
                    data.position.firstPlanReadyDate
                  )
                ]
              },
              {
                default: () => [
                  data.position.startTime,
                  getCheckOverlayStartTime(
                    data.position.startTime,
                    data.position.firstPlanReadyDate
                  ) || getCheckLateStartTime(data.position.startTime)
                    ? h(TableTimeAttentionIcon, {
                        class: 'executive-table__icon_time',
                        tooltip: getDateTooltip([
                          [
                            getCheckOverlayStartTime(
                              data.position.startTime,
                              data.position.firstPlanReadyDate
                            ),
                            DateAlertMessage.earlyStartTimeOperation
                          ],
                          [
                            getCheckLateStartTime(data.position.startTime),
                            DateAlertMessage.earlyStartTime
                          ]
                        ])
                      })
                    : ''
                ]
              }
            )
        });
        break;

      case tablesEnumConfig.calculatedCreateTime:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Дата требуемой готовности на операцию',
          width: 110,
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'executive-table__td center'
              },
              {
                default: () =>
                  getLocalDateAndTime(data.position.calculatedTime, true)
              }
            )
        });
        break;

      case tablesEnumConfig.calculateNeedsTime:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Дата планируемой готовности на операцию',
          width: 120,
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: [
                  'executive-table__td center',
                  {
                    color_red:
                      getAlertIsNotExistMainTime(data.position.operationArr) ||
                      getAlertDateClass(
                        data.position.requiredTime,
                        data.position.calculatedTime
                      )
                  }
                ]
              },
              {
                default: () => [
                  getLocalDateAndTime(data.position.requiredTime, true),
                  getAlertDateClass(
                    data.position.requiredTime,
                    data.position.calculatedTime
                  )
                    ? h(TableTimeAttentionIcon, {
                        class: 'executive-table__icon_time',
                        tooltip: getDateTooltip([
                          [
                            getAlertDateClass(
                              data.position.requiredTime,
                              data.position.calculatedTime
                            ),
                            DateAlertMessage.latePlaned
                          ]
                        ])
                      })
                    : '',
                  getAlertIsNotExistMainTime(data.position.operationArr)
                    ? h(TableIsNotExistTimeIcon, {
                        class:
                          'executive-table__icon executive-table__icon_not-exist'
                      })
                    : ''
                ]
              }
            )
        });
        break;

      case tablesEnumConfig.deltaTime:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Дельта по времени',
          width: 100,
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              {
                default: () =>
                  getTimeHoursFromMinutes(+data.position?.deltaTime)
              }
            )
        });
        break;

      case tablesEnumConfig.orderedByProduction:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Кол-во заказанное по ПЗ',
          width: 120,
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              { default: () => data.position?.countByProductionTask || '-' }
            )
        });
        break;

      case tablesEnumConfig.remainingByProductionTask:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Осталось сделать',
          width: 100,
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              { default: () => data.position.remaining }
            )
        });
        break;

      case tablesEnumConfig.timeToProduction:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Время на изготовление ч/мин',
          width: 140,
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              { default: () => getTimeFromMinute(data.position.createTimeMax) }
            )
        });
        break;

      case tablesEnumConfig.operationsLength:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Операции',
          width: 100,
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center link',
                onClick: () => handleClickOperation(data.position)
              },
              { default: () => data.position.operation }
            )
        });
        break;

      case tablesEnumConfig.number:
        visibleItems.push({
          key: item,
          headerLabel: () => '№',
          width: 38,
          render: (data: { pIdx: number }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              { default: () => data.pIdx + 1 }
            )
        });
        break;

      case tablesEnumConfig.productionTaskId:
        visibleItems.push({
          key: item,
          headerLabel: () => '№ ПЗ',
          width: 96,
          render: (data: { position: IExecutiveContentItem }) =>
            h(TableTd, null, { default: () => data.position.numberTask })
        });
        break;

      case tablesEnumConfig.productionTaskDueDate:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Дата выполнения',
          width: 110,
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              { default: () => data.position.dateExecution }
            )
        });
        break;

      case tablesEnumConfig.description:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Описание',
          width: 150,
          render: (data: { position: IExecutiveContentItem }) =>
            h(TableTd, null, {
              default: () => data.position.productionTaskDescription
            })
        });
        break;

      case tablesEnumConfig.designation:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Обозначение',
          width: 140,
          render: (data: { position: IExecutiveContentItem }) =>
            h(TableTd, null, { default: () => data.position.designation })
        });
        break;

      case tablesEnumConfig.entityType:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Тип',
          width: 60,
          render: (data: { position: IExecutiveContentItem }) =>
            h(TableTd, null, {
              default: () =>
                h(
                  'div',
                  {
                    class: 'executive-table__wrapper'
                  },
                  h(Badges, {
                    class: 'executive-table__badges',
                    type: BadgesTypeEnum.contrastBlue,
                    disabled: true,
                    text: data.position.typeLabel
                  })
                )
            })
        });
        break;

      case tablesEnumConfig.createMarkLabel:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Создать отметку',
          width: 80,
          render: (data: { position: IExecutiveContentItem }) =>
            h(TableTd, null, {
              default: () =>
                h(
                  'div',
                  {
                    class: 'executive-table__wrapper'
                  },
                  h(
                    Button,
                    {
                      class: 'executive-table__button',
                      type: ButtonTypeEnum.ghost,
                      onClick: () => handleClickCreateMark(data.position)
                    },
                    {
                      default: () =>
                        h(Icon, {
                          class: 'executive-table__icon',
                          height: 16,
                          name: IconNameEnum.openDocument,
                          width: 16
                        })
                    }
                  )
                )
            })
        });
        break;

      case tablesEnumConfig.prevOperation:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Предыдущая операция',
          width: 150,
          render: (data: { position: IExecutiveContentItem; pIdx: number }) =>
            h(
              TableTdOperationExtension,
              {
                id: data.position?.prevOperation?.id,
                class: 'executive-table__td executive-table__td-operation',
                count: data.position.prevOperation?.total,
                dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-PrevOperation`,
                dateExecute: data.position.prevOperation?.dateExecute,
                executionTime: data?.position?.prevOperation?.executionTime,
                finishedCount: data.position.prevOperation?.complited,
                isCorrectDate: data?.position?.prevOperation?.isCorrectDate,
                mainTime: data?.position?.prevOperation?.mainTime,
                onUnmountClick: operationId =>
                  handleClickOnOperationCell(
                    operationId,
                    data.position.productionTaskId,
                    data.position.id,
                    StockOrderType.ass,
                    data.position.countByProductionTask
                  )
              },
              { default: () => data.position.prevOperation?.name }
            )
        });
        break;

      case tablesEnumConfig.currentOperation:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Текущая операция',
          width: 130,
          render: (data: { position: IExecutiveContentItem; pIdx: number }) =>
            h(
              TableTdOperationExtension,
              {
                id: data.position?.currentOperation?.id,
                class: 'executive-table__td executive-table__td-operation',
                count: data.position.currentOperation?.total,
                dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-CurrentOperation`,
                dateExecute: data.position.currentOperation?.dateExecute,
                executionTime: data?.position?.currentOperation?.executionTime,
                finishedCount: data.position.currentOperation?.complited,
                isCorrectDate: data?.position?.currentOperation?.isCorrectDate,
                mainTime: data?.position?.currentOperation?.mainTime,
                onUnmountClick: operationId =>
                  handleClickOnOperationCell(
                    operationId,
                    data.position.productionTaskId,
                    data.position.id,
                    StockOrderType.ass,
                    data.position.countByProductionTask
                  )
              },
              { default: () => data.position.currentOperation?.name }
            )
        });
        break;

      case tablesEnumConfig.nextOperation:
        visibleItems.push({
          key: item,
          headerLabel: () => 'Следующая операция',
          width: 130,
          render: (data: { position: IExecutiveContentItem; pIdx: number }) =>
            h(
              TableTdOperationExtension,
              {
                id: data.position?.nextOperation?.id,
                class: 'executive-table__td executive-table__td-operation',
                count: data.position.nextOperation?.total,
                dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-NextOperation`,
                dateExecute: data.position.nextOperation?.dateExecute,
                executionTime: data?.position?.nextOperation?.executionTime,
                finishedCount: data.position.nextOperation?.complited,
                isCorrectDate: data?.position?.nextOperation?.isCorrectDate,
                mainTime: data?.position?.nextOperation?.mainTime,
                onUnmountClick: operationId =>
                  handleClickOnOperationCell(
                    operationId,
                    data.position.productionTaskId,
                    data.position.id,
                    StockOrderType.ass,
                    data.position.countByProductionTask
                  )
              },
              { deafult: () => data.position.nextOperation?.name }
            )
        });
        break;

      case tablesEnumConfig.totalTimePerItem:
        visibleItems.push({
          key: item,
          width: 110,
          headerLabel: () => 'Дата исполнения',
          render: marksRender
        });
        break;

      case tablesEnumConfig.totalTime:
        visibleItems.push({
          key: item,
          width: 130,
          headerLabel: () => 'Время ч/мин',
          render: marksRender
        });
        break;

      case tablesEnumConfig.totalRemainingTime:
        visibleItems.push({
          key: item,
          width: 100,
          headerLabel: () => 'Кол-во, собрано',
          render: marksRender
        });
        break;
      default:
        break;
    }
  }

  return visibleItems;
});

const sortedColumnItems = computed(() =>
  props.sortArr && props.sortArr.length
    ? [...visibleItems.value].sort(
        (a, b) => props.sortArr.indexOf(a.key) - props.sortArr.indexOf(b.key)
      )
    : visibleItems.value
);

const sortedColumnItemsBody = computed(() => {
  let isMarkExist = false;
  const items = [];
  sortedColumnItems.value.forEach(element => {
    if (
      element.key === tablesEnumConfig.totalTimePerItem ||
      element.key === tablesEnumConfig.totalTime ||
      element.key === tablesEnumConfig.totalRemainingTime
    ) {
      if (!isMarkExist) {
        items.push(element);
      }
      isMarkExist = true;
    } else {
      items.push(element);
    }
  });

  return items;
});

const handleChangeOrder = (val: {
  moved: { oldIndex: number; newIndex: number; element: IExecutiveContentItem };
}): void => {
  const newIdx = state.oldPositions[val.moved.newIndex].idxByCurrentUser;

  emit('unmount-changed-idx', val.moved.element.operationPositionId, newIdx);
};

const unmountChangeUser = (
  userId: string,
  operationPositionId: number
): void => {
  const user = getUserById(userId);

  if (!user) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  emit('unmount-change-executer', operationPositionId, +user.id, user.login);
};

const unmountCloseModal = () => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowMetalloworkingOperationModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowOperationByPtModal = false;
  state.isShowMarkModal = false;
  state.isShowOrdersModal = false;
  state.isShowUserModal = false;
  state.isShowPTByParentModal = false;
  state.selectedMarkItem = null;
  state.selectedMarkId = null;
  state.selectedId = null;
  state.selectedType = null;
};

const init = (): void => {
  loadUsersForFilter();
  state.positions = JSON.parse(JSON.stringify(props.positions));

  state.oldPositions = JSON.parse(JSON.stringify(props.positions));
};

watch(
  () => props.positions,
  () => {
    init();
  }
);

const handleClickName = (item: IExecutiveContentItem) => {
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
  state.keyModal++;
};

const handleClickOperation = (item: IExecutiveContentItem) => {
  state.selectedId = item.id;
  if (item.productionOperationType === ProductionOperationType.metalworking) {
    state.isShowMetalloworkingOperationModal = true;
    state.keyModal++;
  }
  if (item.productionOperationType === ProductionOperationType.assembly) {
    state.isShowAssembleOperationModal = true;
  }
};

const handleClickOnOperationCell = (
  operationId: number,
  productionTaskId: number,
  entityId: number,
  entityType: StockOrderType,
  shipmentByProductionTask?: number
): void => {
  if (!shipmentByProductionTask || shipmentByProductionTask === 0) {
    showMessage('', 'Деталь не заказана в ПЗ', 'w');
    return;
  }

  if (!entityId) {
    showMessage('', 'Ошибка открытия модального окна', 'w');
    return;
  }

  state.selectedId = operationId;
  state.selecteEntityType = entityType;
  state.selectedEntityId = entityId;
  state.selectProductionTaskId = productionTaskId;
  state.isShowOperationByPtModal = true;
};

const handleSearch = (value: string): void => {
  emit('unmount-search', value);
};

const handleClickCreateMark = (item: IExecutiveContentItem) => {
  if (item.type !== IzdType.detal && item.currentOperation?.idx === 1) {
    showMessage('', 'Невозможно создать отметку для данной операции', 'w');
    return;
  }

  state.selectedMarkItem = item;
  state.isShowMarkModal = true;
  state.keyModal++;
};

const handleClickMark = (item: IExecutiveContentItem, mark: IExecutiveMark) => {
  state.selectedMarkId = mark.id;
  handleClickCreateMark(item);
};

const handleLoadOptionsUsers = (typeOperationId: number): void => {
  if (
    !stateUsers.optionsByTypeOperationId?.[typeOperationId] ||
    stateUsers.optionsByTypeOperationId?.[typeOperationId]?.length === 0
  ) {
    loadUsersForFilter(typeOperationId);
  }
};

const handlePrint = (): void => {
  const style = document.createElement('style');
  style.textContent = `
    .executive-content * { color: black !important; }
    .no-print { display: none !important; }
  `;
  document.head.appendChild(style);

  printJS({
    printable: 'task-by-user-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: [
      'task-by-user-print',
      'executive-table__th_mark',
      'executive-table__td_mark'
    ],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.5;
        }

        .link {
          text-decoration:none !important;
        }

        .no-print {
          display: none !important;
        }
      }
    `
  });
  style.remove();
};

const handleClickOnUser = (id: number): void => {
  state.selectedId = id;
  state.isShowUserModal = true;
};

const openModalPTByParents = (item: IExecutiveContentItem): void => {
  state.selectedEntityId = item.entityId;
  state.selectedType = item.type;
  state.isShowPTByParentModal = true;
};

const openShipmentsModal = (item: IExecutiveContentItem): void => {
  state.selectedId = item.entityId;
  state.isShowOrdersModal = true;
  state.selectedType = item.type;
};

defineExpose({
  init,
  unmountCloseModal
});
</script>

<style scoped>
.executive-content {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  overflow: auto;
  background-color: var(--white);
  border-radius: 10px;
  height: calc(100vh - 310px);
}

.executive-table {
  max-height: calc(100vh - 340px);
}

.task-by-user__button {
  align-self: flex-end;
}

.executive-table__td-operation_complited {
  background-color: #e5ffe5;
}
.executive-table__td-operation_in-work {
  background-color: #fffbe6;
}

.executive-table__td-operation {
  height: 126px;
}

.center_block {
  gap: 6px;
  padding: 0;
}
.select-button,
.reset-button {
  display: inline-flex;
  align-items: center;
  min-height: 30px !important;
  padding: 6.5px 13px !important;
}

.reset-button {
  padding: 7px 8px !important;
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-color);
}

th.executive-table__th {
  line-height: 18px;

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

button.executive-table__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;

  background-color: var(--background-light-color);
  color: var(--primary-color);
}

.executive-table__td {
  position: relative;
}

.executive-table__td .marks {
  display: grid;
  min-height: 126px;

  & > div {
    display: flex;
    height: 100%;
    &:last-child {
      & > div {
        border-bottom: none;
      }
    }

    & > div {
      border-right: 0.5px solid var(--border-color);
      border-bottom: 0.5px solid var(--border-color);
      &:last-child {
        border-right: 0.5px solid transparent;
      }
    }
  }
}

.executive-content__date-execution-mark {
  width: 110px;
}

.executive-content__date-execution-mark:last-child {
  width: 109px;
}

.executive-content__time-mark {
  width: 130px;
}

.executive-content__time-mark:last-child {
  width: 129px;
}

.executive-content__complited-mark {
  width: 99px;
}

.executive-table:has(.executive-table__row_result)
  .table-yui-kit__body
  .executive-table__row:last-child
  .executive-table__td {
  border-bottom: 0.5px solid transparent;
}

.executive-table__td_bold {
  font-weight: 700;
  font-size: 16px;
}

.executive-table__td_danger {
  color: var(--error-dark-color);
}

.executive-table__head-row-1 {
  height: 30px;
}

.executive-table__head-row-2 {
  height: 50px;
}

.executive-table__row_result {
  position: sticky;
  z-index: 1;
  bottom: 0;
  background-color: var(--white);
}

.operation {
  padding: 17px 8px;
  text-align: center;

  & .executive-table__operation-count {
    font-weight: 700;
  }
}

.executive-table__td-operation.center {
  background-color: var(--button-neutral-color);
}

.executive-table__table-image {
  --width: 85px;
  --height: 76px;
}

.drag-handle {
  color: var(--border-color);
}

.drag-handle_active {
  color: var(--text-light-color);
}

.executive-table__wrapper {
  display: flex;
  justify-content: center;
}

.executive-table__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.executive-table__executer-wrapper {
  display: flex;
  gap: 10px;
}

.executive-table__search {
  position: sticky !important;
  left: 10px;
  max-width: 580px;
}

.executive-table__td_operation {
  position: relative;
}

.executive-table__skeleton {
  min-height: 1lh;
}

.executive-table__skeleton_image {
  width: 100px;
  height: 100px;
  margin: 0 auto;
}

.executive-table__skeleton_operation {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.executive-table__row td.executive-table__td {
  border-bottom: 0.5px solid transparent;
}
</style>
