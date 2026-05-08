<template>
  <YTable
    ref="table"
    class="operation-table"
    data-testid="OperationTable-table"
    data-tour-id="OperationTableProductionMO-Table"
    :column-count="dynamicCountColumn - 1"
    @unmount-scroll="handlePaginate"
  >
    <template #colspan>
      <!-- popover -->
      <col class="no-print" style="width: 28px" />

      <!-- № -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.number)"
        style="width: 60px"
      />

      <!-- Номер ПЗ сборки -->
      <col
        v-if="
          visibleColumns.includes(tablesEnumConfig.relativeProductionTaskId)
        "
        style="width: 70px"
      />

      <!-- Дата выполнения ПЗ -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)"
        style="width: 100px"
      />

      <!-- Изображение -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.image)"
        style="width: 145px"
      />

      <!-- Обозначение -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.designation)"
        style="width: 110px"
      />

      <!-- Наименование -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.name)"
        style="width: 185px"
      />

      <!-- Начало работ по ПЗ сборки -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
        style="width: 100px"
      />

      <!-- Требуемое время готовности -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
        style="width: 100px"
      />

      <!-- Расчетная дата изготовления -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
        style="width: 120px"
      />

      <!-- Дефицит по ПЗ -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)"
        style="width: 110px"
      />

      <!-- Заказано по ПЗ МО -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
        style="width: 90px"
      />

      <!-- Заказано на производстве  -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
        style="width: 120px"
      />

      <!-- Операции кол-во -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
        style="width: 90px"
      />

      <!-- Операции -->
      <template v-if="visibleColumns.includes(tablesEnumConfig.operationList)">
        <col v-for="i in getMaxLengthOperation" :key="i" style="width: 135px" />
      </template>

      <!-- 1 шт -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
        style="width: 90px"
      />

      <!-- Все -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
        style="width: 90px"
      />

      <!-- Оставшиеся -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
        style="width: 105px"
      />
    </template>

    <template #head>
      <YHeadTableRow
        data-testid="OperationTable-theadRow"
        data-tour-id="OperationTableProductionMO-TheadRow"
      >
        <YTableTh
          class="no-print"
          data-testid="OperationTable-Popover"
          data-tour-id="OperationTableProductionMO-Popover"
          rowspan="2"
          style="height: 30px"
        />

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.number)"
          data-testid="OperationTable-thNumber"
          data-tour-id="OperationTableProductionMO-thNumber"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.number)
          }"
        >
          №
        </YTableTh>

        <YTableTh
          v-if="
            visibleColumns.includes(tablesEnumConfig.relativeProductionTaskId)
          "
          data-testid="OperationTable-thProductionTaskNumber"
          data-tour-id="OperationTableProductionMO-thProductionTaskNumber"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.relativeProductionTaskId
            )
          }"
        >
          Номер ПЗ сборки
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)"
          data-testid="OperationTable-thProductionTaskFinishDate"
          data-tour-id="OperationTableProductionMO-thProductionTaskFinishDate"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.productionTaskDueDate
            )
          }"
        >
          Дата выполнения ПЗ
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.image)"
          data-testid="OperationTable-thImage"
          data-tour-id="OperationTableProductionMO-thImage"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.image)
          }"
        >
          Изображение
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.designation)"
          data-testid="OperationTable-thDesignation"
          data-tour-id="OperationTableProductionMO-thDesignation"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.designation)
          }"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.name)"
          data-testid="OperationTable-thName"
          data-tour-id="OperationTableProductionMO-thName"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.name)
          }"
        >
          Наименование
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
          data-testid="OperationTable-thStartDate"
          data-tour-id="OperationTableProductionMO-thStartDate"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.startTime)
          }"
        >
          Начало работ по ПЗ сборки
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
          data-testid="OperationTable-thUrgencyDate"
          data-tour-id="OperationTableProductionMO-thUrgencyDate"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.calculatedCreateTime
            )
          }"
        >
          Требуемое время готовности
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
          data-testid="OperationTable-thPlanDate"
          data-tour-id="OperationTableProductionMO-thPlanDate"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.calculateNeedsTime
            )
          }"
        >
          Расчетная дата изготовления
        </YTableTh>

        <YTableTh
          v-if="
            visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)
          "
          data-testid="OperationTable-thNeedDeficitCount"
          data-tour-id="OperationTableProductionMO-thNeedDeficitCount"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.deficitByProductionTask
            )
          }"
        >
          Дефицит по ПЗ
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
          data-testid="OperationTable-thOrderedProductionTaskMO"
          data-tour-id="OperationTableProductionMO-thOrderedProductionTaskMO"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.orderedByProduction
            )
          }"
        >
          Заказано по ПЗ МО
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
          data-testid="OperationTable-thOrdered"
          data-tour-id="OperationTableProductionMO-thOrdered"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.ordered)
          }"
        >
          Заказано на производстве
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
          data-testid="OperationTable-thOperations-count"
          data-tour-id="OperationTableProductionMO-thOperations-count"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.operationsLength
            )
          }"
        >
          Операции
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.operationList)"
          data-testid="OperationTable-thOperations"
          data-tour-id="OperationTableProductionMO-thOperations"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.operationList)
          }"
          :colspan="getMaxLengthOperation"
        >
          Операции
        </YTableTh>

        <YTableTh
          v-if="
            visibleColumns.includes(tablesEnumConfig.totalTime) ||
            visibleColumns.includes(tablesEnumConfig.totalRemainingTime) ||
            visibleColumns.includes(tablesEnumConfig.totalTimePerItem)
          "
          class="operation-table__th operation-table__th_time"
          data-testid="OperationTable-thExecutionTime"
          data-tour-id="OperationTableProductionMO-thExecutionTime"
          style="height: 30px"
          :class="{
            'selected-th':
              selectedColumns.has(tablesEnumConfig.totalTime) ||
              selectedColumns.has(tablesEnumConfig.totalRemainingTime) ||
              selectedColumns.has(tablesEnumConfig.totalTimePerItem)
          }"
          :colspan="countNotIncludeColumns"
        >
          Время выполнения, ч/мин
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="operation-table__head-row operation-table__head-row_time"
        data-testid="OperationTable-theadRow-2"
      >
        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
          class="operation-table__th operation-table__cell_per-item"
          data-testid="OperationTable-thItemTime"
          data-tour-id="OperationTableProductionMO-thItemTime"
          style="
            color: var(--primary-color);
            height: 50px;
            border-left: 1px solid var(--border-color);
          "
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.totalTimePerItem
            )
          }"
        >
          1 шт
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
          class="operation-table__th operation-table__cell_total"
          data-testid="OperationTable-thAllTime"
          data-tour-id="OperationTableProductionMO-thAllTime"
          style="
            color: var(--primary-color);
            height: 50px;
            padding-inline: 22px !important;
          "
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.totalTime)
          }"
        >
          Все
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
          class="operation-table__th operation-table__cell_left"
          data-testid="OperationTable-thLeftTime"
          data-tour-id="OperationTableProductionMO-thLeftTime"
          style="color: var(--primary-color); height: 50px"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.totalRemainingTime
            )
          }"
        >
          Оставшиеся
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="no-print"
        data-testid="OperationTable-SearchInput"
        data-tour-id="OperationTableProductionMO-SearchInput"
        placeholder="Поиск по обозначению и наименованию"
        style="width: 590px"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>
    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 20" :key="l" class="operation-table__row">
          <!-- popover -->
          <YTableTd class="operation-table__td">
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- № -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.number)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Номер ПЗ сборки -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.relativeProductionTaskId)
            "
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Дата выполнения ПЗ -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)
            "
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Изображение -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.image)"
            class="operation-table__td"
          >
            <YSkeleton
              class="operation-table__skeleton operation-table__skeleton_image"
            />
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.designation)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.name)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Начало работ по ПЗ сборки -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Требуемое время готовности -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)
            "
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Расчетная дата изготовления -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Дефицит по ПЗ-->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)
            "
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Заказано по ПЗ МО -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Заказано -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Операции кол-во -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Операции -->
          <template
            v-if="visibleColumns.includes(tablesEnumConfig.operationList)"
          >
            <YTableTd
              v-for="i in getMaxLengthOperation"
              :key="i"
              class="operation-table__td operation-table__td_operation"
            >
              <YSkeleton
                class="operation-table__skeleton operation-table__skeleton_operation"
              />
            </YTableTd>
          </template>
          <!-- 1 шт -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
            class="operation-table__td operation-table__cell_per-item"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Все -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
            class="operation-table__td operation-table__cell_total"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Оставшиеся -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
            class="operation-table__td operation-table__cell_left"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(item, inx) of items"
          :key="`${item.productionTaskId}-${item.detalId}`"
          class="td-row operation-table__row"
          data-testid="OperationTable-tbodyRow"
          is-observed
          :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
        >
          <template #default>
            <!-- Действия -->
            <YTableTd
              class="center no-print"
              data-testid="OperationTable-Popover"
              @click="openPopover(item.detalId)"
              @click.stop
            >
              <div class="center_block">
                <YPopover
                  tooltip="Заказы и др."
                  :is-show="state.openPopover[item.detalId]"
                  :options="[
                    {
                      value: 'Заказы',
                      function: () => openShipments(item)
                    },
                    {
                      value: 'Производственные задания',
                      function: () => {
                        state.selectProductionTaskId = item.productionTaskId;
                        state.isShowProductionTaskModal = true;
                      }
                    },
                    {
                      value: 'Принадлежность',
                      function: () =>
                        (state.selectNeedShipmentDetalId = item.detalId)
                    },

                    {
                      value: 'ПЗ по родителям',
                      function: () => {
                        handleClickOnParentPT(item.detalId);
                      }
                    }
                  ]"
                  @close="() => (state.openPopover[item.detalId] = false)"
                />
              </div>
            </YTableTd>

            <!-- № -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.number)"
              class="center"
              data-testid="OperationTable-tdNumber"
            >
              {{ inx + 1 }}
            </YTableTd>

            <!-- Номер ПЗ сборки -->
            <YTableTd
              v-if="
                visibleColumns.includes(
                  tablesEnumConfig.relativeProductionTaskId
                )
              "
              class="center"
              data-testid="OperationTable-tdProductionTaskNumber"
              >{{ item.productionTaskId }}</YTableTd
            >

            <!-- Дата выполнения ПЗ -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)
              "
              class="center"
              data-testid="OperationTable-tdProductionTaskFinishDate"
              >{{ getLocalDate(item.productionTaskDueDate) }}</YTableTd
            >

            <!-- Изображение -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.image)"
              class="center"
              data-testid="OperationTable-tdImage"
            >
              <TableImage
                class="operation-table__image"
                :ava-alt="item?.detalAva"
                :ava-path="item?.detalAva"
                :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
              />
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.designation)"
              data-testid="OperationTable-tdDesignation"
            >
              {{ item.detalDesignation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.name)"
              class="link"
              data-testid="OperationTable-tdName"
              @click="openModal(item.detalId)"
            >
              {{ item.detalName }}
              <AlertTriangle
                v-if="item?.entity?.attention"
                :text="item?.entity?.description"
              />
              <DiscontinuedIcon v-if="item.entity?.discontinued" />
            </YTableTd>

            <!-- Начало работ по ПЗ сборки -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
              class="center operation-table-production-mo__td"
              data-testid="OperationTable-tdStartDate"
              :class="[
                getStartTimeClass(item.startTime, item.firstPlanReadyDate)
              ]"
            >
              {{ getLocalDateAndTime(item.startTime, true) }}

              <TableTimeAttentionIcon
                v-if="
                  getStartTimeClass(item.startTime, item.firstPlanReadyDate)
                "
                class="operation-table-production-mo__icon_time"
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

            <!-- Требуемое время готовности -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)
              "
              class="center operation-table-production-mo__td"
              data-testid="OperationTable-tdUrgencyDate"
              :class="{
                link: item.startTime
              }"
              @click="handleClickOnRequiredTime(item)"
            >
              {{
                item.startTime ? getLocalDateAndTime(item.startTime, true) : '-'
              }}
            </YTableTd>

            <!-- Расчетная дата изготовления -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)
              "
              class="operation-table-production-mo__td"
              data-testid="OperationTable-tdPlanDate"
              :class="[
                'center',
                getAlertDateClass(item.calculateNeedsTime, item.startTime),
                {
                  color_red: getAlertIsNotExistMainTime(
                    item.detalTechProcess?.operations
                  )
                }
              ]"
            >
              {{
                item.calculateNeedsTime
                  ? getLocalDateAndTime(item.calculateNeedsTime, true)
                  : '-'
              }}

              <TableTimeAttentionIcon
                v-if="
                  item.isHasIncorrectDate ||
                  getAlertDateClass(
                    item.calculateNeedsTime,
                    item.calculatedCreateTime
                  )
                "
                class="operation-table-production-mo__icon_time"
                :tooltip="
                  getDateTooltip([
                    [
                      item.isHasIncorrectDate,
                      DateAlertMessage.lateNextOperation
                    ],
                    [
                      getAlertDateClass(
                        item.calculateNeedsTime,
                        item.calculatedCreateTime
                      ),
                      DateAlertMessage.latePrepare
                    ]
                  ])
                "
              />

              <TableIsNotExistTimeIcon
                v-if="
                  getAlertIsNotExistMainTime(item.detalTechProcess?.operations)
                "
                class="operation-table-production-mo__icon operation-table-production-mo__icon_not-exist"
              />
            </YTableTd>

            <!-- Дефицит по ПЗ -->
            <YTableTd
              v-if="
                visibleColumns.includes(
                  tablesEnumConfig.deficitByProductionTask
                )
              "
              class="center"
              data-testid="OperationTable-tdNeedDeficitCount"
            >
              {{ item.deficitByDetal }}
            </YTableTd>

            <!-- Заказано по ПЗ МО -->

            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.orderedByProduction)
              "
              class="center"
              data-testid="OperationTable-tdOrderedProductionTaskMO"
            >
              {{ item.shipmentByProductionTask || 0 }}
            </YTableTd>

            <!-- Заказано -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
              class="center"
              data-testid="OperationTable-tdOrdered"
            >
              {{ item.actualCount }}
            </YTableTd>

            <!-- Операции -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
              class="center"
              data-testid="OperationTable-tdOperations-count"
              :class="{ link: !!item.detalTechProcess?.operations?.length }"
              @click="openOperationPath(item)"
            >
              {{ item.detalTechProcess?.operations?.length || '-' }}
            </YTableTd>

            <!-- Операции -->
            <template
              v-if="visibleColumns.includes(tablesEnumConfig.operationList)"
            >
              <TableTdOperationExtension
                v-for="(operation, operInx) of drawOperations(item)"
                :id="operation.id"
                :key="`oper_${operInx}`"
                class="operation-table-production-mo__td operation-table-production-mo__td_operation"
                :count="operation.actualCount"
                :date-execute="operation.calculateNeedsTime"
                :execution-time="operation.minutesToDo"
                :finished-count="operation.markCreated"
                :is-correct-date="operation.isCorrectDate"
                :is-has-material="item.isHasMaterial"
                :is-show-material-info="operInx === 0"
                :main-time="operation.mainTime"
                :prev-date-execute="
                  drawOperations(item)?.[operInx - 1]?.calculateNeedsTime
                "
                :start-time="item.startTime"
                @unmount-click="
                  operationId =>
                    handleClickOnOperation(
                      operationId,
                      item.detalProductionTaskId,
                      item.metalloworkingDetalId,
                      StockOrderType.metall,
                      item.shipmentByProductionTask || 0
                    )
                "
              >
                {{ operation.full_name }}
              </TableTdOperationExtension>
            </template>

            <!-- 1 шт -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
              class="center operation-table__cell_per-item"
              data-testid="OperationTable-tdItemTime"
            >
              {{ getTimeFromMinute(item.totalTimePerItem) }}
            </YTableTd>

            <!-- Все по ПЗ -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
              class="center operation-table__cell_total"
              data-testid="OperationTable-tdAllTime"
            >
              {{ getTimeFromMinute(item.totalTime) }}
            </YTableTd>

            <!-- Осталось на ПЗ -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
              "
              class="center operation-table__cell_left"
              data-testid="OperationTable-tdLeftTime"
            >
              {{ getTimeFromMinute(item.totalRemainingTime) }}
            </YTableTd>
          </template>

          <template #skeleton>
            <!-- popover -->
            <YTableTd class="operation-table__td">
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- № -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.number)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Номер ПЗ сборки -->
            <YTableTd
              v-if="
                visibleColumns.includes(
                  tablesEnumConfig.relativeProductionTaskId
                )
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Дата выполнения ПЗ -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Изображение -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.image)"
              class="operation-table__td"
            >
              <YSkeleton
                class="operation-table__skeleton operation-table__skeleton_image"
              />
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.designation)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.name)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Начало работ по ПЗ сборки -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Требуемое время готовности -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Расчетная дата изготовления -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Дефицит по ПЗ-->
            <YTableTd
              v-if="
                visibleColumns.includes(
                  tablesEnumConfig.deficitByProductionTask
                )
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Заказано по ПЗ МО -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.orderedByProduction)
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Заказано -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Операции кол-во -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Операции -->
            <template
              v-if="visibleColumns.includes(tablesEnumConfig.operationList)"
            >
              <YTableTd
                v-for="i in getMaxLengthOperation"
                :key="i"
                class="operation-table__td operation-table__td_operation"
              >
                <YSkeleton
                  class="operation-table__skeleton operation-table__skeleton_operation"
                />
              </YTableTd>
            </template>

            <!-- 1 шт -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
              class="operation-table__td operation-table__cell_per-item"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Все -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
              class="operation-table__td operation-table__cell_total"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Оставшиеся -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
              "
              class="operation-table__td operation-table__cell_left"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>
          </template>
        </YTableRow>

        <YTableRow v-if="isPaginating" class="operation-table__row">
          <!-- popover -->
          <YTableTd class="operation-table__td">
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- № -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.number)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Номер ПЗ сборки -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.relativeProductionTaskId)
            "
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Дата выполнения ПЗ -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)
            "
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Изображение -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.image)"
            class="operation-table__td"
          >
            <YSkeleton
              class="operation-table__skeleton operation-table__skeleton_image"
            />
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.designation)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.name)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Начало работ по ПЗ сборки -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.startTime)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Требуемое время готовности -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)
            "
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Расчетная дата изготовления -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Дефицит по ПЗ-->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)
            "
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Заказано по ПЗ МО -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Заказано -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Операции кол-во -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
            class="operation-table__td"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Операции -->
          <template
            v-if="visibleColumns.includes(tablesEnumConfig.operationList)"
          >
            <YTableTd
              v-for="i in getMaxLengthOperation"
              :key="i"
              class="operation-table__td operation-table__td_operation"
            >
              <YSkeleton
                class="operation-table__skeleton operation-table__skeleton_operation"
              />
            </YTableTd>
          </template>

          <!-- 1 шт -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
            class="operation-table__td operation-table__cell_per-item"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Все -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
            class="operation-table__td operation-table__cell_total"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <!-- Оставшиеся -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
            class="operation-table__td operation-table__cell_left"
          >
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-if="items.length"
          class="td-row operation-table__row operation-table__row_result result-row"
          data-testid="OperationTable-tbodyRow"
        >
          <!-- Итого -->
          <YTableTd
            class="operation-table__td operation-table__td_result"
            :colspan="mainCountColumn"
          >
            Итого:
          </YTableTd>

          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
            class="operation-table__td operation-table__cell operation-table__cell_per-item center"
          >
            {{ getTimeFromMinute(totalTimePerItem) }}
          </YTableTd>

          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
            class="operation-table__td operation-table__cell operation-table__cell_total center"
          >
            {{ getTimeFromMinute(totalTime) }}
          </YTableTd>

          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
            class="operation-table__td operation-table__cell operation-table__cell_left center"
          >
            {{ getTimeFromMinute(totalRemainingTime) }}
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalDetal
          :id="state.selectDetalId"
          :data-testid="`OperationTable-ModalDetal${state.selectDetalId}`"
          :open="state.openDetal"
          @unmount="state.openDetal = false"
        />

        <ModalShipmentsToIzed
          :id="state.entityIdForShipment"
          :open="state.isShowOrdersModal"
          :type="EntityTypes.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.metaloworkingId"
          :open="state.showOperationPathModal"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-close="unmountCloseModal"
          @unmount-mark-ban="unmountBanMark"
        />

        <ModalOneProductionTaskNew
          :id="state.selectProductionTaskId"
          :open="state.isShowProductionTaskModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectNeedShipmentDetalId"
          :open="!!state.selectNeedShipmentDetalId"
          :type="IzdType.detal"
          @unmount-close="state.selectNeedShipmentDetalId = null"
        />

        <ModalProductionTaskByParents
          :id="state.selectDetalId"
          :open="state.isShowProductionTaskByParentsModal"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationByPt
          :entity-id="state.selectedEntityId"
          :entity-type="state.selecteEntityType"
          :open="state.isShowOperationByPtModal"
          :operation-id="state.selectedId"
          :production-task-id="state.selectProductionTaskId"
          @unmount-close="unmountCloseModal"
        />

        <ModalWorkersForIzd
          :izd="state.workersForIzd"
          :open="state.isShowWorkersForIzd"
          :type="state.workersForIzd?.type"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipments
          :id-shipments="state.selectedId"
          :open="state.isShowShipmentsModal"
          @unmount-close="unmountCloseModal"
        />

        <Loader v-if="state.loader" />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, reactive, useTemplateRef } from 'vue';
import {
  StockOrderType,
  ModelOperation,
  ModelMarks,
  IGetDeficitsDetalByProductionTask,
  EntityTypes,
  IzdType,
  ActionEntityTypes,
  tablesEnumConfig,
  metalDeficitByAssembleTableConfig
} from '@pksep/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import {
  IOperationTabelProps,
  IOperationTableEmit
} from '@/components/OnlineBoard/interfaces/interface';
import { useProductionTaskStore } from '@/stores/production-task';
import { showMessage } from '@/utils';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getTimeFromMinute } from '@/utils/time';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import getStartTimeClass, {
  getCheckLateStartTime,
  getCheckOverlayStartTime
} from '@/utils/date/get-start-time-class';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';
import Loader from '@/UI/Loader.vue';
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import { Table } from '@pksep/yui';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);
const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);
const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('../Sclad/ModalNeedShipmentsToSclad.vue')
);
const ModalProductionTaskByParents = defineAsyncComponent(
  () =>
    import(
      '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue'
    )
);
const ModalOperationByPt = defineAsyncComponent(
  () => import('@/components/ProductionTask/ModalOperationByPt.vue')
);
const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);
const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);

const props = defineProps<IOperationTabelProps>();

const emit = defineEmits<IOperationTableEmit>();

const { fetchGetRelativeDateForEntity } = useProductionTask();
const productionTaskStore = useProductionTaskStore();

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const dynamicCountColumn = computed<number>(() => {
  const assIncludeColumns = [
    tablesEnumConfig.startTime,
    tablesEnumConfig.entityType,
    tablesEnumConfig.readyToComplect
  ];

  let count = visibleColumns.value.length;

  count += 1;

  assIncludeColumns.forEach(item => {
    if (visibleColumns.value.includes(item)) {
      count -= 1;
    }
  });

  let countOperation = 0;
  if (visibleColumns.value.includes(tablesEnumConfig.operationList)) {
    for (const item of props.items) {
      countOperation = Math.max(
        countOperation,
        item?.detalTechProcess?.operations?.length || 0
      );
    }
  }
  count += countOperation;

  return count;
});

const mainCountColumn = computed(() => {
  let count = dynamicCountColumn.value;

  count -= countNotIncludeColumns.value;

  if (visibleColumns.value.includes(tablesEnumConfig.operationList)) count--;

  return count;
});

const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    const size = item.detalTechProcess?.operations?.length || 0;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.metalworking_deficit_by_assemble
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || metalDeficitByAssembleTableConfig
);

const countNotIncludeColumns = computed(() => {
  const notIncludeColumns = [
    tablesEnumConfig.totalTimePerItem,
    tablesEnumConfig.totalTime,
    tablesEnumConfig.totalRemainingTime
  ];

  let count = 0;
  notIncludeColumns.forEach(item => {
    if (visibleColumns.value.includes(item)) {
      count += 1;
    }
  });

  return count;
});

const state = reactive({
  searchString: props.searchString,
  selectProduct: null,
  selectDetalId: null,
  selectNeedShipmentDetalId: null,
  selectedId: null,
  selectedEntityId: null,
  selecteEntityType: null,
  loader: false,

  openDetal: false,
  entityTypeForShipment: StockOrderType.metall,
  openPopover: {},
  entityIdForShipment: null,
  getAllCount: computed(() => productionTaskStore.getOnlineBoardCount),
  metaloworkingId: null,
  selectProductionTaskId: null,
  showOperationPathModal: false,
  isShowOrdersModal: false,
  isShowProductionTaskByParentsModal: false,
  isShowProductionTaskModal: false,
  isShowOperationByPtModal: false,
  isShowWorkersForIzd: false,
  isShowShipmentsModal: false,
  workersForIzd: null
});

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

const unmountBanMark = (mark: ModelMarks): void => {
  if (state.metaloworkingId)
    emit('unmount-ban-mark', mark, state.metaloworkingId);
};

const unmountChangeOperations = (operations: ModelOperation[]): void => {
  if (state.metaloworkingId)
    emit('unmount-change-operations', operations, state.metaloworkingId);
};

/**
 * Обрабатывает клик по дейсвтию "ПЗ по родителям"
 *
 * Открывает модальное окно со список пз родителей
 * @param id
 */
const handleClickOnParentPT = (id: number): void => {
  state.selectDetalId = id;
  state.isShowProductionTaskByParentsModal = true;
};

const drawOperations = (item: IGetDeficitsDetalByProductionTask) => {
  const operations = item.detalTechProcess?.operations || [];
  const differenseSize = getMaxLengthOperation.value - operations?.length;
  if (differenseSize) {
    const generateEmptyOperation = new Array(differenseSize).fill(0);
    return operations.concat(generateEmptyOperation);
  }

  return operations;
};

const openModal = (detalId: number) => {
  state.openDetal = true;
  state.selectDetalId = detalId;
};

const openShipments = (item: IGetDeficitsDetalByProductionTask): void => {
  state.entityIdForShipment = item.detalId;
  state.isShowOrdersModal = true;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const unmountCloseModal = (): void => {
  state.metaloworkingId = null;
  state.showOperationPathModal = false;
  state.isShowOrdersModal = false;
  state.isShowProductionTaskByParentsModal = false;
  state.selectDetalId = null;
  state.isShowOperationByPtModal = false;
  state.isShowProductionTaskModal = false;
  state.isShowShipmentsModal = false;
  state.isShowWorkersForIzd = false;
  state.selectedId = null;
  state.selecteEntityType = null;
  state.selectedEntityId = null;
  state.selectProductionTaskId = null;
};

// Открывает связанный объект для требуемого времени только при наличии даты старта.
const handleClickOnRequiredTime = async (
  item: IGetDeficitsDetalByProductionTask
): Promise<void> => {
  if (!item.startTime) return;

  state.selectedId = item.detalId;

  state.selecteEntityType = IzdType.detal;

  try {
    state.loader = true;
    const response = await fetchGetRelativeDateForEntity(
      item.detalId,
      IzdType.detal
    );

    switch (response.relativeType) {
      case ActionEntityTypes.production_task:
        state.selectProductionTaskId = response.relativeId;
        state.isShowProductionTaskModal = true;
        break;

      case ActionEntityTypes.cbed:
      case ActionEntityTypes.product:
      case ActionEntityTypes.detal:
        state.selectDetalId = item.detalId;
        state.isShowProductionTaskByParentsModal = true;
        break;

      case ActionEntityTypes.shipment:
        state.selectedId = response.relativeId;
        state.isShowShipmentsModal = true;
        break;

      case ActionEntityTypes.stock_order:
        state.workersForIzd = {
          id: item.detalId,
          type: IzdType.detal
        };

        state.isShowWorkersForIzd = true;

        break;

      default:
        break;
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.loader = false;
  }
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

  state.selectedId = operationId;
  state.selecteEntityType = entityType;
  state.selectedEntityId = entityId;
  state.selectProductionTaskId = productionTaskId;
  state.isShowOperationByPtModal = true;
};

const openOperationPath = (entity: IGetDeficitsDetalByProductionTask) => {
  if (
    !entity.detalTechProcess?.operations?.length ||
    !entity.metalloworkingDetalId
  )
    return showMessage('', 'Нет Технологической операции!', 'w');

  state.metaloworkingId = entity.metalloworkingDetalId;
  state.showOperationPathModal = true;
};

const handleSearch = (val: string) => {
  emit('unmount-search', val);
};
const handlePaginate = (event: Event) => {
  emit('unmount-pagination', event);
};
</script>

<style scoped>
.operation-table {
  height: calc(100vh - 369px);
  color: var(--text-color);
}

.founded-operation {
  border: 1.5px solid var(--text-color) !important;
}

.table-th {
  line-height: 18px !important;
}

.operation {
  padding: 6.5px 8px;

  & p {
    margin: 0;
  }

  & span {
    font-weight: 700;
  }

  & .center_block {
    margin-block: 5px;
    gap: 5px;
    font-weight: 700;
  }

  & .operation-duration-time {
    font-size: 12px;
  }

  & .operation-end-time {
    font-weight: 400;
  }
}

td {
  overflow-wrap: anywhere;
  height: 125px;
}

.operation-table__row_result td {
  height: auto;
}

th {
  padding-inline: 5px !important;
}

.operation-table__th_time {
  hyphens: auto;
}

.operation-table__th_time,
.operation-table__cell_left,
.operation-table__cell_per-item,
.operation-table__cell_total,
.operation-table__row_result > * {
  position: sticky;
}

td.operation-table__cell_total,
td.operation-table__cell_per-item,
td.operation-table__cell_left,
.operation-table__row_result > * {
  background: var(--white);
  transition: all 0.2s ease;
}

.operation-table__row:hover
  :is(
    td.operation-table__cell_total,
    td.operation-table__cell_per-item,
    td.operation-table__cell_left,
    .operation-table__row_result > *
  ) {
  background-color: var(--primary-hover-light-color);
}

.operation-table__th_time,
.operation-table__cell_left,
.operation-table__cell_per-item,
.operation-table__cell_total {
  right: 0;
}

.operation-table:has(.operation-table__cell_left).operation-table:has(
    .operation-table__cell_total
  )
  .operation-table__cell_per-item {
  right: 195px;
}

.operation-table:has(.operation-table__cell_left) .operation-table__cell_total,
.operation-table:has(.operation-table__cell_left)
  .operation-table__cell_per-item {
  right: 105px;
}

.operation-table:has(.operation-table__cell_total)
  .operation-table__cell_per-item {
  right: 90px;
}

.operation-table__row_result > td.operation-table__td {
  bottom: 0;
}

.operation-table__td_result {
  font-size: 16px;
  font-weight: 700;
}

.operation-table__image {
  --width: 100px;
  --height: 100px;
}

.operation-table-production-mo__td {
  position: relative;
}

.operation-table-production-mo__td_operation {
  height: 125px;
}

.operation-table-production-mo__icon {
  color: var(--text-color);
}

.operation-table-production-mo__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.operation-table-production-mo__icon_not-exist {
  position: absolute;
  right: 8px;
  bottom: 8px;
}

.operation-table__td_operation {
  position: relative;
}

.operation-table__skeleton {
  min-height: 1lh;
}

.operation-table__skeleton_image {
  width: 100px;
  height: 100px;
  margin: 0 auto;
}

.operation-table__skeleton_operation {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
</style>
