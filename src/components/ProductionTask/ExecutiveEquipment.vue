<template>
  <YTable
    ref="table"
    class="executive-table"
    :column-count="dynamicCountColumn"
    :data-testid
  >
    <template #colspan>
      <!-- drag -->
      <col
        class="no-print"
        style="width: 50px"
        :data-testid="`${dataTestid}-Table-ColumnDrag`"
      />

      <!-- popover -->
      <col
        class="no-print"
        style="width: 28px"
        :data-testid="`${dataTestid}-Table-ColumnPopover`"
      />

      <!-- № -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.number)"
        style="width: 68px"
        :data-testid="`${dataTestid}-Table-ColumnNumber`"
      />

      <!-- № ПЗ -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
        style="width: 90px"
        :data-testid="`${dataTestid}-Table-ColumnNumberPZ`"
      />

      <!-- Оборудование -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.responsibleEquipment)"
        style="width: 140px"
        :data-testid="`${dataTestid}-Table-Equipment`"
      />

      <!-- Дата выполнения -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)"
        style="width: 110px"
        :data-testid="`${dataTestid}-Table-ColumnDate`"
      />

      <!-- Описание -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.description)"
        style="width: 150px"
        :data-testid="`${dataTestid}-Table-ColumnDescription`"
      />

      <!-- Создать отметку -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.createMarkLabel)"
        class="no-print"
        style="width: 80px"
        :data-testid="`${dataTestid}-Table-ColumnCreateMark`"
      />

      <!-- тип -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
        style="width: 60px"
        :data-testid="`${dataTestid}-Table-ColumnType`"
      />

      <!-- Изображение -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.image)"
        class="executive-equipment__col_image"
        style="width: 140px"
        :data-testid="`${dataTestid}-Table-ColumnImage`"
      />

      <!-- Обозначение -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.designation)"
        style="width: 140px"
        :data-testid="`${dataTestid}-Table-ColumnDesignation`"
      />

      <!-- Наименование -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.name)"
        style="width: 200px"
        :data-testid="`${dataTestid}-Table-ColumnName`"
      />

      <!-- Начало работ по операции -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
        style="width: 100px"
        :data-testid="`${dataTestid}-Table-ColumnTime`"
      />

      <!-- Дата требуемой готовности на операцию -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
        style="width: 110px"
        :data-testid="`${dataTestid}-Table-ColumnStartTime`"
      />

      <!-- Дата планируемой готовности на операцию -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
        style="width: 120px"
        :data-testid="`${dataTestid}-Table-ColumnReadyTime`"
      />

      <!-- Дельта по времени -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
        style="width: 100px"
        :data-testid="`${dataTestid}-Table-ColumnDeltaTime`"
      />

      <!-- Расчетное время выполнения -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.calculateAssembleTime)"
        style="width: 150px"
        :data-testid="`${dataTestid}-Table-ColumnCalculateDate`"
      />

      <!-- Кол-во заказанное по ПЗ -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
        style="width: 120px"
        :data-testid="`${dataTestid}-Table-ColumnQuantity`"
      />

      <!-- Осталось сделать -->
      <col
        v-if="
          visibleColumns.includes(tablesEnumConfig.remainingByProductionTask)
        "
        style="width: 100px"
        :data-testid="`${dataTestid}-Table-ColumnQuantityLeft`"
      />

      <!-- Время на изготовление ч/мин  -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
        style="width: 140px"
        :data-testid="`${dataTestid}-Table-ColumnTimePerMinute`"
      />

      <!-- Операции -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
        style="width: 100px"
        :data-testid="`${dataTestid}-Table-ColumnOperations`"
      />

      <!-- Предыдущая операция -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
        style="width: 150px"
        :data-testid="`${dataTestid}-Table-ColumnPreviousOperation`"
      />

      <!-- Текущая операция -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.currentOperation)"
        style="width: 130px"
        :data-testid="`${dataTestid}-Table-ColumnCurrentOperation`"
      />

      <!-- Следующая операция -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
        style="width: 130px"
        :data-testid="`${dataTestid}-Table-ColumnNextOperation`"
      />

      <!-- Дата исполнения -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
        style="width: 110px"
        :data-testid="`${dataTestid}-Table-ColumnExecutorDate`"
      />

      <!-- Время ч/мин -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
        style="width: 130px"
        :data-testid="`${dataTestid}-Table-ColumnTimePerMinute`"
      />

      <!-- Кол-во, собрано -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
        style="width: 100px"
        :data-testid="`${dataTestid}-Table-ColumnQuantity`"
      />
    </template>

    <template #head>
      <YHeadTableRow
        class="executive-table__head-row"
        :data-testid="`${dataTestid}-HeadRow1`"
      >
        <YTableTh
          class="executive-table__th executive-table__th_drag no-print"
          data-tour-id="ExecutiveTable-Th-Drag"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        />

        <YTableTh
          class="executive-table__th executive-table__th_popover no-print"
          data-tour-id="ExecutiveTable-Th-Popup"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThPopover`"
        />

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.number)"
          class="executive-table__th executive-table__th_number"
          data-tour-id="ExecutiveTable-Th-Number"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.number)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
          class="executive-table__th executive-table__th_pt"
          data-tour-id="ExecutiveTable-Th-NumberPT"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.productionTaskId
            )
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        >
          № ПЗ
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.responsibleEquipment)"
          class="executive-table__th executive-table__th_equipment"
          data-tour-id="ExecutiveTable-Th-Equipment"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.responsibleEquipment
            )
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThEquipment`"
        >
          Оборудование
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)"
          class="executive-table__th executive-table__th_date-execute"
          data-tour-id="ExecutiveTable-Th-DateExecute"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.productionTaskDueDate
            )
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        >
          Дата выполнения
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.description)"
          class="executive-table__th executive-table__th_description"
          data-tour-id="ExecutiveTable-Th-Description"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.description)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        >
          Описание
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.createMarkLabel)"
          id="executive-table__th_mark"
          class="executive-table__th executive-table__th_mark"
          data-tour-id="ExecutiveTable-Th-Mark"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.createMarkLabel)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThMark`"
        >
          Создать отметку
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
          class="executive-table__th executive-table__th_type"
          data-tour-id="ExecutiveTable-Th-Type"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.entityType)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThType`"
        >
          Тип
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.image)"
          class="executive-table__th executive-table__th_image"
          data-tour-id="ExecutiveTable-Th-Image"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.image)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThImage`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.designation)"
          class="executive-table__th executive-table__th_designation"
          data-tour-id="ExecutiveTable-Th-Designation"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.designation)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.name)"
          class="executive-table__th executive-table__th_name"
          data-tour-id="ExecutiveTable-Th-Name"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.name)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
          class="executive-table__th executive-table__th_startTime"
          data-tour-id="ExecutiveTable-Th-StartTime"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.startTime)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThRequiredTime`"
        >
          Начало работ по операции
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
          class="executive-table__th executive-table__th_required-time"
          data-tour-id="ExecutiveTable-Th-RequiredTime"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.calculatedCreateTime
            )
          }"
        >
          Дата Требуемой готовности на операцию
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
          class="executive-table__th executive-table__th_calculated-date"
          data-tour-id="ExecutiveTable-Th-CalculatedDate"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.calculateNeedsTime
            )
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThCalculatedDate`"
        >
          Дата планируемой готовности на операцию
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
          class="executive-table__th executive-table__th_delta-time"
          data-tour-id="ExecutiveTable-Th-DeltaTime"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.deltaTime)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThDeltaTme`"
        >
          Дельта по времени
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculateAssembleTime)"
          class="executive-table__th executive-table__th_date-shipment"
          data-tour-id="ExecutiveTable-Th-DateShipment"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.calculateAssembleTime
            )
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThDateShipment`"
        >
          Расчетное время выполнения ч/мин
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
          class="executive-table__th executive-table__th_count-by-production-task"
          data-tour-id="ExecutiveTable-Th-CountByProductionTask"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.orderedByProduction
            )
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThCountByProductionTask`"
        >
          Кол-во заказанное по ПЗ
        </YTableTh>

        <YTableTh
          v-if="
            visibleColumns.includes(tablesEnumConfig.remainingByProductionTask)
          "
          class="executive-table__th executive-table__th_remaining"
          data-tour-id="ExecutiveTable-Th-Remaining"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.remainingByProductionTask
            )
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThRemaining`"
        >
          Осталось сделать
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
          class="executive-table__th executive-table__th_time-to-prepare"
          data-tour-id="ExecutiveTable-Th-TimeToPrepare"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.timeToProduction
            )
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThTimeToPrepare`"
        >
          Время на изготовление ч/мин
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
          class="executive-table__th executive-table__th_operation"
          data-tour-id="ExecutiveTable-Th-Operation"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.operationsLength
            )
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThOperation`"
        >
          Операции
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
          class="executive-table__th executive-table__th_prev-operation"
          data-tour-id="ExecutiveTable-Th-PrevOperation"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.prevOperation)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThPrevOperation`"
        >
          Предыдущая операция
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.currentOperation)"
          class="executive-table__th executive-table__th_current-operation"
          data-tour-id="ExecutiveTable-Th-CurrentOperation"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.currentOperation
            )
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThCurrentOperation`"
        >
          Текущая операция
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
          class="executive-table__th executive-table__th_next-operation"
          data-tour-id="ExecutiveTable-Th-NextOperation"
          rowspan="2"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.nextOperation)
          }"
          :data-testid="`${dataTestid}-HeadRow1-ThNextOperation`"
        >
          Следующая операция
        </YTableTh>

        <YTableTh
          v-if="
            visibleColumns.includes(tablesEnumConfig.totalTimePerItem) ||
            visibleColumns.includes(tablesEnumConfig.totalTime) ||
            visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
          "
          class="executive-table__th executive-table__th_mark-of-completion"
          :class="{
            'selected-th':
              selectedColumns.has(tablesEnumConfig.totalRemainingTime) ||
              selectedColumns.has(tablesEnumConfig.totalTimePerItem) ||
              selectedColumns.has(tablesEnumConfig.totalTime)
          }"
          :colspan="markCountColumn"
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
          v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
          class="executive-table__th executive-table__th_date-execution"
          data-tour-id="ExecutiveTable-Th-DateExecuteMark"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.totalTimePerItem
            )
          }"
          :data-testid="`${dataTestid}-HeadRow2-ThDateExecute`"
        >
          Дата исполнения
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
          class="executive-table__th executive-table__th_time-execution"
          data-tour-id="ExecutiveTable-Th-TimeExecuteMark"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.totalTime)
          }"
          :data-testid="`${dataTestid}-HeadRow2-ThTimeExecute`"
        >
          Время ч/мин
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
          class="executive-table__th executive-table__th_count-complited"
          data-tour-id="ExecutiveTable-Th-CountComplitedMark"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.totalRemainingTime
            )
          }"
          :data-testid="`${dataTestid}-HeadRow2-ThCountComplited`"
        >
          Кол-во, собрано
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="executive-table__search"
        data-tour-id="ExecutiveTable-Search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${dataTestid}-Table-Search`"
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body-group>
      <draggableComponent
        v-model="state.positions"
        class="executive-table__body"
        group="tasks"
        handle=".drag-handle_active"
        item-key="operationPosId"
        tag="tbody"
        @change="handleChangeOrder"
      >
        <template #item="{ element: item, index: idx }">
          <YTableRow
            class="executive-table__row"
            is-observed
            :data-testid="`${dataTestid}-Row${item.id}`"
            :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
          >
            <template #default>
              <!-- drag -->
              <YTableTd
                class="executive-table__td drag-handle no-print"
                :class="{
                  'drag-handle_active': item.type === IzdType.detal
                }"
                :data-testid="`${dataTestid}-Tbody-Row${idx}-TdDrag`"
              >
                <div
                  class="center_block"
                  style="height: 100%"
                  :data-testid="`${dataTestid}-Tbody-Row${idx}-TdDrag-Div`"
                >
                  <YIcon
                    name="move"
                    :data-testid="`${dataTestid}-Tbody-Row${idx}-TdDrag-Div-IconMove`"
                  />
                </div>
              </YTableTd>

              <!-- Popopover -->
              <YTableTd
                class="executive-table__td center no-print"
                :data-testid="`${dataTestid}-Row${item.id}-Popover`"
                @click.stop="togglePopover(item.id)"
              >
                <div
                  class="executive-table__wrapper"
                  :data-testid="`${dataTestid}-Row${item.id}-Popover-Wrapper`"
                >
                  <YPopover
                    class="executive-table__popover"
                    :data-testid="`${dataTestid}-Row${item.id}-Popover-Wrapper`"
                    :is-show="statePopover.popoverOpen[item.id]"
                    :options="[
                      {
                        value: 'Список заказов',
                        function: () => {
                          openShipmentsModal(item);
                        }
                      },

                      {
                        value: 'ПЗ по родителям',
                        function: () => {
                          openModalPTByParents(item);
                        }
                      }
                    ]"
                    @click.stop="togglePopover(item.id)"
                    @close="closePopover"
                  />
                </div>
              </YTableTd>

              <!-- № -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.number)"
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${item.id}-Number`"
              >
                {{ idx + 1 }}
              </YTableTd>

              <!-- № ПЗ -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.productionTaskId)
                "
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${item.id}-Number`"
              >
                {{ item.productionTaskId }}
              </YTableTd>

              <!-- Оборудование -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.responsibleEquipment)
                "
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${item.id}-Equipment`"
              >
                <YBaseFilter
                  class="executive-table__equipment-filter"
                  is-search
                  is-use-anchor
                  :options="
                    stateEquipment.optionsByTypeOperationId[
                      item.currentOperation.typeOperationId
                    ] || []
                  "
                  @change="
                    (id: string) =>
                      handleChangeExecuter(item.operationPosId, id)
                  "
                  @unmount-open.once="
                    handleLoadOptionsEquipment(
                      item.currentOperation.typeOperationId
                    )
                  "
                  @unmount-pagination="
                    paginate(item.currentOperation.typeOperationId)
                  "
                >
                  <template #body="slotBodyProps">
                    <div
                      v-if="item.executerEntity"
                      class="executive-table__executer-wrapper"
                    >
                      <div
                        class="executive-table__executer link"
                        @click="handleClickOnExecuter(item)"
                      >
                        {{ item?.executerEntity?.label }}
                      </div>

                      <YButton
                        class="executive-table__executer-button"
                        size="little"
                        type="secondary"
                        @click="
                          () => {
                            handleResetExecuter(item.operationPosId);
                            slotBodyProps.closeOpenList();
                          }
                        "
                      >
                        <YIcon
                          class="executive-table__executer-icon"
                          height="16"
                          name="reset"
                          width="16"
                        />
                      </YButton>
                    </div>

                    <div v-else class="executive-table__executer-empty">
                      <YButton
                        class="executive-table__executer-button"
                        size="little"
                        type="secondary"
                        @click="slotBodyProps.closeOpenList"
                      >
                        Выбрать
                      </YButton>
                    </div>
                  </template>
                </YBaseFilter>
              </YTableTd>

              <!-- Дата выполнения -->
              <YTableTd
                v-if="
                  visibleColumns.includes(
                    tablesEnumConfig.productionTaskDueDate
                  )
                "
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${item.id}-Number`"
              >
                {{ item.dateExecution }}
              </YTableTd>

              <!-- Описание -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.description)"
                class="executive-table__td"
                :data-testid="`${dataTestid}-Row${item.id}-Number`"
              >
                {{ item.positionDescription }}
              </YTableTd>

              <!-- Создать отметку -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.createMarkLabel)"
                id="executive-table__td_mark"
                class="executive-table__td"
                :data-testid="`${dataTestid}-Row${item.id}-CreateMark`"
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
                v-if="visibleColumns.includes(tablesEnumConfig.entityType)"
                class="executive-table__td"
                :data-testid="`${dataTestid}-Row${item.id}-Type`"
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
                v-if="visibleColumns.includes(tablesEnumConfig.image)"
                class="executive-table__td"
                :data-testid="`${dataTestid}-Row${item.id}-Image`"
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
                    :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
                  />
                </div>
              </YTableTd>

              <!-- Обозначение -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.designation)"
                class="executive-table__td"
                :data-testid="`${dataTestid}-Row${item.id}-Designation`"
              >
                {{ item.designation }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.name)"
                class="executive-table__td link"
                :data-testid="`${dataTestid}-Row${item.id}-Name`"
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
                v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
                class="executive-table__td center"
                :class="[
                  getStartTimeClass(item.startTime, item.firstPlanReadyDate)
                ]"
                :data-testid="`${dataTestid}-Row${item.id}-RequiredTime`"
              >
                {{ item?.startTime || '-' }}

                <TableTimeAttentionIcon
                  v-if="
                    getStartTimeClass(item.startTime, item.firstPlanReadyDate)
                  "
                  class="executive-table__icon_time"
                  :tooltip="
                    getDateTooltip([
                      [
                        getCheckLateStartTime(item.startTime),
                        DateAlertMessage.earlyStartTime
                      ],
                      [
                        getCheckOverlayStartTime(
                          item.startTime,
                          item.firstPlanReadyDate
                        ),
                        DateAlertMessage.earlyStartTimeOperation
                      ]
                    ])
                  "
                />
              </YTableTd>

              <!-- Дата Требуемой готовности на операцию -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)
                "
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${item.id}-DateShipment`"
              >
                {{
                  item.requiredTime
                    ? getLocalDateAndTime(item.requiredTime, true)
                    : '-'
                }}
              </YTableTd>

              <!-- Дата планируемой готовности на операцию -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)
                "
                class="executive-table__td center"
                :class="{
                  'executive-table__td_danger': getAlertDateClass(
                    item.calculatedTime,
                    item.requiredTime
                  ),
                  color_red: getAlertIsNotExistMainTime(item.operationArr)
                }"
              >
                {{
                  item.calculatedTime
                    ? getLocalDateAndTime(item.calculatedTime, true)
                    : '-'
                }}

                <TableTimeAttentionIcon
                  v-if="
                    getAlertDateClass(item.calculatedTime, item.requiredTime)
                  "
                  class="executive-table__icon_time"
                  :tooltip="
                    getDateTooltip([
                      [
                        getAlertDateClass(
                          item.calculateNeedsTime,
                          item.calculatedCreateTime
                        ),
                        DateAlertMessage.latePlaned
                      ]
                    ])
                  "
                />

                <TableIsNotExistTimeIcon
                  v-if="getAlertIsNotExistMainTime(item.operationArr)"
                  class="executive-table__icon executive-table__icon_not-exist"
                />
              </YTableTd>

              <!-- Дельта по времени -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${item.id}-DeltaTime`"
              >
                {{ item.deltaTime }}
              </YTableTd>

              <!-- Расчетное время выполнения ч/мин -->
              <YTableTd
                v-if="
                  visibleColumns.includes(
                    tablesEnumConfig.calculateAssembleTime
                  )
                "
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${item.id}-DateShipment`"
              >
                {{ item.dateShipment }}
              </YTableTd>

              <!-- Кол-во заказанное по ПЗ -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.orderedByProduction)
                "
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${item.id}-CountByProductionTask`"
              >
                {{ item.countByProductionTask }}
              </YTableTd>

              <!-- Осталось сделать -->
              <YTableTd
                v-if="
                  visibleColumns.includes(
                    tablesEnumConfig.remainingByProductionTask
                  )
                "
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${item.id}-Remaining`"
              >
                {{ item.remaining }}</YTableTd
              >

              <!-- Время на изготовление ч/мин -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.timeToProduction)
                "
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${item.id}-TimeToPrepare`"
              >
                {{ item.timeToPrepare }}
              </YTableTd>

              <!-- Операции -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.operationsLength)
                "
                class="executive-table__td center link"
                :data-testid="`${dataTestid}-Row${item.id}-Operation`"
                @click="handleClickOperation(item)"
              >
                {{ item.operation }}
              </YTableTd>

              <!-- Предыдущая операция -->
              <TableTdOperationExtension
                v-if="visibleColumns.includes(tablesEnumConfig.prevOperation)"
                :id="item?.prevOperation?.id"
                class="executive-table__td"
                :count="item?.prevOperation?.total"
                :data-testid="`${dataTestid}-Row${item.id}-PrevOperation`"
                :date-execute="item?.prevOperation?.dateExecute"
                :execution-time="item?.prevOperation?.executionTime"
                :finished-count="item?.prevOperation?.complited"
                :is-correct-date="item?.prevOperation?.isCorrectDate"
                :is-has-material="item?.prevOperation?.isHasMaterial"
                :is-show-material-info="
                  item.type === IzdType.detal &&
                  item?.prevOperation?.id === item?.operationArr[0]?.id
                "
                :main-time="item?.prevOperation?.mainTime"
                @unmount-click="
                  operationId =>
                    handleClickOnOperation(
                      operationId,
                      item.productionTaskId,
                      item?.id,
                      item.type === IzdType.detal
                        ? StockOrderType.metall
                        : StockOrderType.ass,
                      item.countByProductionTask || 0
                    )
                "
              >
                {{ item.prevOperation.name }}
              </TableTdOperationExtension>

              <!-- Текущая операция -->
              <TableTdOperationExtension
                v-if="
                  visibleColumns.includes(tablesEnumConfig.currentOperation)
                "
                :id="item?.currentOperation?.id"
                class="executive-table__td"
                :count="item?.currentOperation?.total"
                :data-testid="`${dataTestid}-Row${item.id}-CurrentOperation`"
                :date-execute="item?.currentOperation?.dateExecute"
                :execution-time="item?.currentOperation?.executionTime"
                :finished-count="item?.currentOperation?.complited"
                :is-correct-date="item?.currentOperation?.isCorrectDate"
                :is-has-material="item?.currentOperation?.isHasMaterial"
                :is-show-material-info="
                  item.type === IzdType.detal &&
                  item?.currentOperation?.id === item?.operationArr[0]?.id
                "
                :main-time="item?.currentOperation?.mainTime"
                @unmount-click="
                  operationId =>
                    handleClickOnOperation(
                      operationId,
                      item.productionTaskId,
                      item?.id,
                      item.type === IzdType.detal
                        ? StockOrderType.metall
                        : StockOrderType.ass,
                      item.countByProductionTask || 0
                    )
                "
              >
                {{ item.currentOperation.name }}
              </TableTdOperationExtension>

              <!-- Следующая операция -->
              <TableTdOperationExtension
                v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
                :id="item?.nextOperation?.id"
                class="executive-table__td"
                :count="item?.nextOperation?.total"
                :data-testid="`${dataTestid}-Row${item.id}-NextOperation`"
                :date-execute="item?.nextOperation?.dateExecute"
                :execution-time="item?.nextOperation?.executionTime"
                :finished-count="item?.nextOperation?.complited"
                :is-correct-date="item?.nextOperation?.isCorrectDate"
                :is-has-material="item?.nextOperation?.isHasMaterial"
                :main-time="item?.nextOperation?.mainTime"
                @unmount-click="
                  operationId =>
                    handleClickOnOperation(
                      operationId,
                      item.productionTaskId,
                      item?.id,
                      item.type === IzdType.detal
                        ? StockOrderType.metall
                        : StockOrderType.ass,
                      item.countByProductionTask || 0
                    )
                "
              >
                {{ item.nextOperation.name }}
              </TableTdOperationExtension>

              <!-- marks -->
              <YTableTd
                v-if="markCountColumn"
                class="executive-table__td center p-0"
                :colspan="markCountColumn"
                :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks`"
              >
                <div
                  v-if="item.marks.length"
                  class="marks"
                  :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div`"
                >
                  <div
                    v-for="(mark, idx) in item.marks"
                    :key="idx"
                    :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Mark${mark.id}`"
                    @click="handleClickMark(item, mark)"
                  >
                    <div
                      v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
                      class="center_block executive-table__date-execution-mark"
                      :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Mark${mark.id}-DateExecute`"
                    >
                      {{ mark.dateExecution }}
                    </div>

                    <div
                      v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
                      class="center_block executive-table__time-mark"
                      :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Mark${mark.id}-TimeExecute`"
                    >
                      {{ mark.timeExecution }}
                    </div>

                    <div
                      v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
                      class="center_block executive-table__complited-mark"
                      :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Mark${mark.id}-CountComplited`"
                    >
                      {{ mark.countComplited }}
                    </div>
                  </div>
                </div>

                <div
                  v-else
                  class="marks"
                  :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div`"
                >
                  <div
                    :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Empty`"
                  >
                    <div
                      v-if="
                        visibleColumns.includes(
                          tablesEnumConfig.totalTimePerItem
                        )
                      "
                      class="center_block executive-table__date-execution-mark"
                      :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Empty-DateExecute`"
                    >
                      -
                    </div>

                    <div
                      v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
                      class="center_block executive-table__time-mark"
                      :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Empty-TimeExecute`"
                    >
                      -
                    </div>

                    <div
                      v-if="
                        visibleColumns.includes(
                          tablesEnumConfig.totalRemainingTime
                        )
                      "
                      class="center_block executive-table__complited-mark"
                      :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Empty-CountComplited`"
                    >
                      -
                    </div>
                  </div>
                </div>
              </YTableTd>
            </template>

            <template #skeleton>
              <!-- drag -->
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

              <!-- Оборудование -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.responsibleEquipment)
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
                v-if="visibleColumns.includes(tablesEnumConfig.createMarkLabel)"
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
                  visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)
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
                v-if="visibleColumns.includes(tablesEnumConfig.deltaTime)"
                class="executive-table__td no-print"
              >
                <YSkeleton class="executive-table__skeleton" />
              </YTableTd>

              <!-- Расчетное время выполнения ч/мин -->
              <YTableTd
                v-if="
                  visibleColumns.includes(
                    tablesEnumConfig.calculateAssembleTime
                  )
                "
                class="executive-table__td no-print"
              >
                <YSkeleton class="executive-table__skeleton" />
              </YTableTd>

              <!-- Кол-во заказнное по ПЗ -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.orderedByProduction)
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
                class="executive-table__td executive-table__td_operation no-print"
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
                class="executive-table__td executive-table__td_operation no-print"
              >
                <YSkeleton
                  class="executive-table__skeleton executive-table__skeleton_operation"
                />
              </YTableTd>

              <!-- Следующая операция -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.nextOperation)"
                class="executive-table__td executive-table__td_operation no-print"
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
      </draggableComponent>

      <YTableRow
        v-if="items.length"
        class="executive-table__row executive-table__row_result no-print"
      >
        <YTableTd
          class="executive-table__td executive-table__td_bold"
          :colspan="mainCountColumn"
        >
          Итого:
        </YTableTd>

        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.calculateAssembleTime)"
          class="executive-table__td center"
        >
          {{ getTimeFromMinute(totalInfo?.deficitTime || 0) }}
        </YTableTd>

        <YTableTd
          v-if="
            visibleColumns.includes(tablesEnumConfig.remainingByProductionTask)
          "
          class="executive-table__td center"
        >
          {{ totalInfo?.remainingForPt || 0 }}
        </YTableTd>

        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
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
          v-if="isExistCountColumns"
          class="executive-table__td"
          :colspan="afterCalcCountColumns"
        />
      </YTableRow>

      <Teleport to="body">
        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalShipmentsToIzed`"
          :open="state.isShowOrdersModal"
          :type="state.selectedType"
          @unmount-close="unmountCloseModal"
        />

        <ModalInformation
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalEquipment`"
          :open="state.isShowEquipmentModal"
          @unmount-close="unmountCloseModal"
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
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IExecutiveEquipmentEmit,
  IExecutiveMark,
  IExecutiveTableItem,
  IExecutiveTableProps
} from '@/components/ProductionTask/interface';
import ModalOperationByPt from '@/components/ProductionTask/ModalOperationByPt.vue';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import usePopover from '@/extensions/popover/use-popover';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import TableImage from '@/UI/TableImage.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import getStartTimeClass, {
  getCheckLateStartTime,
  getCheckOverlayStartTime
} from '@/utils/date/get-start-time-class';
import { getTimeFromMinute } from '@/utils/time';
import {
  IzdType,
  ProductionOperationType,
  productionTaskByEquipmentTableConfig,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import { computed, reactive, useTemplateRef, watch } from 'vue';
import draggableComponent from 'vuedraggable';
import ModalProductionTaskByParents from '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import { Table } from '@pksep/yui';

defineOptions({
  name: 'ExecutiveTable'
});

const props = withDefaults(defineProps<IExecutiveTableProps>(), {
  isShowExtensionTime: false,
  searchValue: ''
});

const emit = defineEmits<IExecutiveEquipmentEmit>();

const {
  loadEquipmentForFilter,
  paginate,
  state: stateEquipment,
  getEquipmentById
} = useEquipemntesFilter();

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const { closePopover, togglePopover, state: statePopover } = usePopover();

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
  isShowPTByParentModal: boolean;
  isShowOrdersModal: boolean;
  isShowEquipmentModal: boolean;
  isShowMarkModal: boolean;
  isShowOperationByPtModal: boolean;
  oldPositions: IExecutiveTableItem[];
  positions: IExecutiveTableItem[];
  selectedEntityId: number | null;
  selecteEntityType: StockOrderType | null;
  selectProductionTaskId: number | null;
  searchString: string;
}>({
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowMetalloworkingOperationModal: false,
  isShowAssembleOperationModal: false,
  isShowPTByParentModal: false,
  isShowOrdersModal: false,
  isShowEquipmentModal: false,
  isShowMarkModal: false,
  isShowOperationByPtModal: false,
  selectedMarkItem: null,
  selectedMarkId: null,
  selectedId: null,
  selectedType: null,
  selectedEntityId: null,
  selecteEntityType: null,
  selectProductionTaskId: null,
  oldPositions: [],
  positions: [],
  searchString: props.searchValue
});

const markColumns = [
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
];

const beforeCalcTimeColumns = [
  tablesEnumConfig.number,
  tablesEnumConfig.productionTaskId,
  tablesEnumConfig.responsibleEquipment,
  tablesEnumConfig.productionTaskDueDate,
  tablesEnumConfig.description,
  tablesEnumConfig.createMarkLabel,
  tablesEnumConfig.entityType,
  tablesEnumConfig.image,
  tablesEnumConfig.designation,
  tablesEnumConfig.name,
  tablesEnumConfig.startTime,
  tablesEnumConfig.calculatedCreateTime,
  tablesEnumConfig.calculateNeedsTime,
  tablesEnumConfig.deltaTime
];

const afterCalcTimeColumns = [
  tablesEnumConfig.operationsLength,
  tablesEnumConfig.prevOperation,
  tablesEnumConfig.currentOperation,
  tablesEnumConfig.nextOperation,
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
];

const markCountColumn = computed(() => {
  return markColumns.filter(item => visibleColumns.value.includes(item)).length;
});

const isExistCountColumns = computed(
  () =>
    visibleColumns.value.includes(tablesEnumConfig.calculateAssembleTime) ||
    visibleColumns.value.includes(tablesEnumConfig.remainingByProductionTask) ||
    visibleColumns.value.includes(tablesEnumConfig.orderedByProduction) ||
    visibleColumns.value.includes(tablesEnumConfig.timeToProduction)
);

const dynamicCountColumn = computed<number>(() => {
  let count = visibleColumns.value.length;

  count += 2;

  return count;
});

const mainCountColumn = computed(() => {
  let count = dynamicCountColumn.value;

  if (isExistCountColumns.value) {
    count = 2;

    visibleColumns.value.forEach(item => {
      if (beforeCalcTimeColumns.includes(item)) count++;
    });
  }

  return count;
});
const afterCalcCountColumns = computed(() => {
  let count = 0;
  visibleColumns.value.forEach(item => {
    if (afterCalcTimeColumns.includes(item)) count++;
  });
  return count;
});

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.production_task_by_equipment
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || productionTaskByEquipmentTableConfig
);

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowMetalloworkingOperationModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowOrdersModal = false;
  state.isShowEquipmentModal = false;
  state.isShowMarkModal = false;
  state.isShowOperationByPtModal = false;
  state.isShowPTByParentModal = false;
  state.selectedMarkItem = null;
  state.selectedMarkId = null;
  state.selectedId = null;
  state.selectedType = null;
  state.selectedEntityId = null;
  state.selecteEntityType = null;
  state.selectProductionTaskId = null;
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

const handleSearch = (value: string): void => {
  emit('unmount-search', value);
};

const init = (): void => {
  state.positions = JSON.parse(JSON.stringify(props.items));

  state.oldPositions = JSON.parse(JSON.stringify(props.items));
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    immediate: true
  }
);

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

const handleChangeExecuter = (
  operationPosId: number,
  executerId: string
): void => {
  const executer = getEquipmentById(executerId);

  if (!executer) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  emit('unmount-change-executer', operationPosId, +executerId, executer.name);
};

const handleClickOnOperation = (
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

/**
 * Обрабатывает особый клик на кнопку "Сбросить"
 *
 * Отправляет событие родителю на сброс исполнителя
 * @param idTask
 */
const handleResetExecuter = (operationPosId: number): void => {
  emit('unmount-reset-executer', operationPosId);
};

const handleClickMark = (
  item: IExecutiveTableItem,
  mark: IExecutiveMark
): void => {
  state.selectedMarkId = mark.id;
  handleClickCreateMark(item);
};

const handleChangeOrder = (val: {
  moved: { oldIndex: number; newIndex: number; element: IExecutiveTableItem };
}): void => {
  const newIdx = props.items[val.moved.newIndex].idxByCurrentEquipment;

  emit('unmount-change-idx', val.moved.element.operationPosId, newIdx);
};

const handleLoadOptionsEquipment = (typeOperationId: number): void => {
  if (
    !stateEquipment.optionsByTypeOperationId?.[typeOperationId] ||
    stateEquipment.optionsByTypeOperationId?.[typeOperationId]?.length === 0
  ) {
    loadEquipmentForFilter(typeOperationId);
  }
};

/**
 * Обрабатывает клик по исполнителю
 *
 * Открывает модально окно исполнителя (пользователя / оборудования)
 * @param position
 */
const handleClickOnExecuter = (position: IExecutiveTableItem): void => {
  if (!position.executerEntity) return;

  state.selectedId = position.executerEntity.id;

  if (position.executerType === ExecutiveTypeEnum.equipment) {
    state.isShowEquipmentModal = true;
  }
};

const openModalPTByParents = (item: IExecutiveTableItem): void => {
  state.selectedEntityId = item.entityId;
  state.selectedType = item.type;
  state.isShowPTByParentModal = true;
};

const openShipmentsModal = (item: IExecutiveTableItem): void => {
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
.executive-table {
  color: var(--text-color);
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

.executive-table__th_pt {
  width: 90px;
}

.executive-table__th_drag {
  width: 32px;
}

.executive-table__th_image,
.executive-table__th_designation,
.executive-table__th_time-to-prepare {
  width: 140px;
  min-width: 140px;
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
  position: relative;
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

.executive-table__date-execution-mark {
  width: 110px;
}

.executive-table__date-execution-mark:last-child {
  width: 109px;
}

.executive-table__time-mark {
  width: 130px;
}

.executive-table__time-mark:last-child {
  width: 129px;
}

.executive-table__complited-mark {
  width: 99px;
}

.drag-handle {
  color: var(--border-color);
}

.drag-handle_active {
  color: var(--text-light-color);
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

.executive-table__row_result {
  position: sticky;
  z-index: 1;
  bottom: 0;
  background-color: var(--white);
}

.executive-table__executer-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 5px;
}
.executive-table__executer-empty {
  display: flex;
  justify-content: center;
}

.executive-table__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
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

@media print {
  .executive-table__th_image,
  .executive-equipment__col_image {
    width: 140px !important;
  }

  .executive-table__table-image {
    width: 85px !important;
  }
}
</style>
