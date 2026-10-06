<template>
  <BasePage
    id="assembly-template"
    data-tour-id="Assembly-Main"
    :data-testid="'AssemblySclad'"
    @unmount-support="startThisTour"
  >
    <template #title>
      <span>
        {{ $tt(`views.assemblySclad.title`) }}
      </span>
    </template>
    <div class="assembly-order">
      <div
        class="order-filter__with-filters"
        :data-testid="`${'AssemblySclad'}-Filters-Wrapper`"
      >
        <YButton
          v-permission-disabled="PRODUCTION_OPERATION_ASSEMBLY_PERMISSIONS.view"
          class="order-filter__build no-print"
          data-tour-id="Assembly-DetalByOperation"
          size="small"
          type="outline"
          :data-testid="`${'AssemblySclad'}-Filters-ButtonAssemblyByOperation`"
          @click="openBuildOperation"
        >
          Сборка по операциям
        </YButton>

        <OrderFilter
          :key="state.filterResetKey"
          class="order-filter"
          data-tour-id="Assembly-OrderFilter"
          :data-testid="`${'AssemblySclad'}-Filters-OrderFilter`"
          :selected-ids="state.filterResetKey ? [] : initialOrdersIds"
          :subtype-entity="[IzdType.cbed, IzdType.product]"
          :type-entity="state.filteringType"
          @unmount-select="orderFiltering"
          @unmount-type="typeOrderFiltering"
        />

        <div
          class="order-filter-wrapper__filters"
          :data-testid="`${'AssemblySclad'}-Filters`"
        >
          <ParentFilter
            :key="state.filterResetKey"
            class="assembly_parent-filter"
            data-tour-id="Assembly-ParentFilter"
            is-one
            multiple
            :data-testid="`${'AssemblySclad'}-ParentFilter`"
            :initial-ids="state.filterResetKey ? [] : initialParentIds"
            :is-show-detal="false"
            @unmount-select="unmountParentFilter"
          />

          <YFilterTag
            class="assembly__filter-type"
            data-tour-id="Assembly-TypeFilter"
            title="Тип: "
            :data-testid="`${'AssemblySclad'}-Filters-Status`"
            :multiply="false"
            :options="state.sortTypes"
            :selected-values="[state.sortTypeValue]"
            @change="value => selectTypeFilter('selectType', value)"
          />

          <Chip
            class="assembly__warehouse-readiness"
            data-testid="AssemblySclad-Filters-WarehouseReadinessDate"
            name="warehouseReadinessDateFilter"
            :model-value="
              state.warehouseReadinessDateFilter ===
              WarehouseReadinessDateFilterEnum.requiredDateMismatch
            "
            :value="true"
            @update:model-value="selectWarehouseReadinessDateFilter"
          >
            Несоответствие требуемой дате
          </Chip>

          <YBaseFilter
            v-model="state.choosenUsers"
            data-tour-id="Assembly-ExecutorFilter"
            default-option="Все"
            title="Исполнители:"
            is-posible-to-clear
            is-search
            is-show-mini-options
            :class="{
              assembly__select: true
            }"
            :options="state.userInitials"
            @change="clearBaseFilter"
            @click="selectUser"
          />

          <Chip
            v-model="state.isDiscontinued"
            class="assembly__filter-discontinued"
            data-testid="AssemblySclad-Filters-Discontinued"
            data-tour-id="Assembly-DiscontinuedFilter"
            name="isDiscontinued"
            :value="true"
          >
            Снято с производства
          </Chip>

          <YButton
            class="assembly__reset-button"
            data-testid="AssemblySclad-Filters-ResetButton"
            size="small"
            pill
            :disabled="isResetFiltersDisabled"
            @click="resetFilters"
          >
            Сбросить
          </YButton>
        </div>

        <div class="assembly-sclad__table-layout">
          <section
            class="order-filter__section"
            :data-testid="`${'AssemblySclad'}-Section`"
          >
            <YTable
              body-id="assemble-table-body"
              class="assembly-table"
              search-id="table-search"
              :data-testid="`${'AssemblySclad'}-ScrollTable`"
              :is-error="state.isErrorFetch"
              @error-handler="unmountRefresh"
              @unmount-scroll="callPagination"
            >
              <template #colspan>
                <!-- checkbox -->
                <col
                  class="assemble__table-th__checkbox no-print"
                  style="width: 26px"
                />

                <!-- popover -->
                <col
                  class="assemble__table-th__popover no-print"
                  style="width: 26px"
                />

                <!-- № -->
                <col
                  class="assembly__table-number"
                  style="width: 40px"
                  :class="{
                    'no-print': !state.checkColumns.has('number')
                  }"
                />

                <!-- Изображение -->
                <col
                  class="assembly__table-image"
                  style="width: 95px"
                  :class="{
                    'no-print': !state.checkColumns.has('image')
                  }"
                />

                <!-- Тип -->
                <col
                  class="assembly__table-type"
                  style="width: 50px"
                  :class="{
                    'no-print': !state.checkColumns.has('type')
                  }"
                />

                <!-- Обозначение -->
                <col
                  class="assembly__table-designation"
                  style="width: 140px"
                  :class="{
                    'no-print': !state.checkColumns.has('designation')
                  }"
                />

                <!-- Наименование -->
                <col
                  class="assembly__table-name"
                  style="width: 180px"
                  :class="{
                    'no-print': !state.checkColumns.has('name')
                  }"
                />

                <!-- Начало работ -->
                <col
                  style="width: 90px"
                  :class="{
                    'no-print': !state.checkColumns.has('startTime')
                  }"
                />

                <!-- Просрочка начала работ,ч -->
                <col
                  class="assembly__table-calculatedCreateTime"
                  style="width: 100px"
                  :class="{
                    'no-print': !state.checkColumns.has('startTimeDelay')
                  }"
                />

                <!-- Просрочка расчётного начала работ, ч -->
                <col
                  class="assembly__table-calculatedCreateTime"
                  style="width: 100px"
                  :class="{
                    'no-print': !state.checkColumns.has(
                      'calculatedStartTimeDelay'
                    )
                  }"
                />

                <!-- Требуемое время готовности -->
                <col
                  class="assembly__table-calculatedCreateTime"
                  style="width: 100px"
                  :class="{
                    'no-print': !state.checkColumns.has('calculatedCreateTime')
                  }"
                />

                <!-- Дату требуемой готовности склада -->
                <col
                  class="assembly__table-warehouseReadyDate"
                  style="width: 100px"
                  :class="{
                    'no-print': !state.checkColumns.has('warehouseReadyDate')
                  }"
                />

                <!-- Расчётная дата изготовления -->
                <col
                  class="assembly__table-ordered"
                  style="width: 110px"
                  :class="{
                    'no-print': !state.checkColumns.has('calculateNeedsTime')
                  }"
                />

                <!-- Просрочка изготовления, ч  -->
                <col
                  class="assembly__table-calculatedCreateTime"
                  style="width: 100px"
                  :class="{
                    'no-print': !state.checkColumns.has('productionDelay')
                  }"
                />

                <!-- Заказано по ПЗ -->
                <col
                  class="assembly__table-orderedByPz"
                  style="width: 100px"
                  :class="{
                    'no-print': !state.checkColumns.has('orderedByPz')
                  }"
                />

                <!-- Заказано на складе -->
                <col
                  class="assembly__table-ordered"
                  style="width: 80px"
                  :class="{
                    'no-print': !state.checkColumns.has('ordered')
                  }"
                />

                <!-- Потребность... -->
                <col
                  class="assembly__table-orderDemand"
                  style="width: 100px"
                  :class="{
                    'no-print': !state.checkColumns.has('orderDemand')
                  }"
                />

                <!-- Дефицит -->
                <col
                  class="assembly__table-deficit"
                  style="width: 80px"
                  :class="{
                    'no-print': !state.checkColumns.has('deficit')
                  }"
                />

                <!-- Кол-во -->
                <col
                  class="assembly__table-countOfSclad"
                  style="width: 70px"
                  :class="{
                    'no-print': !state.checkColumns.has('countOfSclad')
                  }"
                />
              </template>

              <template #head>
                <YHeadTableRow
                  :data-testid="`${'AssemblySclad'}-TableHead-TableRow`"
                >
                  <YTableTh
                    id="assembly-table-checkbox"
                    class="assembly__table-th assemble__table-th__checkbox no-print"
                    :data-testid="`${'AssemblySclad'}-TableHead-Checkbox`"
                  >
                    <div class="assembly__wrapper">
                      <YCheckbox
                        class="assembly-table__checkbox"
                        data-tour-id="AssemblyTable-HeadRow-TotalCheckbox"
                        size="small"
                        :data-testid="`${'AssemblySclad'}-TableHeader-CheckboxSelectAll`"
                        :disabled="state.assemblyBodyItems.length === 0"
                        :model-value="
                          state.checkAss.size ===
                            state.assemblyBodyItems.length &&
                          state.assemblyBodyItems.length > 0
                        "
                        @change="checkAll"
                      />
                    </div>
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-popover"
                    class="assembly__table-th assemble__table-th__popover no-print"
                    data-tour-id="AssemblyTable-HeadRow-Popover"
                    :data-testid="`${'AssemblySclad'}-TableHead-Popover`"
                  />

                  <YTableTh
                    id="assembly-table-number"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-number"
                    :class="[
                      'assembly__table-number',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('number'),
                        'no-print': !state.checkColumns.has('number')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Number`"
                  >
                    {{ $tt(`assembleTable.number`) }}
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-image"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-image"
                    :class="[
                      'assembly__table-image',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('image'),
                        'no-print': !state.checkColumns.has('image')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Image`"
                  >
                    {{ $tt(`assembleTable.image`) }}
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-type"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-type"
                    :class="[
                      'assembly__table-type',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('type'),
                        'no-print': !state.checkColumns.has('type')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Type`"
                  >
                    {{ $tt(`assembleTable.type`) }}
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-designation"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-designation"
                    :class="[
                      'assembly__table-designation',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('designation'),
                        'no-print': !state.checkColumns.has('designation')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Designation`"
                  >
                    {{ $tt(`assembleTable.designation`) }}
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-name"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-name"
                    :class="[
                      'assembly__table-name',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('name'),
                        'no-print': !state.checkColumns.has('name')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Name`"
                  >
                    {{ $tt(`assembleTable.name`) }}
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-startTime"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-startTime"
                    :class="[
                      'assembly__table-startTime',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('startTime'),
                        'no-print': !state.checkColumns.has('startTime')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Starttime`"
                  >
                    {{ $tt(`assembleTable.startTime`) }}
                  </YTableTh>

                  <TableThSort
                    id="assembly-table-startTimeDelay"
                    v-model="
                      state.sortedThColumns[
                        ProductionPlanSortField.startTimeDelay
                      ].sortDesc
                    "
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-startTimeDelay"
                    :class="[
                      'assembly__table-startTimeDelay',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('startTimeDelay'),
                        'no-print': !state.checkColumns.has('startTimeDelay')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-startTimeDelay`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(ProductionPlanSortField.startTimeDelay)
                    "
                  >
                    Просрочка начала работ,ч
                  </TableThSort>

                  <TableThSort
                    id="assembly-table-calculatedStartTimeDelay"
                    v-model="
                      state.sortedThColumns[
                        ProductionPlanSortField.calculatedStartTimeDelay
                      ].sortDesc
                    "
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-calculatedStartTimeDelay"
                    :class="[
                      'assembly__table-calculatedStartTimeDelay',
                      {
                        'assembly__table-checked': state.checkColumns.has(
                          'calculatedStartTimeDelay'
                        ),
                        'no-print': !state.checkColumns.has(
                          'calculatedStartTimeDelay'
                        )
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-calculatedStartTimeDelay`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(
                        ProductionPlanSortField.calculatedStartTimeDelay
                      )
                    "
                  >
                    <YTooltip
                      class="assembly__table-tooltip"
                      position="top-right"
                      size="small"
                      type="black"
                      :hint="$tt(`assembleTable.calculatedStartTimeDelay`)"
                    >
                      {{ $tt(`assembleTable.calculatedStartTimeDelay`) }}
                    </YTooltip>
                  </TableThSort>

                  <TableThSort
                    id="assembly-table-calculateNeedsTime"
                    v-model="
                      state.sortedThColumns[
                        ProductionPlanSortField.calculatedCreateTime
                      ].sortDesc
                    "
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-calculateNeedsTime"
                    :class="[
                      'assembly__table-calculatedCreateTime',
                      {
                        'assembly__table-checked': state.checkColumns.has(
                          'calculatedCreateTime'
                        ),
                        'no-print': !state.checkColumns.has(
                          'calculatedCreateTime'
                        )
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-calculateNeedsTime`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(
                        ProductionPlanSortField.calculatedCreateTime
                      )
                    "
                  >
                    Требуемое время готовности
                  </TableThSort>

                  <TableThSort
                    id="assembly-table-warehouseReadyDate"
                    v-model="
                      state.sortedThColumns[
                        ProductionPlanSortField.warehouseReadinessDate
                      ].sortDesc
                    "
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-warehouseReadyDate"
                    :class="[
                      'assembly__table-warehouseReadyDate',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('warehouseReadyDate'),
                        'no-print':
                          !state.checkColumns.has('warehouseReadyDate')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Warehousereadydate`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(
                        ProductionPlanSortField.warehouseReadinessDate
                      )
                    "
                  >
                    <YTooltip
                      class="assembly__table-tooltip"
                      position="top-right"
                      size="small"
                      type="black"
                      :hint="$tt(`assembleTable.warehouseReadyDate`)"
                    >
                      Дата требуемой готовности склада
                    </YTooltip>
                  </TableThSort>

                  <TableThSort
                    id="assembly-table-calculatedCreateTime"
                    v-model="
                      state.sortedThColumns[
                        ProductionPlanSortField.calculateNeedsTime
                      ].sortDesc
                    "
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-calculatedCreateTime"
                    :class="[
                      'assembly__table-calculateNeedsTime',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('calculateNeedsTime'),
                        'no-print':
                          !state.checkColumns.has('calculateNeedsTime')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-calculateNeedsTime`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(
                        ProductionPlanSortField.calculateNeedsTime
                      )
                    "
                  >
                    Расчётная дата изготовления
                  </TableThSort>

                  <TableThSort
                    id="assembly-table-productionDelay"
                    v-model="
                      state.sortedThColumns[
                        ProductionPlanSortField.productionDelay
                      ].sortDesc
                    "
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-productionDelay"
                    :class="[
                      'assembly__table-productionDelay',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('productionDelay'),
                        'no-print': !state.checkColumns.has('productionDelay')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-productionDelay`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(
                        ProductionPlanSortField.productionDelay
                      )
                    "
                  >
                    Просрочка изготовления, ч
                  </TableThSort>

                  <TableThSort
                    id="assembly-table-orderedByPz"
                    v-model="
                      state.sortedThColumns[
                        ProductionPlanSortField.orderedByProduction
                      ].sortDesc
                    "
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-orderedByPz"
                    :class="[
                      'assembly__table-orderedByPz',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('orderedByPz'),
                        'no-print': !state.checkColumns.has('orderedByPz')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Orderedbypz`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(
                        ProductionPlanSortField.orderedByProduction
                      )
                    "
                  >
                    {{ $tt(`assembleTable.orderedByPz`) }}
                  </TableThSort>

                  <YTableTh
                    id="assembly-table-ordered"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-ordered"
                    :class="[
                      'assembly__table-ordered',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('ordered'),
                        'no-print': !state.checkColumns.has('ordered')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Ordered`"
                  >
                    {{ $tt(`assembleTable.ordered`) }}
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-orderDemand"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-orderDemand"
                    :class="[
                      'assembly__table-orderDemand',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('orderDemand'),
                        'no-print': !state.checkColumns.has('orderDemand')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Orderdemand`"
                  >
                    <YTooltip
                      class="assembly__table-tooltip"
                      position="top-right"
                      size="small"
                      type="black"
                      :hint="$tt(`assembleTable.orderDemandTooltip`)"
                    >
                      {{ $tt(`assembleTable.orderDemand`) }}
                    </YTooltip>
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-deficit"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-deficit"
                    :class="[
                      'assembly__table-deficit',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('deficit'),
                        'no-print': !state.checkColumns.has('deficit')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Deficit`"
                  >
                    {{ $tt(`assembleTable.deficit`) }}
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-countOfSclad"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-countOfSclad"
                    :class="[
                      'assembly__table-countOfSclad',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('countOfSclad'),
                        'no-print': !state.checkColumns.has('countOfSclad')
                      }
                    ]"
                    :data-testid="`${'AssemblySclad'}-TableHead-Countofsclad`"
                  >
                    {{ $tt(`assembleTable.countOfSclad`) }}
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #search>
                <YSearch
                  v-model="state.searchString"
                  class="large-table__search"
                  data-tour-id="Assembly-Search"
                  show-history
                  :data-testid="`${'AssemblySclad'}-TableHead-Search`"
                  :placeholder="$tt(`views.assembly.placeholder`)"
                  @enter="handleSearch"
                />
              </template>

              <template #body>
                <template v-if="state.loader">
                  <YTableRow v-for="l in 10" :key="l" class="assemble__row">
                    <YTableTd
                      v-for="i in countColumn"
                      :key="i"
                      class="assemble__td"
                    >
                      <YSkeleton class="assemble__skeleton" />
                    </YTableTd>
                  </YTableRow>
                </template>

                <template v-else>
                  <YTableRow
                    v-for="assemble of state.assemblyBodyItems"
                    :key="assemble.id"
                    :data-testid="`${'AssemblySclad'}-TableBody-Tr${assemble.id}`"
                    @mousedown="getCheck(assemble)"
                  >
                    <!-- Чекбокс -->
                    <YTableTd
                      class="center no-print"
                      :data-testid="`${'AssemblySclad'}-TableHead-TableTd`"
                    >
                      <div class="assembly__wrapper">
                        <YCheckbox
                          class="assembly-table__checkbox"
                          data-testid="DeficitCbed-TableData-Checkbox"
                          size="small"
                          :model-value="state.checkAss.has(assemble.id)"
                          @mousedown.stop
                          @update:modelValue="() => getCheck(assemble)"
                        />
                      </div>
                    </YTableTd>

                    <!-- Действия -->
                    <YTableTd
                      class="td-popover center no-print"
                      :data-testid="`${'AssemblySclad'}-TableHead-Popover`"
                      @click.stop="openPopover(assemble.id)"
                      @mousedown.stop
                    >
                      <div
                        class="td-popover__wrapper"
                        :data-testid="`${'AssemblySclad'}-TableHead-PopoverWrapper`"
                      >
                        <ActionPopover
                          :is-show="state.openPopover[assemble.id]"
                          :options="getOptionsPopover(assemble)"
                          :tooltip="$tt(`views.assemblySclad.tooltipPopover`)"
                          @close="closePopover(assemble.id)"
                        />
                      </div>
                    </YTableTd>

                    <!-- № -->
                    <YTableTd
                      id="th1"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('number')
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-Index`"
                    >
                      {{ assemble.number }}
                    </YTableTd>

                    <!-- Изображение -->
                    <YTableTd
                      id="th2"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('image')
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-Image`"
                    >
                      <TableImage
                        class="assembly__table-image"
                        :ava-alt="assemble.name"
                        :ava-path="assemble.image"
                      />
                    </YTableTd>

                    <!-- Тип -->
                    <YTableTd
                      id="th3"
                      class="assembly__td-type center p-0"
                      :class="{
                        'no-print': !state.checkColumns.has('type')
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-Type`"
                    >
                      <div class="assembly__type">
                        <YBadges
                          type="contrast-blue"
                          disabled
                          :text="
                            assemble.type == IzdType.product ? 'ИЗД' : 'СБ'
                          "
                        />
                      </div>
                    </YTableTd>

                    <!-- Обозначение -->
                    <YTableTd
                      id="th4"
                      class="assembly__td--long-names"
                      :class="{
                        'no-print': !state.checkColumns.has('designation'),
                        color_red: !assemble.shipmentId
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-TdDesignation`"
                    >
                      {{ assemble?.designation }}
                    </YTableTd>

                    <!-- Наименование -->
                    <YTableTd
                      id="th5"
                      class="assembly__td--long-names assembly__td-name"
                      :class="{
                        'no-print': !state.checkColumns.has('name')
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-TdName`"
                      @click.stop="openIzd(assemble)"
                      @mousedown.stop
                    >
                      <TableNameCell
                        :attention="assemble.attention"
                        :description="assemble.description"
                        :discontinued="assemble.discontinued"
                        :footer-data-testid="`${'AssemblySclad'}-TableBody-Name-Footer`"
                        :is-ordered-by-stock-order="
                          assemble.isOrderedByStockOrder
                        "
                        :is-show-readness="true"
                        :operations="assemble.operations"
                        :readness="assemble.completionPercent"
                        @unmount-click-operation="openOperationPath(assemble)"
                      >
                        <button
                          class="none link"
                          :data-testid="`${'AssemblySclad'}-TableBody-Name`"
                          @click.stop="openIzd(assemble)"
                          @keyup.enter="openIzd(assemble)"
                        >
                          {{ assemble.name }}
                        </button>
                      </TableNameCell>
                    </YTableTd>

                    <!-- Начало работ -->
                    <YTableTd
                      class="center assembly-sclad__td_start-time"
                      :class="[
                        {
                          'no-print': !state.checkColumns.has('startTime')
                        },
                        getStartTimeClass(
                          assemble.startTime,
                          assemble.firstPlanReadyDate
                        )
                      ]"
                      :data-testid="`${'AssemblySclad'}-TableBody-TdStartTime`"
                    >
                      {{ getLocalDateAndTime(assemble.startTime, true) || '-' }}

                      <TableTimeAttentionIcon
                        v-if="
                          getStartTimeClass(
                            assemble.startTime,
                            assemble.firstPlanReadyDate
                          )
                        "
                        class="assembly-sclad__icon_time"
                        :tooltip="
                          getDateTooltip([
                            [
                              getCheckLateStartTime(assemble.startTime),
                              DateAlertMessage.earlyStartTime
                            ],
                            [
                              getCheckOverlayStartTime(
                                assemble.startTime,
                                assemble.firstPlanReadyDate
                              ),
                              DateAlertMessage.earlyStartTimeOperation
                            ]
                          ])
                        "
                      />
                    </YTableTd>

                    <!-- Просрочка начала работ,ч -->
                    <YTableTd
                      v-number-colored.isPositive
                      class="center"
                      data-testid="OperationTable-tdStartTimeDelay"
                      :class="{
                        'no-print': !state.checkColumns.has('startTimeDelay')
                      }"
                    >
                      {{ getTimeHoursFromMinutes(assemble.startTimeDelay) }}
                    </YTableTd>

                    <!-- Просрочка расчётного начала работ, ч -->
                    <YTableTd
                      v-number-colored.isPositive
                      class="center"
                      data-testid="OperationTable-tdCalculatedStartTimeDelay"
                      :class="{
                        'no-print': !state.checkColumns.has(
                          'calculatedStartTimeDelay'
                        )
                      }"
                    >
                      {{
                        typeof assemble.calculatedStartTimeDelay === 'number'
                          ? getTimeHoursFromMinutes(
                              assemble.calculatedStartTimeDelay
                            )
                          : '-'
                      }}
                    </YTableTd>

                    <!-- Требуемое время готовности -->
                    <YTableTd
                      class="center"
                      data-testid="OperationTable-tdcalculatedCreateTime"
                      :class="{
                        'no-print': !state.checkColumns.has(
                          'calculatedCreateTime'
                        )
                      }"
                    >
                      {{
                        getLocalDateAndTime(assemble.calculatedCreateTime, true)
                      }}
                    </YTableTd>

                    <!-- Дату требуемой готовности склада -->
                    <YTableTd
                      class="center link"
                      data-testid="OperationTable-tdWearhouseReadyDate"
                      :class="{
                        'assembly-sclad__td_warehouse-readiness-date_attention':
                          isWarehouseReadinessDateNeedsAttention(
                            assemble.warehouseReadinessDate
                          ),
                        'no-print':
                          !state.checkColumns.has('warehouseReadyDate')
                      }"
                      @click.stop="openWorkers(assemble)"
                      @mousedown.stop
                    >
                      {{
                        getLocalDateAndTime(
                          assemble.warehouseReadinessDate,
                          true
                        )
                      }}
                    </YTableTd>

                    <!-- Расчётная дата изготовления -->
                    <YTableTd
                      id="th6"
                      class="center"
                      :class="{
                        'no-print':
                          !state.checkColumns.has('calculateNeedsTime')
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-TdCalculateNeedsTime`"
                    >
                      {{
                        getLocalDateAndTime(assemble.calculateNeedsTime, true)
                      }}
                    </YTableTd>

                    <!-- Просрочка изготовления, ч  -->
                    <YTableTd
                      id="th6"
                      v-number-colored.isPositive
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('productionDelay')
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-TdProductionDelay`"
                    >
                      {{ getTimeHoursFromMinutes(assemble.productionDelay) }}
                    </YTableTd>

                    <!-- Заказано по ПЗ -->
                    <YTableTd
                      id="th7"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('orderedByPz')
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-TdOrderedByPz`"
                    >
                      {{ assemble.orderedByPz }}
                    </YTableTd>

                    <!-- Заказано -->
                    <YTableTd
                      id="th6"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('ordered')
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-TdKolvo`"
                    >
                      {{ assemble.ordered }}
                    </YTableTd>

                    <!-- Потребность ... -->
                    <YTableTd
                      id="th8"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('orderDemand')
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-TdOrderDemand`"
                      @click.stop="
                        assemble.type === ActionEntityTypes.cbed &&
                          openNeedShipmentsToSclad(assemble)
                      "
                      @mousedown.stop
                    >
                      <button
                        v-if="assemble.type === ActionEntityTypes.cbed"
                        class="none link"
                        :data-testid="`${'AssemblySclad'}-TableBody-OrderDemand`"
                        @click="openNeedShipmentsToSclad(assemble)"
                        @keyup.enter="openNeedShipmentsToSclad(assemble)"
                      >
                        {{ assemble.orderDemand }}
                      </button>
                      <template v-else>
                        {{ assemble.orderDemand }}
                      </template>
                    </YTableTd>

                    <!-- Дефицит -->
                    <YTableTd
                      id="th9"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('deficit'),
                        color_red: assemble.deficit < 0
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-TdDeficit`"
                    >
                      {{ assemble.deficit }}
                    </YTableTd>

                    <!-- Количество на складе -->
                    <YTableTd
                      id="th9"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('countOfSclad')
                      }"
                      :data-testid="`${'AssemblySclad'}-TableBody-TdCountOfSclad`"
                    >
                      {{ assemble.countOfSclad }}
                    </YTableTd>

                    <!-- Операции -->
                  </YTableRow>
                </template>

                <YTableRow v-if="state.isPaginating" class="assemble__row">
                  <YTableTd
                    v-for="i in countColumn"
                    :key="i"
                    class="assemble__td"
                  >
                    <YSkeleton class="assemble__skeleton" />
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </section>

          <div
            class="assembly__buttons no-print"
            :data-testid="`${'AssemblySclad'}-ButtonControl`"
          >
            <YTooltip
              hint="Сначала закончите настройку столбцов"
              position="top-center"
              :is-can-show="state.choosePrintMode"
            >
              <YButton
                class="assembly__button"
                data-tour-id="Assembly-ColumnButton"
                size="small"
                :data-testid="`${'AssemblySclad'}-Button-PrintColumns`"
                :disabled="state.choosePrintMode || state.choosePrint"
                @click="openChoosePrint"
              >
                <template #left-icon>
                  <YIcon height="16" name="printer" width="16" />
                </template>
                Столбцы для печати
              </YButton>
            </YTooltip>

            <YTooltip
              position="top-center"
              :hint="excelButtonDisabledReason"
              :is-can-show="Boolean(excelButtonDisabledReason)"
            >
              <YButton
                class="assembly__button"
                data-tour-id="Assembly-ExcelExportButton"
                size="small"
                :data-testid="`${'AssemblySclad'}-Button-ExportToExcel`"
                :disabled="
                  state.choosePrintMode || state.choosePrint || isExporting
                "
                @click="openExcelColumnSelection"
              >
                Экспорт в EXCEL
              </YButton>
            </YTooltip>

            <YButton
              v-permission-disabled="
                WAREHOUSE_ASSEMBLY_ORDERS_PERMISSIONS.archive
              "
              class="assembly__button"
              data-tour-id="Assembly-ArchiveButton"
              size="small"
              :data-testid="`${'AssemblySclad'}-Button-Archive`"
              :disabled="state.checkAss.size === 0"
              @click="openBanDialog"
            >
              <template #left-icon>
                <YIcon height="16" name="archive" width="16" />
              </template>
              Архив
            </YButton>
          </div>

          <ShiftTransition>
            <ExportTable
              v-if="state.choosePrintMode"
              class="assembly__print-choose no-print"
              translation-prefix="assembleTable"
              :columns="tableHeadersFiled"
              :data-testid="`${'AssemblySclad'}-Print`"
              :elements="state.assemblyBodyItems"
              :type="ExportTypesEnum.pdf"
              @unmount-cancel="state.choosePrintMode = false"
              @unmount-print="unmountPrint"
              @unmount-select="unmountChooseColumns"
            />

            <div
              v-if="state.choosePrint"
              class="assembly-sclad__excel-column-selection no-print"
            >
              <ExportTable
                translation-prefix="assembleTable"
                :check-columns="state.checkColumns"
                :columns="tableHeadersFiled"
                :data-testid="`${'AssemblySclad'}`"
                :elements="state.assemblyBodyItems"
                :type="ExportTypesEnum.excel"
                @unmount-cancel="state.choosePrint = false"
                @unmount-select="unmountChooseColumns"
              >
                <template #title>Выбор столбцов</template>
                <template #description>
                  Укажите, какие столбцы попадут в Excel
                </template>
                <template #active-button>
                  <YTooltip
                    position="top-center"
                    :hint="exportDisabledReason"
                    :is-can-show="Boolean(exportDisabledReason)"
                  >
                    <YButton
                      class="export-table__table-button"
                      size="little"
                      :aria-label="
                        exportDisabledReason
                          ? `Экспортировать. ${exportDisabledReason}`
                          : 'Экспортировать'
                      "
                      :data-testid="`${'AssemblySclad'}-Buttons-Export`"
                      :disabled="state.checkColumns.size === 0 || isExporting"
                      @click="exportToExcel"
                    >
                      Экспортировать
                    </YButton>
                  </YTooltip>
                </template>
              </ExportTable>
            </div>
          </ShiftTransition>
        </div>
      </div>
    </div>

    <ModalConfirm
      :data-testid="`${'AssemblySclad'}-BanModal`"
      :open="state.banDialog"
      @unmount-close="state.banDialog = false"
      @unmount-confirm="handleBan"
    >
      <template #title> Архив </template>
      <template #default>
        <template v-if="state.checkAss.size === 1">
          Вы уверены, что хотите переместить в архив "{{
            state.selectAssembly?.name
          }}"?
        </template>
        <template v-else>
          Вы уверены, что хотите переместить в архив
          {{ state.checkAss.size }} сборок?
        </template>
      </template>
    </ModalConfirm>
    <ModalAttachFileComponent
      v-model="state.itemFiles"
      :data-testid="`${'AssemblySclad'}-Modal-OpenFile`"
      :open="state.showModalFiles"
      @close="state.showModalFiles = false"
    />
    <ModalDescription
      :open="state.showDescriptionModal"
      :parametrs="state.description"
      @unmount-close="state.showDescriptionModal = false"
    />
    <ModalWorkersForIzd
      :data-testid="`${'AssemblySclad'}-PrintControls-ModalWorkersForIzd`"
      :izd="state.workersForIzd"
      :open="state.showModalWorkers"
      :type="state.workersForIzd?.type"
      @unmount-close="state.showModalWorkers = false"
      @unmount-update="unmountUpdate"
    />
    <ModalOperationPath
      :assembleId="state.selectAssembly?.id"
      :data-testid="`${'AssemblySclad'}-Modal-OpenPath${state.selectAssembly?.id}`"
      :open="state.isShowAsembleOperationModal"
      @unmount-close="unmountCloseModal"
      @unmount-save="unmountOperationPath"
    />
    <ModalWorkingsOperations
      :data-testid="`${'AssemblySclad'}-Modal-WorkingsOperations`"
      :is-type="ProductionOperationType.assembly"
      :open="state.openBuildOperation"
      @unmount-close="state.openBuildOperation = false"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectAssembly?.cbedId"
      :acess="state.hasAcess"
      :data-testid="`${'AssemblySclad'}-NeedShipmentsToScladModal${state.selectAssembly?.cbedId}`"
      :open="state.modalShipmentsOpen"
      :type="state.selectAssembly?.type"
      @unmount-close="state.modalShipmentsOpen = false"
    />

    <ModalShipmentsToIzed
      :id="state.idForSchipment"
      :data-testid="`${'AssemblySclad'}-ModalShipmentsToIzed${state.idForSchipment}`"
      :open="state.showShipments"
      :type="state.typeForShipment"
      @unmount-close="state.showShipments = false"
    />

    <ModalCbed
      :id="state.cbedId"
      :data-testid="`${'AssemblySclad'}-ModalCbed${state.cbedId}`"
      :open="state.modalCbed"
      @unmount-close="closeCbed"
    />
    <ModalProduct
      :id="state.productId"
      :data-testid="`${'AssemblySclad'}-Modal-Product${state.productId}`"
      :open="state.modalProduct"
      @unmount-close="closeProduct"
    />
    <ModalUsersList
      get-one
      :data-testid="`${'AssemblySclad'}-Modal-UsersList`"
      :open-modal="state.showModalUserList"
      :users-list="[state.userIds]"
      @close="state.showModalUserList = false"
      @unmount="unmountUser"
    />

    <ModalShipments
      :id-shipments="state.selectedId"
      :open="state.isShowShipmentsModal"
      @unmount-close="unmountCloseModal"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import { showMessage } from '@/utils';
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  nextTick,
  reactive,
  watch
} from 'vue';
import { handleScroll } from '@/utils/pagination';
import { useAssembleScladTable } from '@/views/Assembly/extenstions/use-assembly-sclad-table';
import { useTour } from '@/extensions/use-tour';
import { assemblyScladTour } from '@/views/Sclad/AssemblySclad/assembly-sclad.tour';

import { useAssembleStore } from '@/stores/assemble';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';

import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import TableImage from '@/UI/TableImage.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import Chip from '@/UI/Chips/Chip.vue';

import {
  AssembleIzdEnum,
  OrderTypeEnum,
  SortReadinesEnum,
  EntityTypes,
  ExcelExportReportType,
  IzdType,
  ProductionOperationType,
  precentWorksAsOperation,
  returnKolvoCreateWorking,
  ModelAssemble,
  ActionEntityTypes,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import { ExportTypesEnum } from '@/UI/ExportTable/interface/interface';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import { TCroppedUser } from '@/stores/interfaces/users';
import { type AssembleTableBodyItem } from '@/views/Assembly/interfaces/interfaces';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import { printHtmlSafely } from '@/utils/print/print-html-safely';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getStartTimeClass, {
  getCheckLateStartTime,
  getCheckOverlayStartTime
} from '@/utils/date/get-start-time-class';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';

import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryBoolean,
  setQueryBoolean
} from '@/extensions/filters/query-filter-utils';
import getInitialByParents from '@/utils/filters/get-initial-by-parents';
import parseInitialParentIds from '@/utils/filters/parse-initial-parent-ids';
import useUsers from '@/api/users';
import TableThSort from '@/UI/Table/TableThSort.vue';
import {
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import {
  getWarehouseReadinessDateFilter,
  getWarehouseReadinessDateFilterByActiveState,
  getWarehouseReadinessDateFilterQuery,
  WarehouseReadinessDateFilterEnum
} from '@/utils/filters/warehouse-readiness-date-filter';
import { isClientError } from '@pksep/reqi';
import useAssemble from '@/api/assemble';
import useSignal from '@/extensions/use-signal';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import type { LocationQueryValue } from 'vue-router';
import { useWarehouseReadinessDateAttention } from '@/extensions/use-warehouse-readiness-date-attention';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import { isEqual } from 'lodash';
import {
  PRODUCTION_OPERATION_ASSEMBLY_PERMISSIONS,
  WAREHOUSE_ASSEMBLY_ORDERS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import { PERMISSION_DENIED_ACTION_REASON } from '@/utils/permissions/permission-messages';
import { usePermissionsStore } from '@/stores/permissions';
import type {
  AssemblyStockOrderExcelExportColumn,
  GetAssembleScladPaginationDtoZodType
} from '@pksep/zod-shared';
import useExcelExport from '@/extensions/excel-export/use-excel-export';

/**
 * Возвращает исходное состояние сортировки таблицы складской сборки.
 * @returns Новый объект с настройками сортировки по умолчанию.
 */
const getDefaultSortedThColumns = (): Record<
  ProductionPlanSortField,
  ITableSortThItemWithNumber<ProductionPlanSortField>
> => {
  // Каждый вызов создаёт независимый объект для безопасного реактивного обновления.
  return {
    [ProductionPlanSortField.calculatedCreateTime]: {
      sortDesc: false,
      sortField: ProductionPlanSortField.calculatedCreateTime,
      number: 0
    },
    [ProductionPlanSortField.orderedByProduction]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.orderedByProduction,
      number: 0
    },
    [ProductionPlanSortField.warehouseReadinessDate]: {
      sortDesc: false,
      sortField: ProductionPlanSortField.warehouseReadinessDate,
      number: 0
    },
    [ProductionPlanSortField.productionDelay]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.productionDelay,
      number: 0
    },
    [ProductionPlanSortField.calculateNeedsTime]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.calculateNeedsTime,
      number: 0
    },
    [ProductionPlanSortField.startTimeDelay]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.startTimeDelay,
      number: 0
    },
    [ProductionPlanSortField.calculatedStartTimeDelay]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.calculatedStartTimeDelay,
      number: 0
    }
  };
};

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalWorkingsOperations = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorkingsOperations.vue')
);
const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalUsersList = defineAsyncComponent(
  () => import('@/components/Users/ModalListUser.vue')
);
const ModalAttachFileComponent = defineAsyncComponent(
  () => import('@/components/FileBase/ModalAttachFileComponent.vue')
);
const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);
const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNeedShipmentsToSclad.vue')
);
const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);

const permissionsStore = usePermissionsStore();
const { canViewCatalogEntity } = useCatalogEntityPermissions();
const assembleStore = useAssembleStore();
const shipmentStore = useShipmentStore();
const stockStore = useStockOrderStore();
const { fetchAssembleScladPagination } = useAssemble();
const { exportDisabledReason, isExporting, startExcelExport } =
  useExcelExport();
const { signal, createUpdateDataSignal } = useSignal();
const { isWarehouseReadinessDateNeedsAttention } =
  useWarehouseReadinessDateAttention();

const { setQueries } = useFilters();

const { assemblyTableBodyItem, assemblyTableHeaderItems } =
  useAssembleScladTable();

const { startThisTour } = useTour('Assembly-Tour', assemblyScladTour);
const { fetchGetUserById } = useUsers();

const assemblyScladColumnOrder = [
  'number',
  'image',
  'type',
  'designation',
  'name',
  'startTime',
  'startTimeDelay',
  'calculatedStartTimeDelay',
  'calculatedCreateTime',
  'warehouseReadyDate',
  'calculateNeedsTime',
  'productionDelay',
  'orderedByPz',
  'ordered',
  'orderDemand',
  'deficit',
  'countOfSclad'
] as const;

const props = withDefaults(
  defineProps<{
    q?: string;
    parentIds?: string;
    ordersIds?: string[] | string;
    orderType?: OrderTypeEnum;
    sortType?: AssembleIzdEnum;
    userId?: string;
    isDiscontinued?: LocationQueryValue;
    warehouseReadinessDateFilter?: LocationQueryValue;
  }>(),
  {
    sortType: AssembleIzdEnum.all,
    orderType: OrderTypeEnum.buyer,
    q: ''
  }
);

const initialOrdersIds = props?.ordersIds
  ? Array.isArray(props.ordersIds)
    ? props.ordersIds.map(order => Number(order))
    : [Number(props.ordersIds)]
  : undefined;

const initialParentIds = parseInitialParentIds(props.parentIds);

const state = reactive({
  filterResetKey: 0,
  isCanWatch: true,
  description: '',
  itemFiles: [],
  showModalFiles: false,
  showDescriptionModal: false,

  isShowAsembleOperationModal: false,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,

  showModalUserList: false,
  openBuildOperation: false,

  loader: false,
  isErrorFetch: false,
  isPaginating: false,

  sortTypes: [
    {
      label: 'СБ',
      value: AssembleIzdEnum.cbed,
      type: 'contrast-blue'
    },
    {
      label: 'ИЗД',
      value: AssembleIzdEnum.product,
      type: 'contrast-blue'
    }
  ],
  sortTypeValue: props.sortType,

  filteringType: props.orderType,
  shipmentIds:
    props.orderType === OrderTypeEnum.buyer ? initialOrdersIds : null,
  stockIds: props.orderType === OrderTypeEnum.sclad ? initialOrdersIds : null,
  cbedIds: [],
  productIds: [],

  sortReadiness: SortReadinesEnum.any,
  warehouseReadinessDateFilter: getWarehouseReadinessDateFilter(
    props.warehouseReadinessDateFilter
  ),
  isDiscontinued: getQueryBoolean(props.isDiscontinued),

  userInitials: [],
  choosenUsers: [],
  userIds: null,

  selectedId: null,
  selecteEntityType: null,
  isShowShipmentsModal: false,

  cbedId: null,
  productId: null,
  modalProduct: false,
  modalCbed: false,
  modalShipmentsOpen: false,
  showModalWorkers: false,
  workersForIzd: {
    type: IzdType.cbed,
    id: null,
    designation: null,
    name: null
  },

  selectAssembly: null,

  currentPage: 0,
  isScrolling: false,
  isArchive: false,
  searchString: props.q,
  checkColumns: new Set<string | number>(),

  showShipments: false,
  banDialog: false,
  choosePrint: false,
  choosePrintMode: false,
  openPopover: {},
  checkAss: new Set<number>(),
  byParents: props?.parentIds
    ? getInitialByParents(props.parentIds)
    : {
        productIds: [],
        cbedIds: [],
        detalIds: []
      },

  getAssembles: [] as ModelAssemble[],
  getAssemblesCount: 0,
  getComplectIds: [] as number[],
  hasAcess: computed(() =>
    permissionsStore.canRequirement(
      WAREHOUSE_ASSEMBLY_ORDERS_PERMISSIONS.update
    )
  ),
  assemblyTableHeaderItems,
  assemblyBodyItems: [],

  sortedThColumns: getDefaultSortedThColumns()
});

/**
 * Определяет, находится ли страница в исходном состоянии фильтров.
 */
const isResetFiltersDisabled = computed(() => {
  // Проверяем отсутствие выбранных заказов покупателей.
  const isShipmentsEmpty = !state.shipmentIds?.length;
  // Проверяем отсутствие выбранных заказов склада.
  const isStocksEmpty = !state.stockIds?.length;
  // Проверяем отсутствие выбранных родительских изделий.
  const isParentsEmpty = Object.values(state.byParents).every(
    // Каждый список идентификаторов должен быть пустым.
    ids => ids.length === 0
  );

  // Кнопка недоступна только при полностью исходном состоянии фильтров.
  return (
    isShipmentsEmpty &&
    isStocksEmpty &&
    isParentsEmpty &&
    state.sortTypeValue === AssembleIzdEnum.all &&
    state.sortReadiness === SortReadinesEnum.any &&
    !state.choosenUsers.length &&
    !state.searchString &&
    !state.isDiscontinued &&
    state.warehouseReadinessDateFilter ===
      WarehouseReadinessDateFilterEnum.all &&
    isEqual(state.sortedThColumns, getDefaultSortedThColumns())
  );
});

/**
 * Возвращает колонки панели выбора экспорта в том же порядке, что и таблица.
 */
const tableHeadersFiled = computed(() => {
  // Быстрый доступ к исходному описанию сохраняет существующие ключи переводов.
  const headerItemsByLabel = new Map(
    state.assemblyTableHeaderItems.map(item => [item.label, item])
  );

  // Формируем список строго по визуальному порядку колонок складской таблицы.
  return assemblyScladColumnOrder.map(label => {
    // Берём каноническое описание колонки из существующего composable.
    const item = headerItemsByLabel.get(label);

    return {
      field: label,
      label,
      translationKey: item?.selectionTranslationKey || label
    };
  });
});

/**
 * Возвращает причину, по которой нельзя повторно открыть настройку экспорта.
 */
const excelButtonDisabledReason = computed(() => {
  // Во время выбора столбцов повторное открытие панели недоступно.
  if (state.choosePrint) return 'Сначала закончите настройку столбцов';

  // Во время формирования файла используем общую причину блокировки экспорта.
  return exportDisabledReason.value;
});

const countColumn = computed(() => 19);

const unmountUser = (user: TCroppedUser): void => {
  state.userInitials = [
    {
      key: String(user.id),
      value: user.login,
      hint: user.initial
    }
  ];
  state.choosenUsers = [String(user.id)];
  state.userIds = user.id;
};

const unmountCloseModal = (): void => {
  state.isShowAsembleOperationModal = false;
  state.isShowShipmentsModal = false;
  state.selectedId = null;
  state.selecteEntityType = null;
};

/**
 * Обновляет локальную сборку после изменения производственного пути в модальном окне.
 * @param assemble - Обновленная модель сборки.
 */
const unmountOperationPath = async (assemble: ModelAssemble): Promise<void> => {
  // Без id нельзя найти строку в локальном списке.
  if (assemble?.id) {
    const assembly = state.getAssembles.find(
      entity => entity.id === assemble.id
    );
    if (!assembly) return;

    // Сохраняем комплекты, потому что ответ по техпроцессу может прийти без них.
    const kits = assembly?.assembly_kits?.slice(0);
    Object.assign(assembly, assemble);
    assembly.precentCreated = precentWorksAsOperation(assemble);

    // Возвращаем комплекты в обновленную локальную модель.
    assembly.assembly_kits = kits;

    if (assembly?.current) {
      // Находим обновленную текущую операцию по id.
      const updatedOperations = assemble.tech_process.operations.find(
        operation => assembly.current.id === operation.id
      );

      if (!updatedOperations) return;

      // Пересчитываем количество созданных отметок для текущей операции.
      assembly.current = {
        ...updatedOperations,
        countCreated: returnKolvoCreateWorking(updatedOperations.marks, false)
      };
    }

    // Обновляем уже отображаемую строку без сброса текущей пагинации.
    const tableItem = state.assemblyBodyItems.find(
      item => item.id === assemble.id
    );
    if (!tableItem) return;

    Object.assign(tableItem, assemblyTableBodyItem(assembly));
  }
};

const unmountChooseColumns = (columns: Set<string | number>): void => {
  state.checkColumns = columns;
};

const unmountParentFilter = async (
  value: IParentItems | IParentItems[] | null
): Promise<void> => {
  state.byParents = {
    cbedIds: [],
    detalIds: [],
    productIds: []
  };

  if (!value) return;

  const addToFilter = (value: IParentItems): void => {
    switch (value.type) {
      case EntityTypes.cbed:
        state.byParents.cbedIds.push(value.id);
        break;

      case EntityTypes.product:
        state.byParents.productIds.push(value.id);
        break;

      case EntityTypes.detal:
        state.byParents.detalIds.push(value.id);
        break;

      default:
        break;
    }
  };

  if (Array.isArray(value)) {
    for (const item of value) {
      addToFilter(item);
    }
  } else {
    addToFilter(value);
  }
};

const openBuildOperation = (): void => {
  state.openBuildOperation = true;
};

const handleSearch = async (str: string): Promise<void> => {
  state.loader = true;
  clearPaginationData();
  state.searchString = str;
  setPath();
  await updateData();
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filteringType = filter;
};

const openBanDialog = (): void => {
  state.banDialog = true;
};

/**
 * Открывает прежний выбор столбцов для печати заказов склада на сборку.
 */
const openChoosePrint = (): void => {
  state.choosePrint = false;
  state.choosePrintMode = true;
};

/**
 * Открывает выбор столбцов для Excel-экспорта заказов склада на сборку.
 */
const openExcelColumnSelection = (): void => {
  state.choosePrintMode = false;
  state.choosePrint = true;
};

const closePopover = (id: number): void => {
  state.openPopover[id] = false;
};

const handleBan = async (): Promise<void> => {
  if (!state.checkAss.size)
    return showMessage('', 'Выберите объект для удаления', 'w');

  state.loader = true;
  for (const assembleId of Array.from(state.checkAss)) {
    await assembleStore.fetchAssemblyDelete(assembleId);
  }

  state.checkAss.clear();
  clearPaginationData();
  await updateData();

  return showMessage('', 'Статус Сборки изменен', 's');
};

const openIzd = (ass: AssembleTableBodyItem): void => {
  // Программный вызов не должен обходить ограничение клика по ячейке.
  if (!canViewCatalogEntity(ass.type)) return;

  const id = ass.cbedId;
  if (!id) return;
  if (ass.type === AssembleIzdEnum.cbed) {
    state.cbedId = id;
    state.modalCbed = true;
  } else {
    state.productId = id;
    state.modalProduct = true;
  }
};

const unmountUpdate = async (entityId: number): Promise<void> => {
  const item = state.getAssembles.find(item => item.cbed?.id === entityId);

  const newEntity = (await assembleStore.fetchAssembleByIdLight(
    entityId
  )) as ModelAssemble;

  const newItemWithAdditionalData = {
    ...newEntity,
    precentCreated: Number(precentWorksAsOperation(newEntity)),
    tech_process: newEntity.cbed?.techProcesses
  };

  const formtedItem = assemblyTableBodyItem(newItemWithAdditionalData);

  Object.assign(item, formtedItem);

  clearPaginationData();
  await updateData();
};

const returnShipmentsDateModal = ({
  type,
  cbedId
}: Pick<AssembleTableBodyItem, 'type' | 'cbedId'>): void => {
  state.typeForShipment =
    type === AssembleIzdEnum.cbed ? EntityTypes.cbed : EntityTypes.product;
  state.idForSchipment = cbedId;
  state.showShipments = true;
};

const openOperationPath = ({
  id,
  operations
}: Pick<AssembleTableBodyItem, 'id' | 'operations'>): void => {
  if (!operations)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.selectAssembly = { id };
  state.isShowAsembleOperationModal = true;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const orderFiltering = async (ids: number[]): Promise<void> => {
  state.shipmentIds = null;
  state.cbedIds = [];
  state.productIds = [];

  if (state.filteringType === OrderTypeEnum.buyer) {
    state.shipmentIds = ids;
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    state.stockIds = ids;
  }
  state.loader = true;
  try {
    for (const id of ids) {
      const entity = await getShipments(id);
      state.cbedIds = [...state.cbedIds, ...entity.cbed];
      state.productIds = [...state.productIds, ...entity.product];
    }
    clearPaginationData();
    setPath();
    await updateData();
  } catch (error) {
    // Переключаем таблицу в состояние ошибки и сохраняем текущие строки.
    state.isErrorFetch = true;

    if (isClientError(error)) {
      // Показываем серверную ошибку.
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const getOptionsPopover = computed(() => {
  const orders = (assembly: AssembleTableBodyItem) => ({
    value: 'Заказы',
    permission: ORDERS_LIST_VIEW_POLICY,
    function: () => returnShipmentsDateModal(assembly)
  });

  return (assembly: any) => [
    orders(assembly),
    {
      value: 'Редактирование',
      function: () => openWorkers(assembly),
      disabled: !permissionsStore.canRequirement(
        WAREHOUSE_ASSEMBLY_ORDERS_PERMISSIONS.update
      ),
      disabledReason: PERMISSION_DENIED_ACTION_REASON
    }
  ];
});

const openWorkers = (assembly: AssembleTableBodyItem): void => {
  // Пункт меню не открывает редактор при программном обходе disabled-состояния.
  if (
    !permissionsStore.canRequirement(
      WAREHOUSE_ASSEMBLY_ORDERS_PERMISSIONS.update
    )
  )
    return;

  state.workersForIzd = {
    id: assembly.cbedId,
    type:
      assembly.type === AssembleIzdEnum.cbed ? IzdType.cbed : IzdType.product,
    name: assembly.name,
    designation: assembly.designation
  };
  state.showModalWorkers = true;
};

const openNeedShipmentsToSclad = (assembly: AssembleTableBodyItem): void => {
  state.selectAssembly = {
    cbedId: assembly.cbedId,
    type:
      assembly.type === AssembleIzdEnum.cbed ? IzdType.cbed : IzdType.product
  };
  state.modalShipmentsOpen = true;
};

/**
 * Возвращает активные фильтры складской таблицы без номера страницы.
 * @returns Фильтры стандартной серверной выборки заказов склада на сборку.
 */
const getAssemblyStockOrderFilters = (): Omit<
  GetAssembleScladPaginationDtoZodType,
  'page'
> => {
  // Выбранные заказы берём из списка активного типа заказчика.
  const orderIds =
    state.filteringType === OrderTypeEnum.buyer
      ? state.shipmentIds
      : state.stockIds;
  const byOrder = orderIds?.length
    ? {
        orderId: orderIds,
        customer: state.filteringType
      }
    : undefined;

  return {
    byParents: state.byParents,
    byOrder,
    type: state.sortTypeValue,
    responsibleUserId: state.userIds,
    searchString: state.searchString,
    sort: getSortItemsForRequest(),
    warehouseReadinessDateFilter: state.warehouseReadinessDateFilter,
    isDiscontinued: state.isDiscontinued
  };
};

/**
 * Ставит полный отчёт заказов склада на сборку в общую очередь экспорта.
 */
const exportToExcel = async (): Promise<void> => {
  // Порядок выбранных полей совпадает с порядком в панели пользователя.
  const columns = Array.from(
    state.checkColumns
  ) as AssemblyStockOrderExcelExportColumn[];
  const isQueued = await startExcelExport({
    reportType: ExcelExportReportType.assemblyStockOrderList,
    columns,
    filters: getAssemblyStockOrderFilters()
  });

  if (isQueued) {
    // Задание принято: возвращаем пользователя к таблице, файл продолжает формироваться.
    state.checkColumns.clear();
    state.choosePrint = false;
  }
};

/**
 * Печатает прежнее представление заказов склада на сборку.
 */
const unmountPrint = (): void => {
  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map(node => node.outerHTML)
    .join('\n');

  printHtmlSafely({
    printable: 'assembly-template',
    targetStyles: ['*'],
    documentTitle: 'Сборка',
    style: `
      ${styles}

      @page {
        size: A4 landscape !important;
        margin: 10mm;
      }

      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }

        body {
          zoom: 0.7;
        }

        body .link {
          text-decoration: none !important;
        }

        .no-print {
          display: none !important;
        }

        .badges-text {
          width: max-content !important;
        }

        td:last-child {
          border-right: 0.5px solid black !important;
        }
      }
    `
  });
};

const closeProduct = (): void => {
  state.modalProduct = false;
  state.productId = null;
};

const closeCbed = (): void => {
  state.modalCbed = false;
  state.cbedId = null;
};

const selectTypeFilter = (
  type: 'selectType' | 'selectReadines',
  value: AssembleIzdEnum[] | SortReadinesEnum[]
): void => {
  if (type === 'selectType') {
    state.sortTypeValue = value[0] as AssembleIzdEnum;
  } else {
    state.sortReadiness = value[0] as SortReadinesEnum;
  }
};

/**
 * Переключает фильтр несоответствия требуемой складской дате.
 * @param isActive Новое состояние Chip.
 */
const selectWarehouseReadinessDateFilter = (isActive: boolean): void => {
  // Преобразуем булево состояние Chip в значение, которое понимают API и URL.
  state.warehouseReadinessDateFilter =
    getWarehouseReadinessDateFilterByActiveState(isActive);
};

const getShipments = async (shipmentsId: number) => {
  const entityIds = {
    cbed: [],
    product: []
  };

  if (state.filteringType === OrderTypeEnum.buyer) {
    state.loader = true;
    const res = await shipmentStore.fetchAllIzdToShipments(shipmentsId);
    state.loader = false;

    const cbedIds =
      res.cbeds?.map((cbed: any) => cbed?.id).filter(Boolean) || [];
    const productIds = res.product ? [res.product.id] : [];

    entityIds.cbed = cbedIds;
    entityIds.product = productIds;
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    stockStore.getStockOrders
      .filter(stock => shipmentsId === stock.id)
      .flatMap(stock =>
        stock.items
          .map(item => {
            const cbedId = item.cbed_id !== null ? item.cbed_id : undefined;
            const productId =
              item.product_id !== null ? item.product_id : undefined;
            return { cbedId, productId };
          })
          .filter(Boolean)
          .map(item => {
            if (item.cbedId) entityIds.cbed.push(item.cbedId);
            if (item.productId) entityIds.product.push(item.productId);
          })
      );
  }
  return entityIds;
};

const clearBaseFilter = (value: []): void => {
  if (Array.isArray(value)) {
    state.choosenUsers = [];
    state.userInitials = [];
    state.userIds = null;
  }
};

/**
 * Возвращает активные колонки сортировки с внутренним приоритетом.
 * @returns Активные колонки сортировки.
 */
const getActiveSortColumns =
  (): ITableSortThItemWithNumber<ProductionPlanSortField>[] => {
    // Приоритет нужен только активным сортировкам.
    return Object.values(state.sortedThColumns).filter(item =>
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
 * Возвращает активные сортировки для запроса без внутреннего number.
 * @returns Отсортированные данные сортировки для запроса.
 */
const getSortItemsForRequest =
  (): ITableSortThItem<ProductionPlanSortField>[] => {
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
const handleChangeSortTh = (sortType: ProductionPlanSortField): void => {
  const sortColumn = state.sortedThColumns[sortType];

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
};

watch(
  [
    () => state.sortTypeValue,
    () => state.userIds,
    () => state.sortReadiness,
    () => state.warehouseReadinessDateFilter,
    () => state.byParents,
    () => state.sortedThColumns,
    () => state.isDiscontinued
  ],
  async () => {
    if (!state.isCanWatch) return;

    state.loader = true;
    clearPaginationData();
    setPath();
    await updateData();
  },
  {
    deep: true
  }
);

/**
 * Формирует строки таблицы из локального списка сборок.
 * @returns Строки таблицы без дублей и с актуальной нумерацией.
 */
const updateAssemblyItems = (): AssembleTableBodyItem[] => {
  // Запоминаем уже отрисованные id при догрузке следующей страницы.
  const existingIds = new Set();
  if (state.currentPage !== 0) {
    for (const item of state.assemblyBodyItems) {
      existingIds.add(item.id);
    }
  }

  // Преобразуем модели сборок в формат строки таблицы.
  const newItems = [];
  for (const assembly of state.getAssembles) {
    const newItem = assemblyTableBodyItem(assembly);

    if (!existingIds.has(newItem.id)) {
      newItems.push(newItem);
      existingIds.add(newItem.id);
    }
  }

  const updatedList =
    state.currentPage === 0
      ? newItems
      : state.assemblyBodyItems.concat(newItems);

  // Обновляем порядковые номера после фильтрации и пагинации.
  for (let i = 0; i < updatedList.length; i++) {
    updatedList[i].number = i + 1;
    updatedList[i].inx = i;
  }

  return updatedList;
};

/**
 * Загружает страницу складской сборки и отменяет предыдущий незавершенный запрос.
 */
const updateData = async (): Promise<void> => {
  // Сбрасываем прошлую ошибку перед новым запросом складской сборки.
  state.isErrorFetch = false;

  // Каждый новый запуск отменяет прошлую загрузку таблицы.
  const currentSignal = createUpdateDataSignal();
  signal.value = currentSignal;

  try {
    // Запрашиваем данные напрямую через API composable, не используя store.
    const res = await fetchAssembleScladPagination(
      {
        ...getAssemblyStockOrderFilters(),
        page: state.currentPage,
        warehouseReadinessDateFilter: state.warehouseReadinessDateFilter
      },
      currentSignal
    );

    // Если запрос отменен новым запуском, старый результат не применяем.
    if (currentSignal.aborted) return;

    // Первую страницу заменяем, следующие страницы добавляем к списку.
    state.getAssembles =
      state.currentPage === 0 ? res.rows : state.getAssembles.concat(res.rows);
    state.getAssemblesCount = res.rows.length ? res.count : 0;

    // Пересчитываем строки таблицы после обновления локального списка.
    state.assemblyBodyItems = updateAssemblyItems();
  } catch (error) {
    // Отмененный запрос не считается ошибкой для пользователя.
    if (currentSignal.aborted) return;

    // Переключаем таблицу в состояние ошибки и сохраняем текущие строки.
    state.isErrorFetch = true;

    if (isClientError(error)) {
      // Показываем серверную ошибку.
      showMessage('', error.message, 'e');
    }

    // Ошибку не пробрасываем, чтобы пользователь мог повторить запрос.
    return;
  } finally {
    // Снимаем общий skeleton после завершения запроса.
    state.loader = false;
  }
};

/**
 * Повторно загружает текущую страницу заказов склада на сборку.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  state.loader = true;

  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.
  await updateData();
};

/**
 * Сбрасывает локальное состояние пагинации складской сборки.
 */
const clearPaginationData = () => {
  // Очищаем локальный список, не затрагивая общий store сборки.
  state.getAssembles = [];
  state.getAssemblesCount = 0;
  state.getComplectIds = [];
  state.currentPage = 0;
  state.isArchive = false;
  state.checkAss.clear();
  state.assemblyBodyItems = [];
};

/**
 * Сбрасывает фильтры страницы и загружает таблицу в исходном состоянии.
 */
const resetFilters = async (): Promise<void> => {
  // Временно отключаем watcher, чтобы массовый сброс выполнил один запрос.
  state.isCanWatch = false;
  // Очищаем выбранные заказы покупателей.
  state.shipmentIds = [];
  // Очищаем выбранные заказы склада.
  state.stockIds = [];
  // Очищаем связанные идентификаторы сборочных единиц.
  state.cbedIds = [];
  // Очищаем связанные идентификаторы изделий.
  state.productIds = [];
  // Очищаем фильтр по родительским изделиям.
  state.byParents = {
    productIds: [],
    cbedIds: [],
    detalIds: []
  };
  // Возвращаем фильтр типа изделия к варианту «Все».
  state.sortTypeValue = AssembleIzdEnum.all;
  // Возвращаем фильтр готовности к исходному варианту.
  state.sortReadiness = SortReadinesEnum.any;
  // Очищаем выбранного исполнителя.
  state.choosenUsers = [];
  // Очищаем отображаемую опцию выбранного исполнителя.
  state.userInitials = [];
  // Очищаем идентификатор выбранного исполнителя.
  state.userIds = null;
  // Очищаем строку поиска таблицы.
  state.searchString = '';
  // Отключаем фильтр несоответствия требуемой дате.
  state.warehouseReadinessDateFilter = WarehouseReadinessDateFilterEnum.all;
  // Отключаем фильтр снятых с производства позиций.
  state.isDiscontinued = false;
  // Возвращаем сортировку таблицы к исходному состоянию.
  state.sortedThColumns = getDefaultSortedThColumns();
  // Очищаем выбранные строки и локальную пагинацию.
  clearPaginationData();
  // Перемонтируем составные фильтры для очистки их внутреннего UI-состояния.
  state.filterResetKey += 1;
  // Удаляем параметры фильтрации из адресной строки.
  setQueries({
    q: undefined,
    parentIds: undefined,
    ordersIds: undefined,
    orderType: undefined,
    sortType: undefined,
    userId: undefined,
    warehouseReadinessDateFilter: undefined,
    isDiscontinued: undefined
  });
  // Даём watcher обработать изменения, пока автоматические запросы отключены.
  await nextTick();
  // Показываем загрузку исходной выборки.
  state.loader = true;

  try {
    // Выполняем единственный запрос с очищенными фильтрами.
    await updateData();
  } finally {
    // Возвращаем автоматическую реакцию на последующие изменения фильтров.
    state.isCanWatch = true;
  }
};

const selectUser = (): void => {
  state.showModalUserList = true;
};

const paginationFetch = async () => {
  try {
    state.currentPage += 1;
    state.isPaginating = true;

    await updateData();
  } catch {
    state.currentPage--;
  } finally {
    state.isPaginating = false;
  }
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAssemblesCount,
    itemsLength: state.getAssembles.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val)
    state.assemblyBodyItems.forEach(entity => state.checkAss.add(entity.id));
  else state.checkAss.clear();
};

const getCheck = (entity: AssembleTableBodyItem): void => {
  state.selectAssembly = entity;
  if (state.checkAss.has(entity.id)) {
    state.checkAss.delete(entity.id);
  } else {
    state.checkAss.add(entity.id);
  }
};

const setPath = (): void => {
  const parentIds: IParentItems[] = [
    ...state.byParents.cbedIds.map(id => ({
      id,
      type: EntityTypes.cbed as EntityTypes
    })),
    ...state.byParents.productIds.map(id => ({
      id,
      type: EntityTypes.product as EntityTypes
    })),
    ...state.byParents.detalIds.map(id => ({
      id,
      type: EntityTypes.detal as EntityTypes
    }))
  ];

  const query = {
    q: state.searchString || undefined,
    parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,
    ordersIds:
      state.filteringType === OrderTypeEnum.buyer
        ? state.shipmentIds?.length
          ? state.shipmentIds.map(id => id.toString())
          : undefined
        : state.stockIds?.length
          ? state.stockIds.map(id => id.toString())
          : undefined,
    orderType:
      state.shipmentIds?.length || state.stockIds?.length
        ? state.filteringType
        : undefined,
    sortType: state.sortTypeValue,
    userId: state.choosenUsers?.length ? state.choosenUsers[0] : undefined,
    warehouseReadinessDateFilter: getWarehouseReadinessDateFilterQuery(
      state.warehouseReadinessDateFilter
    ),
    isDiscontinued: setQueryBoolean(state.isDiscontinued)
  };
  setQueries(query);
};

const initUser = async (): Promise<void> => {
  if (!props.userId) return;

  const user = await fetchGetUserById({
    id: +props.userId,
    attributes: ['tabel', 'login', 'id'],
    includes: []
  });

  state.userInitials = [
    {
      key: String(user.id),
      value: user.login,
      hint: user.initial
    }
  ];
  state.choosenUsers = [String(user.id)];
  state.userIds = user.id;
};

onMounted(async () => {
  state.loader = true;
  clearPaginationData();
  await initUser();
  await updateData();
});

onBeforeUnmount(async () => {
  state.loader = true;
  state.searchString = '';
  clearPaginationData();
  state.loader = false;
});
</script>

<style scoped>
.order-filter__with-filters {
  --order-filter-size: 400px;
  display: grid;
  grid-template-columns: var(--order-filter-size) auto;
  row-gap: 15px;
  column-gap: 10px;
  grid-template-areas:
    'build  build'
    'filter filters'
    'table-layout table-layout';
}

.order-filter-wrapper__filters {
  &:deep(.select-list-yui-kit.parent-filter) {
    --width: 400px;
  }
}

.order-filter__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'build build'
    'filter filters'
    'filter table-layout';
}

.assembly-order {
  display: grid;
  gap: 10px;
  margin-top: 0px;
  align-items: start;
}

.assembly-table__checkbox {
  margin-top: 3px;
}

.assembly-sclad__table-layout {
  position: relative;
  grid-area: table-layout;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    'table'
    'footer';
  row-gap: 15px;
  min-width: 0;
}

.assembly-sclad__table-layout:has(> .assembly__print-choose),
.assembly-sclad__table-layout:has(> .assembly-sclad__excel-column-selection) {
  grid-template-columns: minmax(0, 1fr) 312px;
  grid-template-areas:
    'table .'
    'footer .';
  column-gap: 10px;
}

.assembly__print-choose {
  position: absolute;
  z-index: 9;
  inset: 0 0 0 auto;
  box-sizing: border-box;
  width: 312px;
  height: 100%;
  max-height: 100%;
  min-height: 0;
  overflow: hidden;
  align-content: stretch;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
}

.assembly__print-choose :deep(.export-table__table-wrapper) {
  height: auto;
  max-height: none;
  min-height: 0;
  overflow: hidden;
}

.assembly__print-choose :deep(.export-table__table) {
  height: 100%;
  max-height: 100%;
  min-height: 0;
  --scroll-wrapper-height: 100% !important;
  --scroll-wrapper-max-height: 100% !important;
}

.assembly__print-choose :deep(.scroll-wrapper),
.assembly__print-choose :deep(.scroll-wrapper__vertical-wrapper),
.assembly__print-choose :deep(.scroll-wrapper__horizont-wrapper) {
  height: 100%;
  min-height: 0;
}

.assembly__print-choose :deep(.scroll-wrapper__slot) {
  height: 100% !important;
  max-height: 100% !important;
  min-height: 0 !important;
  overflow-y: auto;
}

.assembly-sclad__excel-column-selection {
  position: absolute;
  /* Выбор столбцов прокручивается под фиксированным хэдером (10). */
  z-index: 9;
  inset: 0 0 0 auto;
  box-sizing: border-box;
  width: 312px;
  min-height: 0;
  overflow: hidden;
}

.assembly-sclad__excel-column-selection :deep(aside.export-table) {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  max-height: 100%;
  min-height: 0;
  overflow: hidden;
  align-content: stretch;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
}

.assembly-sclad__excel-column-selection :deep(.export-table__table-wrapper) {
  height: auto;
  max-height: none;
  min-height: 0;
  overflow: hidden;
}

.assembly-sclad__excel-column-selection :deep(.export-table__table) {
  height: 100%;
  max-height: 100%;
  min-height: 0;
  --scroll-wrapper-height: 100% !important;
  --scroll-wrapper-max-height: 100% !important;
}

.assembly-sclad__excel-column-selection :deep(.scroll-wrapper),
.assembly-sclad__excel-column-selection
  :deep(.scroll-wrapper__vertical-wrapper),
.assembly-sclad__excel-column-selection
  :deep(.scroll-wrapper__horizont-wrapper) {
  height: 100%;
  min-height: 0;
}

.assembly-sclad__excel-column-selection :deep(.scroll-wrapper__slot) {
  height: 100% !important;
  max-height: 100% !important;
  min-height: 0 !important;
  overflow-y: auto;
}

.assembly__select {
  --filter-padding: 11px 10px;
}

.assembly__warehouse-readiness {
  align-self: center;
}

.assembly__filter-discontinued {
  align-self: center;
}

.assembly__reset-button {
  align-self: center;
}

td.assembly__td-type {
  div.assembly__type {
    justify-content: center;
    display: grid;
  }
}

.order-filter-wrapper__filters {
  grid-area: filters;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: start;
  gap: 10px;
}

.order-filter-wrapper__filters .assembly__select {
  width: max-content;
}

.order-filter__section {
  grid-area: table;

  display: flex;
  flex-direction: column;
  gap: 10px;

  padding: 10px;
  background: var(--surface-overlay);
  overflow-x: hidden;
  max-width: calc(100vw - 265px - var(--offset));
  height: calc(100vh - 330px);
  border-radius: 10px;
}

.assembly-table {
  height: calc(100vh - 343px);
}

.assembly__circular-progress {
  display: inline-flex;
  gap: 10px;
}

.order-filter {
  overflow: hidden;
  padding-block: 9px;
  grid-area: filter;
  --order-filter-table-height: calc(100vh - 330px);
}

.order-filter__build {
  justify-self: start;
  grid-area: build;
  margin-bottom: -5px;
}

.assembly__buttons {
  grid-area: footer;
  display: grid;
  grid-auto-flow: column;
  gap: 10px;
  justify-self: end;
}

.assembly-table {
  font-size: 14px;
}
.assemble__table-th__checkbox {
  width: 50px;
}

.assemble__table-th__popover {
  width: 28px;
}

.assembly__table-number {
  width: 45px;
}

.assembly__table-type {
  width: 55px;
}

.assembly__table-designation {
  width: 160px;
}

.assembly__table-name {
  width: 200px;
}

.assembly__table-startTime {
  width: 100px;
}

.assembly__table-ordered {
  width: 100px;
}

.assembly__table-warehouseReadyDate {
  width: 100px;
}

.assembly__table-countOfSclad,
.assembly__table-orderedByPz {
  width: 100px;
}

.assembly__table-orderDemand {
  width: 88px;
  hyphens: auto;
}

/* Тот же акцент выбора Excel-столбцов, что в заказе склада на МО. */
th.assembly__table-checked {
  background-color: var(--table-surface-accent);
}

.assembly__table-deficit {
  width: 95px;
}

th.assembly__table-th {
  hyphens: auto;
  overflow-wrap: anywhere;

  & :deep(div.tooltip-yui-kit) {
    width: initial;
  }
}

.assembly-table .assembly__table-tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

td.assembly__td-name {
  overflow: hidden;
  word-wrap: break-word;
  position: relative;
}

.assembly-sclad__td_start-time {
  position: relative;
}

.assembly-sclad__td_warehouse-readiness-date_attention {
  background-color: var(--table-surface-ban);
  color: var(--status-errorDark);
}

.assembly-sclad__icon_time {
  position: absolute;
  bottom: 8px;
  left: 8px;
}

td.td-popover {
  vertical-align: middle;
  text-align: center;

  & .td-popover__wrapper {
    display: grid;
    justify-content: center;
    margin-left: 2px;
  }
}

td.assembly__td--long-names {
  word-wrap: break-word;

  & button {
    max-width: 100%;
  }
}

.assembly__table-image {
  --width: 85px;
  --height: 76px;
}

button.assembly__button {
  gap: 10px;
}

.assemble__skeleton {
  min-height: 1lh;
}

.assembly__wrapper {
  display: flex;
  justify-content: center;
}

.assemble__td:nth-child(4) .assemble__skeleton {
  min-height: 76px;
  width: 85px;
  margin: 0 auto;
}
</style>
