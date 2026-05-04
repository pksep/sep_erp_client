<template>
  <YTable
    class="operation-table"
    data-testid="OperationTable-table"
    data-tour-id="OperationTable-Table"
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

      <!-- тип -->
      <col
        v-if="
          props.workingType === StockOrderType.ass &&
          visibleColumns.includes(tablesEnumConfig.entityType)
        "
        style="width: 50px"
      />

      <!-- Начало рбаот -->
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
        style="width: 120px"
      />

      <!-- Дата плановой готовности склада -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.warehouseReadinessDate)"
        style="width: 100px"
      />

      <!-- Дата плановой отгрузки -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.dateShipment)"
        style="width: 100px"
      />

      <!-- Заказано по ПЗ -->
      <col
        v-if="visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)"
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
        data-tour-id="OperationTable-TheadRow"
      >
        <YTableTh
          class="no-print operation-table__th"
          data-testid="OperationTable-Popover"
          data-tour-id="OperationTable-Popover"
          rowspan="2"
          style="height: 30px"
        />

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.number)"
          class="operation-table__th"
          data-testid="OperationTable-thNumber"
          data-tour-id="OperationTable-thNumber"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.number)
          }"
        >
          №
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.image)"
          class="operation-table__th"
          data-testid="OperationTable-thImage"
          data-tour-id="OperationTable-thImage"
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
          class="operation-table__th"
          data-testid="OperationTable-thDesignation"
          data-tour-id="OperationTable-thDesignation"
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
          class="operation-table__th"
          data-testid="OperationTable-thName"
          data-tour-id="OperationTable-thName"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.name)
          }"
        >
          Наименование
        </YTableTh>

        <YTableTh
          v-if="
            props.workingType === StockOrderType.ass &&
            visibleColumns.includes(tablesEnumConfig.entityType)
          "
          class="operation-table__th"
          data-testid="OperationTable-thType"
          data-tour-id="OperationTable-thType"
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
          class="operation-table__th"
          data-testid="OperationTable-thStartTime"
          data-tour-id="OperationTable-thStartTime"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.startTime)
          }"
        >
          Начало работ
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
          class="operation-table__th"
          data-testid="OperationTable-thNeedTime"
          data-tour-id="OperationTable-thNeedTime"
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
          class="operation-table__th"
          data-testid="OperationTable-thEstimateDate"
          data-tour-id="OperationTable-thEstimateDate"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.calculateNeedsTime
            )
          }"
          >Расчётная дата изготовления
        </YTableTh>

        <YTableTh
          v-if="
            visibleColumns.includes(tablesEnumConfig.warehouseReadinessDate)
          "
          class="operation-table__th"
          data-testid="OperationTable-thWarehouseReadinessDate"
          data-tour-id="OperationTable-thWarehouseReadinessDate"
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
          class="operation-table__th"
          data-testid="OperationTable-thPlanDate"
          data-tour-id="OperationTable-thPlanDate"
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
            visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)
          "
          class="operation-table__th"
          data-testid="OperationTable-thOrdered"
          data-tour-id="OperationTable-thOrderedByProduction"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(
              tablesEnumConfig.deficitByProductionTask
            )
          }"
        >
          Заказано по ПЗ
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
          class="operation-table__th"
          data-testid="OperationTable-thOrdered"
          data-tour-id="OperationTable-thOrdered"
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
          class="operation-table__th"
          data-testid="OperationTable-thRendessToComplectation"
          data-tour-id="OperationTable-thRendessToComplectation"
          rowspan="2"
          style="height: 30px"
          :class="{
            'selected-th': selectedColumns.has(tablesEnumConfig.readyToComplect)
          }"
        >
          Готово к комплектации
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
          class="operation-table__th"
          data-testid="OperationTable-thOperations-count"
          data-tour-id="OperationTable-thOperations-count"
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
          class="operation-table__th"
          data-testid="OperationTable-thOperations"
          data-tour-id="OperationTable-thOperations"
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
          data-testid="OperationTable-thExecutionTime"
          data-tour-id="OperationTable-thExecutionTime"
          style="height: 30px"
          :class="{
            'selected-th':
              selectedColumns.has(tablesEnumConfig.totalTimePerItem) ||
              selectedColumns.has(tablesEnumConfig.totalTime) ||
              selectedColumns.has(tablesEnumConfig.totalRemainingTime)
          }"
          :colspan="markCountColumn"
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
          data-tour-id="OperationTable-thItemTime"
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
          data-tour-id="OperationTable-thAllTime"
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
          data-tour-id="OperationTable-thLeftTime"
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
        <YTableRow v-for="l in 6" :key="l" class="operation-table__row">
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
            v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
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
              visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)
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
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.operationList)"
            class="operation-table__td"
          >
            <YSkeleton
              class="operation-table__skeleton operation-table__skeleton_operation"
            />
          </YTableTd>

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
          :key="`${item.id}_${inx}`"
          class="td-row operation-table__row"
          data-testid="OperationTable-tbodyRow"
        >
          <!-- Действия -->
          <YTableTd
            class="center no-print"
            data-testid="OperationTable-Popover"
            @click="openPopover(item.id)"
            @click.stop
          >
            <div class="center_block">
              <YPopover
                tooltip="Заказы"
                :is-show="state.openPopover[item.id]"
                :options="[
                  {
                    value: 'Заказы',
                    function: () => openShipments(item)
                  }
                ]"
                @close="() => (state.openPopover[item.id] = false)"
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

          <!-- Изображение -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.image)"
            class="center"
            data-testid="OperationTable-tdImage"
          >
            <TableImage
              class="operation-table__image"
              :ava-alt="item?.entity?.name"
              :ava-path="item.entity?.ava_path"
            />
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.designation)"
            data-testid="OperationTable-tdDesignation"
          >
            {{ item.entity?.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.name)"
            class="link"
            data-testid="OperationTable-tdName"
            @click="openModal(item)"
          >
            <TableNameCell
              :attention="item?.entity?.attention"
              :description="item?.entity?.description"
              :discontinued="item.entity?.discontinued"
            >
              {{ item.entity?.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Тип -->
          <YTableTd
            v-if="
              props.workingType === StockOrderType.ass &&
              visibleColumns.includes(tablesEnumConfig.entityType)
            "
            data-testid="OperationTable-tdType"
            style="padding: 0"
          >
            <div class="center_block">
              <YBadges
                type="contrast-blue"
                disabled
                readonly
                :text="item?.type_izd === ActionEntityTypes.cbed ? 'СБ' : 'ИЗД'"
              />
            </div>
          </YTableTd>

          <!-- Начало работ -->
          <YTableTd
            v-if="
              props.workingType === StockOrderType.ass &&
              visibleColumns.includes(tablesEnumConfig.startTime)
            "
            class="center operation-table__td"
            data-testid="OperationTable-tdStartTime"
            :class="[
              getStartTimeClass(item.startTime, item.firstPlanReadyDate)
            ]"
          >
            {{ getLocalDateAndTime(item.startTime, true) }}

            <TableTimeAttentionIcon
              v-if="getStartTimeClass(item.startTime, item.firstPlanReadyDate)"
              class="operation-table__icon_time"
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
            class="center operation-table__td"
            data-testid="OperationTable-tdStartTime"
            :class="{
              link: item.calculatedCreateTime
            }"
            @click="handleClickOnRequiredTime(item)"
          >
            {{
              item.calculatedCreateTime
                ? getLocalDateAndTime(item.calculatedCreateTime, true)
                : '-'
            }}
          </YTableTd>

          <!-- Расчётная дата изготовления -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
            class="center operation-table__td"
            data-testid="OperationTable-tdEstimateDate"
            :class="[
              getAlertDateClass(
                item.calculateNeedsTime,
                item.calculatedCreateTime
              ),
              {
                color_red: getAlertIsNotExistMainTime(
                  item.entity?.techProcesses?.operations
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
              class="operation-table__icon_time"
              :tooltip="
                getDateTooltip([
                  [item.isHasIncorrectDate, DateAlertMessage.lateNextOperation],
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
                getAlertIsNotExistMainTime(
                  item.entity?.techProcesses?.operations
                )
              "
              class="operation-table__icon operation-table__icon_not-exist"
            />
          </YTableTd>

          <!-- Дата плановой готовности склада -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.warehouseReadinessDate)
            "
            class="center"
            data-testid="OperationTable-tdWarehouseReadinessDate"
          >
            {{ getLocalDate(item.entity?.warehouseReadinessDate, '-') }}
          </YTableTd>

          <!-- Дата плановой отгрузки -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.dateShipment)"
            class="center"
            data-testid="OperationTable-tdPlanDate"
          >
            {{ returnFirstDate(item) }}
          </YTableTd>

          <!-- Заказано по ПЗ -->
          <YTableTd
            v-if="
              visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)
            "
            class="center"
            data-testid="OperationTable-tdOrdered"
          >
            {{ item.actualCountByProduction?.quantity || 0 }}
          </YTableTd>

          <!-- Заказано -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
            class="center"
            data-testid="OperationTable-tdOrdered-2"
          >
            {{ item.actualCount }}
          </YTableTd>

          <!-- Готово к комплектации -->
          <YTableTd
            v-if="
              props.workingType === StockOrderType.ass &&
              visibleColumns.includes(tablesEnumConfig.readyToComplect)
            "
            class="center"
            data-testid="OperationTable-rendessToComplectation"
            :rowspan="1"
          >
            {{ item?.quantityToComplect || 0 }}
          </YTableTd>

          <!-- Операции -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
            class="center"
            data-testid="OperationTable-tdOperations-count"
            :class="{ link: !!item.operations?.length }"
            @click="openOperationPath(item)"
          >
            {{ item.operations.length }}
          </YTableTd>

          <!-- Операции -->
          <template
            v-if="visibleColumns.includes(tablesEnumConfig.operationList)"
          >
            <TableTdOperationExtension
              v-for="(operation, operInx) of drawOperations(item)"
              :id="operation.id"
              :key="`oper_${operInx}`"
              :count="operation.actualCount"
              :date-execute="operation.calculateNeedsTime"
              :execution-time="operation.minutesToDo"
              :finished-count="operation.markCreated"
              :is-correct-date="operation.isCorrectDate"
              :is-has-material="item.isHasMaterial"
              :is-show-material-info="
                operInx === 0 && props.workingType === StockOrderType.metall
              "
              :main-time="operation.mainTime"
              :start-time="item.startTime"
              @unmount-click="
                operationId =>
                  handleClickOnOperation(
                    operationId,
                    item?.actualCountByProduction?.id,
                    item.id,
                    props.workingType,
                    item.actualCountByProduction?.quantity || 0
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
            {{ getTimeFromMinute(getExecutionTime(item)) }}
          </YTableTd>

          <!-- Все по ПЗ -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalTime)"
            class="center operation-table__cell_total"
            data-testid="OperationTable-tdAllTime"
          >
            {{ getTimeFromMinute(getExecutionTime(item, true)) }}
          </YTableTd>

          <!-- Осталось на ПЗ -->
          <YTableTd
            v-if="visibleColumns.includes(tablesEnumConfig.totalRemainingTime)"
            class="center operation-table__cell_left"
            data-testid="OperationTable-tdLeftTime"
          >
            {{ getTimeFromMinute(getLeftTime(item)) }}
          </YTableTd>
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
            v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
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
              visibleColumns.includes(tablesEnumConfig.deficitByProductionTask)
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
              class="operation-table__td"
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
        <Loader v-if="state.loader" />

        <ModalCbed
          :id="state.selectCbed?.id"
          :data-testid="`OperationTable-ModalCbed${state.selectCbed?.id}`"
          :open="state.openCbed"
          @unmount="state.openCbed = false"
        />
        <ModalProduct
          :id="state.selectProduct?.id"
          :data-testid="`OperationTable-ModalProduct${state.selectProduct?.id}`"
          :open="state.openProduct"
          @unmount="state.openProduct = false"
        />
        <ModalDetal
          :id="state.selectDetal?.id"
          :data-testid="`OperationTable-ModalDetal${state.selectDetal?.id}`"
          :open="state.openDetal"
          @unmount="state.openDetal = false"
        />

        <ModalShipmentsToIzed
          v-if="state.shipmentKey"
          :id="state.entityIdForShipment"
          :key="state.shipmentKey"
          :type="state.entityTypeForShipment"
        />

        <ModalOperationPath
          :assemble-id="state.assembleId"
          :data-testid="`OperationTable-PrintControls-ModalOperation`"
          :open="state.showAssembleOperationPathModal"
          @unmount-change-options="unmountChangeOperations"
          @unmount-close="closeOperationModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.metaloworkingId"
          :open="state.showOperationPathModal"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-close="closeOperationModal"
          @unmount-mark-ban="unmountBanMark"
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
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, defineAsyncComponent, reactive } from 'vue';
import {
  dateToFormat,
  StockOrderType,
  ActionEntityTypes,
  ModelAssemble,
  ModelMetaloworking,
  ModelOperation,
  ModelMarks,
  IzdType,
  tablesEnumConfig,
  onlineBoardTableConfig
} from '@pksep/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import {
  IOperationTabelProps,
  IOperationTableEmit
} from '@/components/OnlineBoard/interfaces/interface';
import { useProductionTaskStore } from '@/stores/production-task';
import { showMessage } from '@/utils';
import { getTimeFromMinute } from '@/utils/time';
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
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';
import Loader from '@/UI/Loader.vue';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);
const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);
const ModalOperationByPt = defineAsyncComponent(
  () => import('@/components/ProductionTask/ModalOperationByPt.vue')
);
const ModalProductionTaskByParents = defineAsyncComponent(
  () =>
    import(
      '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue'
    )
);
const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);
const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);

const props = withDefaults(defineProps<IOperationTabelProps>(), {});

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const emit = defineEmits<IOperationTableEmit>();

const { fetchGetRelativeDateForEntity } = useProductionTask();
const productionTaskStore = useProductionTaskStore();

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

  count -= 1;

  if (props.workingType !== StockOrderType.ass) {
    assIncludeColumns.forEach(item => {
      if (visibleColumns.value.includes(item)) {
        count -= 1;
      }
    });
  }

  if (visibleColumns.value.includes(tablesEnumConfig.operationList)) {
    count += getMaxLengthOperation.value;
  } else {
    count++;
  }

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
  if (props.isLoading) return maxSize;
  for (const item of props.items) {
    const size = item.operations?.length;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.online_board
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || onlineBoardTableConfig
);

const state = reactive({
  searchString: props.searchString,
  selectCbed: null,
  selectProduct: null,
  selectDetal: null,
  loader: false,

  pathCDN: computed(() => PATH_TO_FILE_CDN),

  selectedId: null,
  selecteEntityType: null,
  selectedEntityId: null,
  selectProductionTaskId: null,
  isShowOperationByPtModal: false,

  tdSelect: null,
  openProduct: false,
  openDetal: false,
  openCbed: false,
  shipmentKey: null,
  entityTypeForShipment: null,
  openPopover: {},
  entityIdForShipment: null,
  getAllCount: computed(() => productionTaskStore.getOnlineBoardCount),
  metaloworkingId: null,
  assembleId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  showAssembleOperationPathModal: false,
  isShowProductionTaskByParentsModal: false,
  isShowProductionTaskModal: false,
  isShowShipmentsModal: false,
  isShowWorkersForIzd: false,
  workersForIzd: null
});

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

const unmountCloseModal = (): void => {
  state.isShowOperationByPtModal = false;
  state.selectedId = null;
  state.selecteEntityType = null;
  state.selectedEntityId = null;
  state.selectProductionTaskId = null;
  state.isShowShipmentsModal = false;
  state.isShowProductionTaskByParentsModal = false;
  state.isShowProductionTaskModal = false;
  state.isShowWorkersForIzd = false;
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
  state.selectedId = operationId;
  state.selecteEntityType = entityType;
  state.selectedEntityId = entityId;
  state.selectProductionTaskId = productionTaskId;
  state.isShowOperationByPtModal = true;
};

const getExecutionTime = (
  item: (ModelMetaloworking | ModelAssemble) & {
    operations: (ModelOperation & {
      actualCount: number;
      markCreated: number;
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

  return operations.reduce((aggr, operation) => {
    const count = operation.actualCount - operation.markCreated;
    if (count) {
      return (
        aggr +
        operation.preTime +
        count * (operation.helperTime + operation.mainTime)
      );
    }

    return aggr;
  }, 0);
};

const drawOperations = ({ entity }) => {
  const operationLength = entity?.techProcesses?.operations?.length || 0;
  const differenseSize = getMaxLengthOperation.value - operationLength;

  const operations = entity?.techProcesses?.operations || [];

  if (differenseSize) {
    const generateEmptyOperation = new Array(differenseSize).fill(0);
    return operations.concat(generateEmptyOperation);
  }

  return operations;
};

const returnFirstDate = productionEntity => {
  return productionEntity?.shipment
    ? dateToFormat(convertUTCToLocal(productionEntity?.shipment.date_shipments))
    : '-';
};

const openModal = item => {
  if (props.workingType === StockOrderType.metall) {
    state.openDetal = true;
    state.selectDetal = item?.entity;
    return;
  }

  if (item?.type_izd === ActionEntityTypes.cbed) {
    state.openCbed = true;
    state.selectCbed = item?.entity;
  }

  if (item?.type_izd === ActionEntityTypes.product) {
    state.openProduct = true;
    state.selectProduct = item?.entity;
  }
};

const openShipments = item => {
  if (props.workingType === StockOrderType.metall) {
    state.entityTypeForShipment = ActionEntityTypes.detal;
  } else state.entityTypeForShipment = item?.type_izd;

  state.shipmentKey = random(1, 999);
  state.entityIdForShipment = item.entity.id;
};

const openPopover = (id: number): void => {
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
  state.showAssembleOperationPathModal = false;
};

const openOperationPath = entity => {
  if (!entity.operations || !entity.operations?.length)
    return showMessage('', 'Нет Технологической операции!', 'w');

  if (props.workingType === StockOrderType.ass) {
    state.assembleId = entity?.id;
    state.showAssembleOperationPathModal = true;
  } else if (props.workingType === StockOrderType.metall) {
    state.metaloworkingId = entity?.id;
    state.showOperationPathModal = true;
  }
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
  height: calc(100vh - 416px);
  color: var(--text-color);
}

.founded-operation {
  border: 1.5px solid var(--text-color) !important;
}

.table-th {
  line-height: 18px;
  height: 66px;
}

th.operation-table__th_time {
  hyphens: auto;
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

.operation-table__td {
  position: relative;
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

.operation-table__icon {
  color: var(--text-color);
}

.operation-table__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.operation-table__icon_not-exist {
  position: absolute;
  right: 8px;
  bottom: 8px;
}

.operation-table__td_result {
  font-size: 16px;
  font-weight: 700;
}

.operation-table__image {
  --width: 100px;
  --height: 100px;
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
