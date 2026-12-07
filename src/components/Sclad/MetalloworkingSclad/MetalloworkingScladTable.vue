<template>
  <YTable
    class="metalloworking-sclad-table"
    :data-testid="`${props.dataTestid}`"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #colspan>
      <!-- checkbox -->
      <col
        class="no-print"
        style="width: 26px"
        :data-testid="`${props.dataTestid}-Table-ColumnCheckbox`"
      />

      <!-- popover -->
      <col
        class="no-print"
        style="width: 26px"
        :data-testid="`${props.dataTestid}-Table-ColumnPopover`"
      />

      <!-- № -->
      <col
        style="width: 40px"
        :class="{
          'no-print': !props.selectedColumns.has('number')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnNumber`"
      />

      <!-- Изображения -->
      <col
        style="width: 95px"
        :class="{
          'no-print': !props.selectedColumns.has('image')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnImage`"
      />

      <!-- Обозначение -->
      <col
        style="width: 140px"
        :class="{
          'no-print': !props.selectedColumns.has('designation')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnDesignation`"
      />

      <!-- Наименование -->
      <col
        style="width: 180px"
        :class="{
          'no-print': !props.selectedColumns.has('name')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnName`"
      />

      <!-- Просрочка расчётного начала работ, чч:мм -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !props.selectedColumns.has('workStartReadinessDelay')
        }"
        :data-testid="`${props.dataTestid}-Table-workStartReadinessDelay`"
      />
      <col
        style="width: 100px"
        :class="{
          'no-print': !props.selectedColumns.has('calculatedStartTimeDelay')
        }"
        :data-testid="`${props.dataTestid}-Table-calculatedStartTimeDelay`"
      />

      <!-- Требуемое время готовности -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !props.selectedColumns.has('requiredDate')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnRequiredDate`"
      />

      <!-- Дата требуемой готовности склада -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !props.selectedColumns.has('warehouseReadinessDate')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnWarehouseReadinessDate`"
      />

      <!-- Расчётная дата изготовления -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !props.selectedColumns.has('calculatedNeedTime')
        }"
        :data-testid="`${props.dataTestid}-Table-calculatedNeedTime`"
      />

      <!-- Просрочка изготовления, чч:мм  -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !props.selectedColumns.has('delayProduction')
        }"
        :data-testid="`${props.dataTestid}-Table-delayProduction`"
      />

      <!-- Заказано по ПЗ -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !props.selectedColumns.has('orderedByProduction')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnOrderedByProduction`"
      />

      <!-- Заказано -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !props.selectedColumns.has('ordered')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnOrdered`"
      />

      <!-- Потребность по заказам склада -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !props.selectedColumns.has('demand')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnDemand`"
      />

      <!-- Дефицит с учетом минимального остатка -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !props.selectedColumns.has('minRemainingDeficit')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnMinRemainingDeficit`"
      />

      <!-- Кол-во -->
      <col
        style="width: 70px"
        :class="{
          'no-print': !props.selectedColumns.has('countOnWarehouse')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnCountOnWarehouse`"
      />
    </template>
    <template #head>
      <YHeadTableRow
        class="metalloworking-sclad-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_checkbox no-print"
          data-tour-id="MetalloworkingScladTable-HeadRow-Checkbox"
          :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox`"
        >
          <div
            class="metalloworking-sclad-table__wrapper"
            :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              class="metalloworking-sclad-table__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper-Checkbox`"
              :disabled="isDisabledTotalCheckbox"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_popover no-print"
          data-tour-id="MetalloworkingScladTable-HeadRow-Popover"
          :data-testid="`${props.dataTestid}-HeadRow-Popover`"
        />

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_number"
          data-tour-id="MetalloworkingScladTable-HeadRow-Number"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('number'),
            'no-print': !props.selectedColumns.has('number')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_image"
          data-tour-id="MetalloworkingScladTable-HeadRow-Image"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('image'),
            'no-print': !props.selectedColumns.has('image')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Image`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_designation"
          data-tour-id="MetalloworkingScladTable-HeadRow-Designation"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('designation'),
            'no-print': !props.selectedColumns.has('designation')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_name"
          data-tour-id="MetalloworkingScladTable-HeadRow-Name"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('name'),
            'no-print': !props.selectedColumns.has('name')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th"
          data-testid="MetalloworkingScladTable-TableHead-WorkStartReadinessDelay"
          data-tour-id="MetalloworkingScladTable-HeadRow-WorkStartReadinessDelay"
          :class="{
            'no-print': !props.selectedColumns.has('workStartReadinessDelay')
          }"
          >Просрочка готовности начала работ, чч:мм</YTableTh
        >

        <TableThSort
          v-model="
            state.sortThColumns[
              ProductionPlanSortField.calculatedStartTimeDelay
            ].sortDesc
          "
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_delay-roduction"
          data-tour-id="MetalloworkingScladTable-CalculatedStartTimeDelay"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('calculatedStartTimeDelay'),
            'no-print': !props.selectedColumns.has('calculatedStartTimeDelay')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-calculatedStartTimeDelay`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSortTh(ProductionPlanSortField.calculatedStartTimeDelay)
          "
        >
          Просрочка расчётного начала работ, чч:мм
        </TableThSort>

        <TableThSort
          v-model="
            state.sortThColumns[ProductionPlanSortField.calculatedCreateTime]
              .sortDesc
          "
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_date-required"
          data-tour-id="MetalloworkingScladTable-HeadRow-RequiredDate"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('requiredDate'),
            'no-print': !props.selectedColumns.has('requiredDate')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-DateShipment`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSortTh(ProductionPlanSortField.calculatedCreateTime)
          "
        >
          Требуемое время готовности
        </TableThSort>

        <TableThSort
          v-model="
            state.sortThColumns[ProductionPlanSortField.warehouseReadinessDate]
              .sortDesc
          "
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_date-ware-house"
          data-tour-id="MetalloworkingSclad-HeadRow-WarehouseReadinessDate"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('warehouseReadinessDate'),
            'no-print': !props.selectedColumns.has('warehouseReadinessDate')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-DateShipment`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSortTh(ProductionPlanSortField.warehouseReadinessDate)
          "
        >
          Дата требуемой готовности склада
        </TableThSort>

        <TableThSort
          v-model="
            state.sortThColumns[ProductionPlanSortField.calculateNeedsTime]
              .sortDesc
          "
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_calculated-need-time"
          data-tour-id="MetalloworkingScladTable-HeadRow-CalculatedNeedTime"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('calculatedNeedTime'),
            'no-print': !props.selectedColumns.has('calculatedNeedTime')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-calculatedNeedTime`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSortTh(ProductionPlanSortField.calculateNeedsTime)
          "
        >
          Расчётная дата изготовления
        </TableThSort>

        <TableThSort
          v-model="
            state.sortThColumns[ProductionPlanSortField.productionDelay]
              .sortDesc
          "
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_delay-roduction"
          data-tour-id="MetalloworkingScladTable-HeadRow-ProductionDelay"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('delayProduction'),
            'no-print': !props.selectedColumns.has('delayProduction')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-delayProduction`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSortTh(ProductionPlanSortField.productionDelay)
          "
        >
          Просрочка изготовления, чч:мм
        </TableThSort>

        <TableThSort
          v-model="
            state.sortThColumns[ProductionPlanSortField.orderedByProduction]
              .sortDesc
          "
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_ordered-by-production"
          data-tour-id="MetalloworkingScladTable-HeadRow-OrderedByProduction"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('orderedByProduction'),
            'no-print': !props.selectedColumns.has('orderedByProduction')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-OrderedByProduction`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSortTh(ProductionPlanSortField.orderedByProduction)
          "
        >
          Заказано по ПЗ
        </TableThSort>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_orderd"
          data-tour-id="MetalloworkingScladTable-HeadRow-Ordered"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('ordered'),
            'no-print': !props.selectedColumns.has('ordered')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Ordered`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_demand"
          data-tour-id="MetalloworkingScladTable-HeadRow-Demand"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('demand'),
            'no-print': !props.selectedColumns.has('demand')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Demand`"
        >
          <YTooltip
            class="metalloworking-sclad-table__tooltip"
            hint="Потребность по заказам склада"
            position="top-right"
            :data-testid="`${props.dataTestid}-HeadRow-Demand-Tooltip`"
          >
            Потребность...
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_remaining-deficit"
          data-tour-id="MetalloworkingScladTable-HeadRow-MinRemainingDeficit"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('minRemainingDeficit'),
            'no-print': !props.selectedColumns.has('minRemainingDeficit')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-MinRemainingDeficit`"
        >
          <YTooltip
            class="metalloworking-sclad-table__tooltip"
            hint="Дефицит с учетом минимального остатка"
            position="top-right"
            :data-testid="`${props.dataTestid}-HeadRow-MinRemainingDeficit-Tooltip`"
            >Дефицит с учетом...</YTooltip
          >
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_count-on-warehouse"
          data-tour-id="MetalloworkingScladTable-HeadRow-CountOnWarehouse"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('countOnWarehouse'),
            'no-print': !props.selectedColumns.has('countOnWarehouse')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-CountOnWarehouse`"
        >
          Кол-во
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="metalloworking-sclad-table__search"
        data-tour-id="MetalloworkingScladTable-Search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow
          v-for="l in 10"
          :key="l"
          class="metalloworking-sclad-table__row"
        >
          <YTableTd
            v-for="i in 16"
            :key="i"
            class="metalloworking-sclad-table__td"
          >
            <YSkeleton class="metalloworking-sclad-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(item, idx) in state.items"
          :key="item.id"
          class="metalloworking-sclad-table__row"
          :data-testid="`${props.dataTestid}-Row${idx}`"
          @click="handleSelect(item, !item.isSelected)"
        >
          <!-- checkbox -->
          <YTableTd
            class="metalloworking-sclad-table__td no-print"
            :data-testid="`${props.dataTestid}-Row${idx}-Checkbox`"
          >
            <div
              class="metalloworking-sclad-table__wrapper"
              :data-testid="`${props.dataTestid}-Row${idx}-Checkbox-Wrapper`"
            >
              <YCheckbox
                v-model="item.isSelected"
                class="metalloworking-sclad-table__checkbox"
                size="small"
                :data-testid="`${props.dataTestid}-Row${idx}-Checkbox-Wrapper-Checkbox`"
                @change="value => handleSelect(item, value)"
                @click.stop
              />
            </div>
          </YTableTd>

          <!-- Заказы, операции и др. -->
          <YTableTd
            class="metalloworking-sclad-table__td no-print"
            :data-testid="`${props.dataTestid}-Row${idx}-Popover`"
            @click.stop="togglePopover(item.id, $event)"
          >
            <div
              class="metalloworking-sclad-table__wrapper"
              :data-testid="`${props.dataTestid}-Row${idx}-Popover-Wrapper`"
            >
              <ActionPopover
                class="metalloworking-sclad-table__popover"
                tooltip="Список заказов и др."
                :data-testid="`${props.dataTestid}-Row${idx}-Popover-Wrapper-Popover`"
                :is-show="statePopovers.popoverOpen[item.id]"
                :options="item.popovers"
                @click.stop="togglePopover(item.id, $event)"
                @close="closePopover(item.id)"
              />
            </div>
          </YTableTd>

          <!-- № -->
          <YTableTd
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('number'),
              'no-print': !props.selectedColumns.has('number')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-Number`"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Изображения -->
          <YTableTd
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('image'),
              'no-print': !props.selectedColumns.has('image')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-Image`"
          >
            <TableImage
              class="metalloworking-sclad-table__image"
              :ava-alt="item.name"
              :ava-path="item.image"
              :data-testid="`${props.dataTestid}-Row${idx}-Image-Image`"
            />
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="metalloworking-sclad-table__td metalloworking-sclad-table__td_designation"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('designation'),
              'no-print': !props.selectedColumns.has('designation'),
              color_red: !item.shipmentId
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-Designation`"
          >
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-permission-disabled="DETALS_VIEW_PERMISSION"
            class="metalloworking-sclad-table__td metalloworking-sclad-table__td_name link"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('name'),
              'no-print': !props.selectedColumns.has('name')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-Name`"
            @click.stop="handleClickName(item.entityId)"
          >
            <TableNameCell
              :attention="item.attention"
              :data-testid="`${props.dataTestid}-Row${idx}-Name-Wrapper`"
              :description="item?.description"
              :discontinued="item.discontinued"
              :footer-data-testid="`${props.dataTestid}-Row${idx}-Name-Footer`"
              :is-ordered-by-stock-order="item.isOrderedByStockOrder"
              :is-show-readness="true"
              :operations="item.operations"
              :readness="item.readness"
              @unmount-click-operation="handleClickOperation(item)"
            >
              {{ item.name }}
            </TableNameCell>
          </YTableTd>

          <YTableTd
            v-number-colored.isPositive
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('workStartReadinessDelay'),
              'no-print': !props.selectedColumns.has('workStartReadinessDelay')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-WorkStartReadinessDelay`"
          >
            {{
              typeof item.workStartReadinessDelay === 'number'
                ? getTimeHoursFromMinutes(item.workStartReadinessDelay)
                : '-'
            }}
          </YTableTd>

          <YTableTd
            v-number-colored.isPositive
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('calculatedStartTimeDelay'),
              'no-print': !props.selectedColumns.has('calculatedStartTimeDelay')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-CalculatedStartTimeDelay`"
          >
            {{
              typeof item.calculatedStartTimeDelay === 'number'
                ? getTimeHoursFromMinutes(item.calculatedStartTimeDelay)
                : '-'
            }}
          </YTableTd>

          <!-- Требуемое время готовности -->
          <YTableTd
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('requiredDate'),
              'no-print': !props.selectedColumns.has('requiredDate')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-RequiredDate`"
          >
            {{ item.requiredDate }}
          </YTableTd>

          <!-- Дата требуемой готовности склада -->
          <YTableTd
            class="metalloworking-sclad-table__td link center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('warehouseReadinessDate'),
              'metalloworking-sclad-table__td_warehouse-readiness-date_attention':
                isWarehouseReadinessDateNeedsAttention(
                  item.warehouseReadinessDateValue
                ),
              'no-print': !props.selectedColumns.has('warehouseReadinessDate')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-warehouseReadinessDate`"
            @click.stop="handleOpenEdit(item)"
          >
            {{ item.warehouseReadinessDate }}
          </YTableTd>

          <!-- Расчётная дата изготовления -->
          <YTableTd
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('calculatedNeedTime'),
              'no-print': !props.selectedColumns.has('calculatedNeedTime')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-CalculatedNeedTime`"
          >
            {{ getLocalDateAndTime(item.calculatedNeedTime, true) }}
          </YTableTd>

          <!-- Просрочка изготовления, чч:мм  -->
          <YTableTd
            v-number-colored.isPositive
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('delayProduction'),
              'no-print': !props.selectedColumns.has('delayProduction')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-DelayProduction`"
          >
            {{ getTimeHoursFromMinutes(item.delayProduction) }}
          </YTableTd>

          <!-- Заказано по ПЗ -->
          <YTableTd
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('orderedByProduction'),
              'no-print': !props.selectedColumns.has('orderedByProduction')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-OrderedByProduction`"
          >
            {{ item.orderedByProduction }}
          </YTableTd>

          <!-- Заказано -->
          <YTableTd
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('ordered'),
              'no-print': !props.selectedColumns.has('ordered')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-Ordered`"
          >
            {{ item.ordered }}
          </YTableTd>

          <!-- Потребность по заказам склада -->
          <YTableTd
            class="metalloworking-sclad-table__td center link"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('demand'),
              'no-print': !props.selectedColumns.has('demand')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-Demand`"
            @click.stop="handleClickBelongin(item.entityId)"
          >
            {{ item.demand }}
          </YTableTd>

          <!-- Дефицит с учетом минимального остатка -->
          <YTableTd
            v-number-colored
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('minRemainingDeficit'),
              'no-print': !props.selectedColumns.has('minRemainingDeficit')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-MinRemainingDeficit`"
          >
            {{ item.minRemainingDeficit }}
          </YTableTd>

          <!-- Ков-во на складе -->
          <YTableTd
            class="metalloworking-sclad-table__td center"
            :class="{
              'metalloworking-sclad-table__td_selected':
                props.selectedColumns.has('countOnWarehouse'),
              'no-print': !props.selectedColumns.has('countOnWarehouse')
            }"
            :data-testid="`${props.dataTestid}-Row${idx}-CountOnWarehouse`"
          >
            {{ item.countOnWarehouse }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow v-if="isPaginating" class="metalloworking-sclad-table__row">
        <YTableTd
          v-for="i in 16"
          :key="i"
          class="metalloworking-sclad-table__td"
        >
          <YSkeleton class="metalloworking-sclad-table__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalShipmentsToIzed
          v-if="state.isShowOrders"
          :id="state.selectedDetalId"
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalShipmentsToIzed`"
          :type="EntityTypes.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedDetalId"
          :data-testid="`${props.dataTestid}-ModalDetal`"
          :open="state.isShowDetal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworkingId="state.selectedMetalloworkingId"
          :open="state.isShowOperations"
          @unmount-close="unmountCloseModal"
        />

        <ModalWorkersForIzd
          :data-testid="`${props.dataTestid}-ModalWorkersForIzd`"
          :izd="state.selectedDetal"
          :open="state.isShowEdit"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
          @unmount-delete-all="unmountDeleteAll"
          @unmount-update="unmountUpdate"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedDetalId"
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalNeedShipmentsToSclad`"
          :open="state.isShowBelongin"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import {
  IMetalloworkingScladExtensionTableItem,
  IMetalloworkingScladTableEmit,
  IMetalloworkingScladTableProps,
  IMetalloworkinScladTableItemWithActions,
  TMetalloworkingScladSortField
} from '@/components/Sclad/MetalloworkingSclad/interface';
import TableImage from '@/UI/TableImage.vue';
import usePopover from '@/extensions/popover/use-popover';
import {
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import {
  IzdType,
  EntityTypes,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  reactive,
  watch
} from 'vue';
import { showMessage } from '@/utils';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import { useWarehouseReadinessDateAttention } from '@/extensions/use-warehouse-readiness-date-attention';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import { usePermissionsStore } from '@/stores/permissions';
import {
  DETALS_VIEW_PERMISSION,
  WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import { PERMISSION_DENIED_ACTION_REASON } from '@/utils/permissions/permission-messages';

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);
const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNeedShipmentsToSclad.vue')
);

const { isWarehouseReadinessDateNeedsAttention } =
  useWarehouseReadinessDateAttention();
const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue')
);

defineOptions({
  name: 'MetalloworkingScladTable'
});

const props = withDefaults(defineProps<IMetalloworkingScladTableProps>(), {
  selectedColumns: () => new Set(),
  dataTestid: 'MetalloworkingScladTable',
  isErrorFetch: false
});

const emit = defineEmits<IMetalloworkingScladTableEmit>();

/**
 * Запрашивает повторную загрузку заказов склада на металлообработку.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами и страницей.
  emit('unmount-refresh');
};

const permissionsStore = usePermissionsStore();
const { closePopover, togglePopover, state: statePopovers } = usePopover();

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
);

const isDisabledTotalCheckbox = computed(() => state.items.length === 0);

const hasAcess = computed(() =>
  permissionsStore.canRequirement(
    WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS.update
  )
);

const state = reactive<{
  items: IMetalloworkinScladTableItemWithActions[];
  isTotalSelect: boolean;
  isShowOrders: boolean;
  isShowDetal: boolean;
  isShowOperations: boolean;
  isShowEdit: boolean;
  isShowBelongin: boolean;
  selectedDetalId: number | null;
  selectedDetal: {
    id: number;
    name: string;
    designation?: string;
  } | null;
  selectedMetalloworkingId: number | null;
  searchValue: string;
  sortThColumns: Record<
    TMetalloworkingScladSortField,
    ITableSortThItemWithNumber<TMetalloworkingScladSortField>
  >;
}>({
  items: [],
  isTotalSelect: false,
  isShowOrders: false,
  isShowEdit: false,
  isShowDetal: false,
  isShowBelongin: false,
  isShowOperations: false,
  selectedDetalId: null,
  selectedDetal: null,
  selectedMetalloworkingId: null,
  searchValue: props.searchValue || '',
  sortThColumns: {
    [ProductionPlanSortField.warehouseReadinessDate]: {
      sortField: ProductionPlanSortField.warehouseReadinessDate,
      sortDesc: false,
      number: 1
    },
    [ProductionPlanSortField.orderedByProduction]: {
      sortField: ProductionPlanSortField.orderedByProduction,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.calculatedCreateTime]: {
      sortField: ProductionPlanSortField.calculatedCreateTime,
      sortDesc: false,
      number: 0
    },
    [ProductionPlanSortField.productionDelay]: {
      sortField: ProductionPlanSortField.productionDelay,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.calculatedStartTimeDelay]: {
      sortField: ProductionPlanSortField.calculatedStartTimeDelay,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.calculateNeedsTime]: {
      sortField: ProductionPlanSortField.calculateNeedsTime,
      sortDesc: undefined,
      number: 0
    }
  }
});

/**
 * Передает родителю новую строку поиска из таблицы.
 * @param value Строка поиска.
 */
const unmountSearch = (value: string): void => {
  // Родитель сохраняет строку в фильтрах и перезагружает таблицу.
  emit('unmount-search', value);
};

watch(
  () => props.searchValue,
  (): void => {
    // Восстанавливаем строку поиска после инициализации фильтров из query.
    state.searchValue = props.searchValue || '';
  }
);

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

/**
 * Возвращает активные колонки сортировки с внутренним приоритетом.
 * @returns Активные колонки сортировки.
 */
const getActiveSortColumns =
  (): ITableSortThItemWithNumber<TMetalloworkingScladSortField>[] => {
    // Приоритет нужен только активным сортировкам.
    return Object.values(state.sortThColumns).filter(item =>
      isSortDescActive(item.sortDesc)
    );
  };

/**
 * Возвращает следующий номер приоритета сортировки.
 * @returns Следующий номер приоритета.
 */
const getNextSortNumber = (): number => {
  // Максимальный номер среди активных колонок становится базой для следующей.
  const maxNumber = Math.max(
    0,
    ...getActiveSortColumns().map(item => item.number)
  );

  // Новый приоритет всегда идет после уже активных сортировок.
  return maxNumber + 1;
};

/**
 * Сжимает номера активных сортировок без пропусков.
 */
const normalizeSortNumbers = (): void => {
  const activeSortColumns = getActiveSortColumns().sort(
    (firstItem, secondItem) => {
      // Нулевой номер считаем отсутствующим приоритетом и переносим в конец.
      const firstNumber =
        firstItem.number === 0 ? Number.MAX_SAFE_INTEGER : firstItem.number;

      // Нулевой номер считаем отсутствующим приоритетом и переносим в конец.
      const secondNumber =
        secondItem.number === 0 ? Number.MAX_SAFE_INTEGER : secondItem.number;

      // Сортируем по текущему внутреннему приоритету.
      return firstNumber - secondNumber;
    }
  );

  activeSortColumns.forEach((item, index) => {
    // После нормализации приоритеты идут подряд с единицы.
    item.number = index + 1;
  });
};

/**
 * Возвращает активные сортировки для внешнего события без внутреннего number.
 * @returns Отсортированные данные сортировки для emit.
 */
const getSortItemsForEmit = (): ITableSortThItem<ProductionPlanSortField>[] => {
  // Внешний контракт не должен получать внутренний number.
  return getActiveSortColumns()
    .sort((firstItem, secondItem) => firstItem.number - secondItem.number)
    .map(item => ({
      sortField: item.sortField,
      sortDesc: item.sortDesc
    }));
};

/**
 * Обрабатывает изменение направления сортировки и пересчитывает приоритеты.
 * @param sortType - Поле сортировки.
 */
const handleChangeSortTh = (sortType: TMetalloworkingScladSortField): void => {
  const sortColumn = state.sortThColumns[sortType];

  if (isSortDescActive(sortColumn.sortDesc) && sortColumn.number === 0) {
    // Новая активная сортировка получает следующий приоритет.
    sortColumn.number = getNextSortNumber();
  }

  if (!isSortDescActive(sortColumn.sortDesc)) {
    // Сброшенная сортировка больше не участвует в приоритетах.
    sortColumn.number = 0;
  }

  // Убираем пропуски в номерах после возможного сброса.
  normalizeSortNumbers();

  // Наружу отправляем только активные сортировки в порядке приоритета.
  emit('unmount-sort', getSortItemsForEmit());
};

const unmountCloseModal = (): void => {
  state.isShowOrders = false;
  state.isShowDetal = false;
  state.isShowOperations = false;
  state.isShowEdit = false;
  state.isShowBelongin = false;
  state.selectedDetalId = null;
  state.selectedDetal = null;
  state.selectedMetalloworkingId = null;
};

const unmountUpdate = (detalId: number): void =>
  emit('unmount-update', detalId);

const unmountDeleteAll = (): void => {
  emit('unmount-delete-all', state.selectedMetalloworkingId);
  unmountCloseModal();
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    deep: true
  }
);

const handleClickName = (detalId: number): void => {
  if (!permissionsStore.canRequirement(DETALS_VIEW_PERMISSION)) return;

  state.selectedDetalId = detalId;
  state.isShowDetal = true;
};

const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.items = state.items.map(item => ({ ...item, isSelected }));
  emit('unmount-select', selectedIds.value);
};

/**
 * Обрабатывает событие выбора элемента
 * @param item
 * @param isSeleced
 */
const handleSelect = (
  item: IMetalloworkinScladTableItemWithActions,
  isSeleced: boolean
): void => {
  item.isSelected = isSeleced;

  checkAndSetTotalSelect();

  emit('unmount-select', selectedIds.value);
};

const handleClickBelongin = (detalId: number): void => {
  state.selectedDetalId = detalId;
  state.isShowBelongin = true;
};

const handleClickOperation = (
  item: IMetalloworkinScladTableItemWithActions
): void => {
  if (item.operations === 0)
    return showMessage('', 'Нет технологических операций', 'w');
  state.selectedMetalloworkingId = item.id;
  state.isShowOperations = true;
};

const checkAndSetTotalSelect = (): void => {
  let isSelect = state.items.length === 0 ? false : true;

  if (isSelect) isSelect = state.items.every(item => item.isSelected);

  state.isTotalSelect = isSelect;
};

const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.items = getItemsWithActions(props.items);

  if (oldSelectedIds.length) {
    state.items = state.items.map(item => ({
      ...item,
      isSelected: oldSelectedIds.includes(item.id)
    }));
  }

  checkAndSetTotalSelect();
};

const handleOpenEdit = (item: IMetalloworkingScladExtensionTableItem): void => {
  // Пункт меню не открывает редактор при программном обходе disabled-состояния.
  if (
    !permissionsStore.canRequirement(
      WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS.update
    )
  )
    return;

  state.selectedDetal = {
    id: item.entityId,
    name: item.name,
    designation: item.designation
  };

  state.selectedMetalloworkingId = item.id;

  state.isShowEdit = true;
};

/**
 * Вовзращает массив с дополнительными полями для взаимодействия в таблице
 * @param items
 */
const getItemsWithActions = (
  items: IMetalloworkingScladExtensionTableItem[]
): IMetalloworkinScladTableItemWithActions[] =>
  items.map(item => {
    return {
      ...item,
      isSelected: false,
      popovers: [
        {
          value: 'Список заказов',
          permission: ORDERS_LIST_VIEW_POLICY,
          function: () => {
            state.selectedDetalId = item.entityId;
            state.isShowOrders = true;
          }
        },

        {
          value: 'Редактирование',
          disabled: !permissionsStore.canRequirement(
            WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS.update
          ),
          disabledReason: PERMISSION_DENIED_ACTION_REASON,
          function: () => {
            handleOpenEdit(item);
          }
        }
      ]
    };
  });

onMounted(() => {
  init();
});
</script>

<style scoped>
.metalloworking-sclad-table {
  width: 100%;
}

th.metalloworking-sclad-table__th {
  --th-horizontal-padding: 3px;
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

th.metalloworking-sclad-table__th_selected {
  background-color: var(--table-surface-accent);
}

.metalloworking-sclad-table__wrapper {
  display: flex;
  justify-content: center;
}

.metalloworking-sclad-table .metalloworking-sclad-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.metalloworking-sclad-table__search {
  max-width: 580px;
}

.metalloworking-sclad-table__td {
  --td-vertical-padding: 2px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.metalloworking-sclad-table__td_warehouse-readiness-date_attention {
  background-color: var(--table-surface-ban);
  color: var(--status-errorDark);
}

td.metalloworking-sclad-table__td_name {
  overflow: hidden;
  position: relative;
}

.metalloworking-sclad-table__image {
  --width: 85px;
  --height: 76px;
}

.metalloworking-sclad-table__progress-wrapper {
  width: calc(16px + 4.5ch);
  display: flex;
  justify-content: flex-start;
}

.metalloworking-sclad-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.metalloworking-sclad-table__icons {
  display: flex;
}

.metalloworking-sclad-table__skeleton {
  min-height: 1lh;
}

.metalloworking-sclad-table__td:nth-child(4)
  .metalloworking-sclad-table__skeleton {
  min-height: 76px;
  width: 85px;
  margin: 0 auto;
}
</style>
