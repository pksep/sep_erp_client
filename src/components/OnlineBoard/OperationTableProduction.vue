<template>
  <div data-testid="OperationTableProduction-root">
    <YTable
      class="operation-table"
      data-testid="OperationTableProduction-table"
      :column-count="dynamicCountColumn"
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

        <!-- Номер Пз -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
          style="width: 65px"
        />

        <!-- Дата выполнения -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)"
          style="width: 100px"
        />

        <!-- popover -->
        <col class="no-print" style="width: 28px" />

        <!-- Изображение -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.image)"
          style="width: 145px"
        />

        <!-- Обозначение -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.designation)"
          style="width: 130px"
        />

        <!-- Наименование -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.name)"
          style="width: 160px"
        />

        <!-- Тип -->
        <col
          v-if="
            props.workingType === StockOrderType.ass &&
            visibleColumns.includes(tablesEnumConfig.entityType)
          "
          style="width: 50px"
        />

        <!-- Начал работ -->
        <col
          v-if="
            props.workingType === StockOrderType.ass &&
            visibleColumns.includes(tablesEnumConfig.startTime)
          "
          style="width: 100px"
        />

        <!-- Требуемое время готовности -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
          style="width: 100px"
        />

        <!-- Расчётная дата изготовления -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
          style="width: 110px"
        />

        <!-- Дата плановой готовности склада -->
        <col
          v-if="
            visibleColumns.includes(tablesEnumConfig.warehouseReadinessDate)
          "
          style="width: 100px"
        />

        <!-- Дата плановой отгрузки -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.dateShipment)"
          style="width: 100px"
        />

        <!-- Заказано по ПЗ -->
        <col
          v-if="
            visibleColumns.includes(
              tablesEnumConfig.deficitByCurrentProductionTask
            )
          "
          style="width: 100px"
        />

        <!-- Заказано по всем ПЗ -->
        <col
          v-if="
            visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)
          "
          style="width: 90px"
        />

        <!-- Заказано на производстве  -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
          style="width: 120px"
        />

        <!-- Готово к комплектации -->
        <col
          v-if="
            props.workingType === StockOrderType.ass &&
            visibleColumns.includes(tablesEnumConfig.readyToComplect)
          "
          style="width: 135px"
        />

        <!-- Операции -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
          style="width: 90px"
        />

        <!-- Список операций -->
        <template
          v-if="visibleColumns.includes(tablesEnumConfig.operationList)"
        >
          <col
            v-for="i in getMaxLengthOperation"
            :key="i"
            style="width: 135px"
          />
        </template>

        <!-- 1 шт -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
          style="width: 90px"
        />

        <!-- Все по ПЗ -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
          style="width: 90px"
        />

        <!-- Осталось на ЗП -->
        <col
          v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
          style="width: 105px"
        />
      </template>
      <template #head>
        <YHeadTableRow data-testid="OperationTableProduction-theadRow">
          <YTableTh
            class="no-print"
            data-testid="OperationTableProduction-Popover"
            data-tour-id="OperationTableProduction-Popover"
            rowspan="2"
            style="height: 30px"
          />

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.number)"
            data-testid="OperationTableProduction-thNumber"
            data-tour-id="OperationTableProduction-thNumber"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.number)
            }"
            >№</YTableTh
          >

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
            data-testid="OperationTableProduction-th-number-order"
            data-tour-id="OperationTableProduction-th-number-order"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.productionTaskId
              )
            }"
          >
            Номер ПЗ
          </YTableTh>

          <YTableTh
            v-if="
              visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)
            "
            data-testid="OperationTableProduction-th-date"
            data-tour-id="OperationTableProduction-th-date"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.productionTaskDueDate
              )
            }"
          >
            Дата выполнения
          </YTableTh>

          <YTableTh
            class="no-print"
            data-testid="OperationTableProduction-Prodoction-Popover"
            data-tour-id="OperationTableProduction-Prodoction-Popover"
            rowspan="2"
            style="height: 30px"
          />

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.image)"
            id="th8"
            data-testid="OperationTableProduction-thImage"
            data-tour-id="OperationTableProduction-thImage"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.image)
            }"
          >
            <p>Изображение</p>
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.designation)"
            data-testid="OperationTableProduction-thDesignation"
            data-tour-id="OperationTableProduction-thDesignation"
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
            data-testid="OperationTableProduction-thName"
            data-tour-id="OperationTableProduction-thName"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.name)
            }"
            >Наименование</YTableTh
          >

          <YTableTh
            v-if="
              props.workingType === StockOrderType.ass &&
              visibleColumns.includes(tablesEnumConfig.entityType)
            "
            data-testid="OperationTableProduction-thType"
            data-tour-id="OperationTableProduction-thType"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.entityType)
            }"
          >
            Тип
          </YTableTh>

          <YTableTh
            v-if="
              props.workingType === StockOrderType.ass &&
              visibleColumns.includes(tablesEnumConfig.startTime)
            "
            data-testid="OperationTableProduction-startTime"
            data-tour-id="OperationTableProduction-startTime"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.startTime)
            }"
          >
            Начало работ
          </YTableTh>

          <YTableTh
            v-if="
              visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)
            "
            data-testid="OperationTableProduction-calculateNeedsTime"
            data-tour-id="OperationTableProduction-calculateNeedsTime"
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
            data-testid="OperationTableProduction-calculatedCreateTime"
            data-tour-id="OperationTableProduction-calculatedCreateTime"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.calculateNeedsTime
              )
            }"
          >
            Расчётная дата изготовления
          </YTableTh>

          <YTableTh
            v-if="
              visibleColumns.includes(tablesEnumConfig.warehouseReadinessDate)
            "
            data-testid="OperationTableProduction-thWarehouseReadinessDate"
            data-tour-id="OperationTableProduction-thWarehouseReadinessDate"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has('warehouseReadinessDate')
            }"
          >
            Дата плановой готовности склада
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.dateShipment)"
            data-testid="OperationTableProduction-thPlanDate"
            data-tour-id="OperationTableProduction-thPlanDate"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.dateShipment)
            }"
          >
            Дата плановой отгрузки
          </YTableTh>

          <YTableTh
            v-if="
              visibleColumns.includes(
                tablesEnumConfig.deficitByCurrentProductionTask
              )
            "
            data-testid="OperationTableProduction-thOrdered"
            data-tour-id="OperationTableProduction-thOrderedByProduction"
            rowspan="2"
            style="padding-inline: 5px; height: 30px"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.deficitByCurrentProductionTask
              )
            }"
          >
            Заказано по ПЗ
          </YTableTh>

          <YTableTh
            v-if="
              visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)
            "
            data-testid="OperationTableProduction-thOrdered"
            data-tour-id="OperationTableProduction-thOrderedByAllProduction"
            rowspan="2"
            style="padding-inline: 5px; height: 30px"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.deficitByProductionTask
              )
            }"
          >
            Заказано по всем ПЗ
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
            data-testid="OperationTableProduction-thOrdered"
            data-tour-id="OperationTableProduction-thOrderedTotal"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.ordered)
            }"
          >
            Заказано на производстве
          </YTableTh>

          <YTableTh
            v-if="
              props.workingType === StockOrderType.ass &&
              visibleColumns.includes(tablesEnumConfig.readyToComplect)
            "
            data-testid="OperationTableProduction-thRendessToComplectation"
            data-tour-id="OperationTableProduction-thRendessToComplectation"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.readyToComplect
              )
            }"
          >
            Готово к комплектации
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
            data-testid="OperationTableProduction-thOperations-count"
            data-tour-id="OperationTableProduction-thOperations-count"
            rowspan="2"
            style="height: 30px"
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.operationsLength
              )
            }"
            >Операции</YTableTh
          >

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.operationList)"
            data-testid="OperationTableProduction-thOperations"
            data-tour-id="OperationTableProduction-thOperations"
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
              visibleColumns.includes(tablesEnumConfig.totalTimePerItem) ||
              visibleColumns.includes(tablesEnumConfig.totalTime) ||
              visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
            "
            class="operation-table__th operation-table__th_time"
            data-testid="OperationTableProduction-thExecutionTime"
            style="height: 30px"
            :class="{
              'selected-th':
                selectedColumns.has(tablesEnumConfig.totalTimePerItem) ||
                selectedColumns.has(tablesEnumConfig.totalTime) ||
                selectedColumns.has(tablesEnumConfig.totalRemainingTime)
            }"
            :colspan="markCountColumn"
            >Время выполнения ч.</YTableTh
          >
        </YHeadTableRow>

        <YHeadTableRow
          class="operation-table__head-row operation-table__head-row_time"
          data-testid="OperationTableProduction-theadRow-2"
        >
          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
            class="operation-table__th operation-table__cell_per-item"
            data-testid="OperationTableProduction-thItemTime"
            data-tour-id="OperationTableProduction-thItemTime"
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
            data-testid="OperationTableProduction-thAllTime"
            data-tour-id="OperationTableProduction-thAllTime"
            style="
              color: var(--primary-color);
              height: 50px;
              padding-inline: 22px !important;
            "
            :class="{
              'selected-th': selectedColumns.has(tablesEnumConfig.totalTime)
            }"
          >
            Все по ПЗ
          </YTableTh>

          <YTableTh
            v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
            class="operation-table__th operation-table__cell_left"
            data-testid="OperationTableProduction-thLeftTime"
            data-tour-id="OperationTableProduction-thLeftTime"
            style="
              color: var(--primary-color);
              height: 50px;
              padding-inline: 15px !important;
            "
            :class="{
              'selected-th': selectedColumns.has(
                tablesEnumConfig.totalRemainingTime
              )
            }"
          >
            Осталось на ПЗ
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          v-model="state.searchString"
          data-testid="OperationTable-SearchInput"
          data-tour-id="OperationTable-SearchInput"
          placeholder="Поиск по обозначению и наименованию"
          style="width: 590px"
          show-history
          @choosed="handleSearch"
          @enter="handleSearch"
        />
      </template>

      <template #body>
        <template v-if="isLoading">
          <YTableRow v-for="l in 15" :key="l" class="operation-table__row">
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

            <!-- Номер ПЗ -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Дата выполнения	 -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- popover -->
            <YTableTd class="operation-table__td">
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

            <!-- Тип -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.entityType) &&
                props.workingType === StockOrderType.ass
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Начало работ -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.startTime) &&
                props.workingType === StockOrderType.ass
              "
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

            <!-- Расчётная дата изготовлеия -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Дата плановой готовности склада -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.warehouseReadinessDate)
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Дата плановой отгрузки -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.dateShipment)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Заказан по ПЗ -->
            <YTableTd
              v-if="
                visibleColumns.includes(
                  tablesEnumConfig.deficitByCurrentProductionTask
                )
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Заказан по всем ПЗ -->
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

            <!-- Заказано на производстве  -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Готово к комплектации -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.readyToComplect) &&
                props.workingType === StockOrderType.ass
              "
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
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            v-for="(productionItem, inx) of props.items"
            :key="`${productionItem.id}_${inx}`"
            class="td-row operation-table__row"
            data-testid="OperationTableProduction-tbodyRow"
          >
            <template v-if="productionItem.productionCount">
              <!-- Действия -->
              <YTableTd
                class="center no-print"
                data-testid="OperationTable-Popover"
                :rowspan="productionItem.productionCount + 1"
                @click="openPopover(`${productionItem.id}-${inx}`)"
                @click.stop
              >
                <div class="center_block">
                  <YPopover
                    tooltip="Производственные задания"
                    :is-show="state.openPopover[`${productionItem.id}-${inx}`]"
                    :options="[
                      {
                        value: 'Производственные задания',
                        function: () => dbClick(productionItem)
                      }
                    ]"
                    @close="
                      () =>
                        (state.openPopover[`${productionItem.id}-${inx}`] =
                          false)
                    "
                  />
                </div>
              </YTableTd>

              <!-- № -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.number)"
                class="center"
                data-testid="OperationTableProduction-tdNumber"
                :rowspan="productionItem.productionCount + 1"
              >
                {{ productionItem.number }}
              </YTableTd>

              <!-- Номер по ПЗ -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.productionTaskId)
                "
                class="center"
                data-testid="OperationTableProduction-tdDesignation"
                :rowspan="productionItem.productionCount + 1"
              >
                {{ productionItem.id }}
              </YTableTd>

              <!-- Дата выполнения -->
              <YTableTd
                v-if="
                  visibleColumns.includes(
                    tablesEnumConfig.productionTaskDueDate
                  )
                "
                data-testid="OperationTableProduction-tdDesignation"
                :rowspan="productionItem.productionCount + 1"
              >
                {{ dateToFormat(convertUTCToLocal(productionItem.dueData)) }}
              </YTableTd>
            </template>

            <template v-else-if="!!productionItem.id">
              <!-- Действия -->
              <YTableTd
                class="center border-left no-print"
                data-testid="OperationTable-Popover"
                :rowspan="1"
                @click.stop="togglePopover(inx, $event)"
              >
                <div class="center_block">
                  <YPopover
                    tooltip="Заказы"
                    :is-show="statePopover.popoverOpen[inx]"
                    :options="[
                      {
                        value: 'Заказы',
                        function: () => openShipments(productionItem)
                      }
                    ]"
                    @click.stop="togglePopover(inx, $event)"
                    @close="closePopover(inx)"
                  />
                </div>
              </YTableTd>

              <!-- Изображение -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.image)"
                class="center"
                data-testid="OperationTableProduction-tdImage"
                rowspan="1"
              >
                <TableImage
                  class="operation-table__image"
                  :ava-alt="productionItem.entity?.name"
                  :ava-path="productionItem.entity?.ava_path"
                />
              </YTableTd>

              <!-- Обозначение -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.designation)"
                data-testid="OperationTableProduction-tdDesignation"
                :rowspan="1"
              >
                {{ productionItem.entity?.designation }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.name)"
                class="link"
                data-testid="OperationTableProduction-tdName"
                :rowspan="1"
                @click="openModal(productionItem)"
              >
                <TableNameCell
                  :attention="productionItem?.entity?.attention"
                  :description="productionItem?.entity?.description"
                  :discontinued="productionItem?.entity?.discontinued"
                >
                  {{ productionItem.entity?.name }}
                </TableNameCell>
              </YTableTd>

              <!-- Тип -->
              <YTableTd
                v-if="
                  props.workingType === StockOrderType.ass &&
                  visibleColumns.includes(tablesEnumConfig.entityType)
                "
                data-testid="OperationTableProduction-tdType"
                style="padding: 0"
                :rowspan="1"
              >
                <div class="center_block">
                  <YBadges
                    type="contrast-blue"
                    disabled
                    readonly
                    :text="
                      productionItem?.type_izd === ActionEntityTypes.cbed
                        ? 'СБ'
                        : 'ИЗД'
                    "
                  />
                </div>
              </YTableTd>

              <!-- Начало работ -->
              <YTableTd
                v-if="
                  props.workingType === StockOrderType.ass &&
                  visibleColumns.includes(tablesEnumConfig.startTime)
                "
                class="center operation-table-production__td"
                data-testid="OperationTableProduction-tdUrgencyDate"
                :class="[
                  getStartTimeClass(
                    productionItem.startTime,
                    productionItem.firstPlanReadyDate
                  )
                ]"
                :rowspan="1"
              >
                {{
                  productionItem.startTime
                    ? getLocalDateAndTime(productionItem.startTime, true)
                    : '-'
                }}

                <TableTimeAttentionIcon
                  v-if="
                    getStartTimeClass(
                      productionItem.startTime,
                      productionItem.firstPlanReadyDate
                    )
                  "
                  class="operation-table-production__icon_time"
                  :tooltip="
                    getDateTooltip([
                      [
                        getCheckOverlayStartTime(
                          productionItem.startTime,
                          productionItem.firstPlanReadyDate
                        ),
                        DateAlertMessage.earlyStartTimeOperation
                      ],
                      [
                        getCheckLateStartTime(productionItem.startTime),
                        DateAlertMessage.earlyStartTime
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
                class="operation-table-production__td center"
                data-testid="OperationTableProduction-tdUrgencyDate"
                :class="{
                  link: productionItem.calculatedCreateTime
                }"
                :rowspan="1"
                @click="handleClickOnRequiredTime(productionItem)"
              >
                {{
                  productionItem.calculatedCreateTime
                    ? getLocalDateAndTime(
                        productionItem.calculatedCreateTime,
                        true
                      )
                    : '-'
                }}
              </YTableTd>

              <!-- Расчётная дата изготовления -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)
                "
                class="operation-table-production__td center"
                data-testid="OperationTableProduction-tdUrgencyDate"
                :class="[
                  getAlertDateClass(
                    productionItem.calculateNeedsTime,
                    productionItem.calculatedCreateTime
                  ),
                  {
                    color_red:
                      getAlertIsNotExistMainTime(productionItem.operations) ||
                      productionItem.isHasIncorrectDate
                  }
                ]"
                :rowspan="1"
              >
                {{
                  productionItem.calculateNeedsTime
                    ? getLocalDateAndTime(
                        productionItem.calculateNeedsTime,
                        true
                      )
                    : '-'
                }}

                <TableTimeAttentionIcon
                  v-if="
                    productionItem.isHasIncorrectDate ||
                    getAlertDateClass(
                      productionItem.calculateNeedsTime,
                      productionItem.calculatedCreateTime
                    )
                  "
                  class="operation-table-production__icon_time"
                  :tooltip="
                    getDateTooltip([
                      [
                        productionItem.isHasIncorrectDate,
                        DateAlertMessage.lateNextOperation
                      ],
                      [
                        getAlertDateClass(
                          productionItem.calculateNeedsTime,
                          productionItem.calculatedCreateTime
                        ),
                        DateAlertMessage.latePrepare
                      ]
                    ])
                  "
                />

                <TableIsNotExistTimeIcon
                  v-if="getAlertIsNotExistMainTime(productionItem.operations)"
                  class="operation-table-production__icon operation-table-production__icon_not-exist"
                />
              </YTableTd>

              <!-- Дата плановой готовности склада -->
              <YTableTd
                v-if="
                  visibleColumns.includes(
                    tablesEnumConfig.warehouseReadinessDate
                  )
                "
                class="center"
                data-testid="OperationTableProduction-tdWarehouseReadinessDate"
                :rowspan="1"
              >
                {{
                  getLocalDate(
                    productionItem.entity?.warehouseReadinessDate,
                    '-'
                  )
                }}
              </YTableTd>

              <!-- Дата плановой отгрузки -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.dateShipment)"
                class="center"
                data-testid="OperationTableProduction-tdPlanDate"
                :rowspan="1"
              >
                {{ returnFirstDate(productionItem) }}
              </YTableTd>

              <!-- Заказано по ПЗ -->
              <YTableTd
                v-if="
                  visibleColumns.includes(
                    tablesEnumConfig.deficitByCurrentProductionTask
                  )
                "
                class="center"
                data-testid="OperationTableProduction-ActualCountByProduction"
                :rowspan="1"
              >
                {{ productionItem.actualCountByProduction }}
              </YTableTd>

              <!-- Заказано по всем ПЗ-->
              <YTableTd
                v-if="
                  visibleColumns.includes(
                    tablesEnumConfig.deficitByProductionTask
                  )
                "
                class="center"
                data-testid="OperationTableProduction-ActualCountByProduction"
                :rowspan="1"
              >
                {{ productionItem.actualCountByProductionTotal }}
              </YTableTd>

              <!-- Заказано -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
                class="center"
                :data-testid="`OperationTableProduction-ActualCount`"
              >
                <span>{{ productionItem.actualCount }}</span>
              </YTableTd>

              <!-- Готово к комплектации -->
              <YTableTd
                v-if="
                  props.workingType === StockOrderType.ass &&
                  visibleColumns.includes(tablesEnumConfig.readyToComplect)
                "
                class="center"
                data-testid="OperationTableProduction-rendessToComplectation"
                :rowspan="1"
              >
                {{ productionItem.quantityToComplect || 0 }}
              </YTableTd>

              <!-- Операции -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.operationsLength)
                "
                class="center link"
                :data-testid="`OperationTableProduction-OperationsCell`"
                @click="openOperationPath(productionItem)"
              >
                {{ showOperationLength(productionItem) }}
              </YTableTd>

              <!-- Операции -->
              <template
                v-if="visibleColumns.includes(tablesEnumConfig.operationList)"
              >
                <TableTdOperationExtension
                  v-for="operInx of [...Array(getMaxLengthOperation).keys()]"
                  :id="productionItem.operations?.[operInx]?.id"
                  :key="`oper_${operInx}`"
                  :count="productionItem.operations?.[operInx]?.actualCount"
                  :date-execute="
                    productionItem.operations?.[operInx]?.calculateNeedsTime
                  "
                  :execution-time="
                    productionItem.operations?.[operInx]?.minutesToDo
                  "
                  :finished-count="
                    productionItem.operations?.[operInx]?.markCreated
                  "
                  :is-correct-date="
                    productionItem.operations?.[operInx]?.isCorrectDate
                  "
                  :is-has-material="productionItem?.isHasMaterial"
                  :is-show-material-info="
                    operInx === 0 &&
                    productionItem.workingType === StockOrderType.metall
                  "
                  :main-time="productionItem.operations?.[operInx]?.mainTime"
                  :start-time="productionItem?.startTime"
                  @unmount-click="
                    operationId =>
                      handleClickOnOperation(
                        operationId,
                        productionItem.productionTaskId,
                        productionItem?.id,
                        productionItem.workingType,
                        productionItem.actualCountByProductionTotal || 0
                      )
                  "
                >
                  {{ productionItem.operations?.[operInx]?.full_name }}
                </TableTdOperationExtension>
              </template>

              <!-- 1 шт -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.totalTimePerItem)
                "
                class="center operation-table__cell_per-item"
                data-testid="OperationTableProduction-tdItemTime"
              >
                {{ getTimeFromMinute(getExecutionTime(productionItem)) }}
              </YTableTd>

              <!-- Все по ПЗ -->
              <YTableTd
                v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
                class="center operation-table__cell_total"
                data-testid="OperationTableProduction-tdAllTime"
              >
                {{ getTimeFromMinute(getExecutionTime(productionItem, true)) }}
              </YTableTd>

              <!-- Осталось на ПЗ -->
              <YTableTd
                v-if="
                  visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
                "
                class="center operation-table__cell_left"
                data-testid="OperationTableProduction-tdLeftTime"
              >
                {{ getTimeFromMinute(getLeftTime(productionItem)) }}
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

            <!-- Номер ПЗ -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.productionTaskId)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Дата выполнения	 -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.productionTaskDueDate)
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- popover -->
            <YTableTd class="operation-table__td">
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

            <!-- Тип -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.entityType) &&
                props.workingType === StockOrderType.ass
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Начало работ -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.startTime) &&
                props.workingType === StockOrderType.ass
              "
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

            <!-- Расчётная дата изготовлеия -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Дата плановой готовности склада -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.warehouseReadinessDate)
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Дата плановой отгрузки -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.dateShipment)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Заказан по ПЗ -->
            <YTableTd
              v-if="
                visibleColumns.includes(
                  tablesEnumConfig.deficitByCurrentProductionTask
                )
              "
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Заказан по всем ПЗ -->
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

            <!-- Заказано -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
              class="operation-table__td"
            >
              <YSkeleton class="operation-table__skeleton" />
            </YTableTd>

            <!-- Готово к комплектации -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.readyToComplect) &&
                props.workingType === StockOrderType.ass
              "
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
          </YTableRow>

          <YTableRow
            v-if="props.items.length"
            id="result-row"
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

            <!-- ИТОГО 1 шт -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.totalTimePerItem)"
              class="operation-table__td operation-table__cell operation-table__cell_per-item center"
            >
              {{ getTimeFromMinute(totalTimePerItem || 0) }}
            </YTableTd>

            <!-- ИТОГО Все по ПЗ -->
            <YTableTd
              v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
              class="operation-table__td operation-table__cell operation-table__cell_total center"
            >
              {{ getTimeFromMinute(totalTime || 0) }}
            </YTableTd>

            <!-- ИТОГО Осталось на ПЗ -->
            <YTableTd
              v-if="
                visibleColumns.includes(tablesEnumConfig.totalRemainingTime)
              "
              class="operation-table__td operation-table__cell operation-table__cell_left center"
            >
              {{ getTimeFromMinute(totalRemainingTime || 0) }}
            </YTableTd>
          </YTableRow>
        </template>
      </template>
    </YTable>

    <ModalCbed
      :id="state.selectCbed?.id"
      :data-testid="`OperationTableProduction-ModalCbed${state.selectCbed?.id}`"
      :open="state.openCbed"
      @unmount="state.openCbed = false"
    />
    <ModalProduct
      :id="state.selectProduct?.id"
      :data-testid="`OperationTableProduction-ModalProduct${state.selectProduct?.id}`"
      :open="state.openProduct"
      @unmount="state.openProduct = false"
    />
    <ModalDetal
      v-if="state.openDetal"
      :id="state.selectDetal?.id"
      :data-testid="`OperationTableProduction-ModalDetal${state.selectDetal?.id}`"
      @unmount="state.openDetal = false"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :id="state.entityIdForShipment"
      :key="state.shipmentKey"
      :type="state.entityTypeForShipment"
    />

    <ModalOperationPathMetaloworking
      :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking${state.keyOperationPathModal}`"
      :metaloworking-id="state.metaloworkingId"
      :open="state.showOperationPathModal"
      @unmount-change-operations="unmountChangeOperations"
      @unmount-close="closeOperationModal"
      @unmount-mark-ban="unmountBanMark"
    />

    <ModalOperationPath
      :assembleId="state.assembleId"
      :data-testid="`OperationTable-PrintControls-ModalOperationPath${state.assembleId}`"
      :open="state.isShowAssembleOperationModal"
      @unmount-change-options="unmountChangeOperations"
      @unmount-close="closeOperationModal"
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
      :id="state.selectedId"
      :open="state.isShowProductionTaskByParentsModal"
      :type="state.selecteEntityType"
      @unmount-close="unmountCloseModal"
    />

    <ModalOneProductionTaskNew
      :id="state.selectProductionTaskId"
      :open="state.isShowProductionTaskModal"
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
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, defineAsyncComponent, reactive } from 'vue';
import {
  dateToFormat,
  StockOrderType,
  ActionEntityTypes,
  ModelMetaloworking,
  ModelAssemble,
  ModelOperation,
  ModelMarks,
  worksHors,
  IzdType,
  tablesEnumConfig,
  onlineBoardProductionTableConfig
} from '@pksep/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import {
  IOperationTableProduction,
  IOperationTableProductionEmit
} from './interfaces/interface';
import { showMessage } from '@/utils';
import { useProductionTaskStore } from '@/stores/production-task';
import { getTimeFromMinute } from '@/utils/time';
import usePopover from '@/extensions/popover/use-popover';
import TableImage from '@/UI/TableImage.vue';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';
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
import { DateAlertMessage } from '@/utils/enums';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { isClientError } from '@pksep/reqi';
import Loader from '@/UI/Loader.vue';
import useProductionTask from '@/api/production-task';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct')
);
const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed')
);
const ModalOperationPathMetaloworking = defineAsyncComponent(
  () => import('@/components/Metalloworking/ModalOperationPathMetaloworking')
);
const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath')
);
const ModalOperationByPt = defineAsyncComponent(
  () => import('@/components/ProductionTask/ModalOperationByPt')
);
const ModalProductionTaskByParents = defineAsyncComponent(
  () =>
    import(
      '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents'
    )
);
const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew')
);
const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments')
);

const productionTaskStore = useProductionTaskStore();
const { closePopover, togglePopover, state: statePopover } = usePopover();
const { fetchGetRelativeDateForEntity } = useProductionTask();

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const props = withDefaults(defineProps<IOperationTableProduction>(), {
  items: () => []
});

const emit = defineEmits<IOperationTableProductionEmit>();

const markColumns = [
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
];
const markCountColumn = computed(() => {
  return markColumns.filter(item => visibleColumns.value.includes(item)).length;
});

const dynamicCountColumn = computed<number>(() => {
  const assIncludeColumns = [
    tablesEnumConfig.startTime,
    tablesEnumConfig.entityType,
    tablesEnumConfig.readyToComplect
  ];

  let count = visibleColumns.value.length;

  if (props.workingType !== StockOrderType.ass) {
    assIncludeColumns.forEach(item => {
      if (visibleColumns.value.includes(item)) {
        count -= 1;
      }
    });
  }

  let countOperation = 1;
  if (visibleColumns.value.includes(tablesEnumConfig.operationList)) {
    for (const item of props.items) {
      countOperation = Math.max(countOperation, item?.operations?.length || 0);
    }
  }
  count += countOperation;

  return count;
});

const mainCountColumn = computed(() => {
  let count = dynamicCountColumn.value;
  const notIncludeColumns = [
    tablesEnumConfig.totalTimePerItem,
    tablesEnumConfig.totalTime,
    tablesEnumConfig.totalRemainingTime
  ];

  notIncludeColumns.forEach(item => {
    if (visibleColumns.value.includes(item)) {
      count -= 1;
    }
  });

  return count;
});

const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    const size = item.operations?.length || 0;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.online_board_production
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || onlineBoardProductionTableConfig
);

const state = reactive({
  selectCbed: null,
  cbedModalKey: null,
  selectProduct: null,
  productModalKey: null,
  selectDetal: null,
  detalModalKey: null,
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  openPopover: {},

  metaloworkingId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  isShowAssembleOperationModal: false,
  assembleId: null,
  selectedId: null,
  selecteEntityType: null,
  selectedEntityId: null,
  selectProductionTaskId: null,
  isShowOperationByPtModal: false,
  isShowProductionTaskByParentsModal: false,
  isShowProductionTaskModal: false,
  isShowWorkersForIzd: false,
  isShowShipmentsModal: false,
  loader: false,

  tdSelect: null,
  openProduct: false,
  openDetal: false,
  openCbed: false,
  shipmentKey: null,
  entityTypeForShipment: null,
  entityIdForShipment: null,
  workersForIzd: null,
  searchString: props.searchString,
  getAllCount: computed(() => productionTaskStore.getOnlineBoardProductionCount)
});

const unmountCloseModal = (): void => {
  state.isShowOperationByPtModal = false;
  state.isShowProductionTaskByParentsModal = false;
  state.isShowShipmentsModal = false;
  state.isShowProductionTaskModal = false;
  state.isShowWorkersForIzd = false;

  state.selectedId = null;
  state.selecteEntityType = null;
  state.selectedEntityId = null;
  state.selectProductionTaskId = null;
};

const unmountBanMark = (mark: ModelMarks): void => {
  if (state.metaloworkingId)
    emit('unmount-ban-mark', mark, state.metaloworkingId);

  if (state.assembleId) emit('unmount-ban-mark', mark, state.assembleId);
};

const unmountChangeOperations = (operations: ModelOperation[]): void => {
  if (state.metaloworkingId)
    emit('unmount-change-operations', operations, state.metaloworkingId);

  if (state.assembleId)
    emit('unmount-change-operations', operations, state.assembleId);
};

// Открывает связанный объект для требуемого времени только при наличии расчетной даты.
const handleClickOnRequiredTime = async (item: any): Promise<void> => {
  if (!item.calculatedCreateTime) return;

  state.selectedId = item.entity.id;
  let type: IzdType = IzdType.detal;

  if (item.type_izd === ActionEntityTypes.cbed) {
    type = IzdType.cbed;
  } else if (item.type_izd === ActionEntityTypes.product) {
    type = IzdType.product;
  } else {
    type = IzdType.detal;
  }

  state.selecteEntityType = type;
  try {
    state.loader = true;
    const response = await fetchGetRelativeDateForEntity(item.entity.id, type);

    switch (response.relativeType) {
      case ActionEntityTypes.production_task:
        state.selectProductionTaskId = response.relativeId;
        state.isShowProductionTaskModal = true;
        break;

      case ActionEntityTypes.cbed:
      case ActionEntityTypes.product:
      case ActionEntityTypes.detal:
        state.selectedId = item.entity.id;
        state.isShowProductionTaskByParentsModal = true;
        state.selecteEntityType = type;
        break;

      case ActionEntityTypes.shipment:
        state.selectedId = response.relativeId;
        state.isShowShipmentsModal = true;
        break;

      case ActionEntityTypes.stock_order:
        state.workersForIzd = {
          id: item.entity.id,
          type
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

const openPopover = (id: string): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const closeOperationModal = () => {
  state.metaloworkingId = null;
  state.assembleId = null;
  state.keyOperationPathModal = null;
  state.showOperationPathModal = false;
  state.isShowAssembleOperationModal = false;
};

const dbClick = (item: any): void => {
  emit('unmount-dbclick', item);
};

const returnFirstDate = productionEntity => {
  return productionEntity?.entity?.actual_shipment?.id
    ? dateToFormat(
        convertUTCToLocal(
          productionEntity.entity.actual_shipment.date_shipments
        )
      )
    : '-';
};

const showOperationLength = entity => {
  return entity?.operations?.length || 0;
};

const openOperationPath = entity => {
  if (!entity.operations || !entity.operations?.length)
    return showMessage('', 'Нет Технологической операции!', 'w');

  if (props.workingType === StockOrderType.ass) {
    state.assembleId = entity?.id;
    state.isShowAssembleOperationModal = true;
  } else if (props.workingType === StockOrderType.metall) {
    state.metaloworkingId = entity?.id;
    state.showOperationPathModal = true;
  }

  state.keyOperationPathModal = random(1, 999);
};

const getExecutionTime = (
  item: (ModelMetaloworking | ModelAssemble) & {
    operations: (ModelOperation & {
      actualCount: number;
    })[];
  },
  isMultyOperationCount: boolean = false
) => {
  const operations = item.operations;
  return operations.reduce(
    (aggr, operation) =>
      aggr +
      operation.preTime +
      (operation.helperTime + operation.mainTime) *
        (isMultyOperationCount ? operation.actualCount : 1),
    0
  );
};

const getLeftTime = (
  item: (ModelMetaloworking | ModelAssemble) & {
    operations: (ModelOperation & {
      actualCount: number;
      markCreated: number;
    })[];
  }
) => {
  const operations = item.operations;
  const time = operations.reduce((aggr, operation) => {
    const count = Math.max(operation.actualCount - operation.markCreated, 0);

    if (count) {
      const timePerOpertaion =
        count === 0 ? 0 : Math.ceil(worksHors(operation, count));

      aggr += timePerOpertaion;
    }

    return aggr;
  }, 0);

  return time;
};

const handleSearch = (val: string) => {
  emit('unmount-search', val);
};

const openModal = item => {
  if (props.workingType === StockOrderType.metall) {
    state.openDetal = true;
    state.selectDetal = item?.entity;
    state.detalModalKey = random(1, 999);
    return;
  }

  if (item?.type_izd === ActionEntityTypes.cbed) {
    state.openCbed = true;
    state.selectCbed = item?.entity;
    state.cbedModalKey = random(1, 999);
  }

  if (item?.type_izd === ActionEntityTypes.product) {
    state.openProduct = true;
    state.selectProduct = item?.entity;
    state.productModalKey = random(1, 999);
  }
};

const openShipments = item => {
  if (props.workingType === StockOrderType.metall) {
    state.entityTypeForShipment = ActionEntityTypes.detal;
  } else state.entityTypeForShipment = item?.type_izd;

  state.shipmentKey = random(1, 999);
  state.entityIdForShipment = item.entity.id;
};

const handlePaginate = (event: Event) => {
  emit('unmount-pagination', event);
};
</script>

<style scoped>
.operation-table {
  height: calc(100vh - 415px);
  color: var(--text-color);
}

.founded-operation {
  border: 1.5px solid var(--text-color) !important;
}

.table-th {
  line-height: 18px !important;
}

.operation {
  padding: 17px 8px;

  & p {
    margin: 0;
  }

  & span {
    font-weight: 700;
  }

  & .center_block {
    margin-top: 5px;
    font-weight: 700;
  }
}
.border-left {
  border-left: 0.5px solid var(--border-color) !important;
}

td {
  word-break: break-word;
  height: 125px;
}

.operation-table__row_result td {
  height: auto;
}

th {
  padding-inline: 5px !important;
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

.operation-table-production__td {
  position: relative;
}

.operation-table-production__icon {
  color: var(--text-color);
}

.operation-table-production__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.operation-table-production__icon_not-exist {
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
