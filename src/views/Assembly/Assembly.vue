<template>
  <BasePage
    id="assembly-template"
    data-tour-id="Assembly-Main"
    :data-testid="'Assembly'"
    @unmount-support="startThisTour"
  >
    <template #title>
      <span>
        {{ $tt(`views.assembly.title`) }}
      </span>
    </template>
    <div class="assembly-order">
      <div
        class="order-filter__with-filters"
        :data-testid="`Assembly-Filters-Wrapper`"
      >
        <YButton
          v-permission-disabled="PRODUCTION_OPERATION_ASSEMBLY_PERMISSIONS.view"
          class="order-filter__build no-print"
          data-tour-id="Assembly-DetalByOperation"
          size="small"
          type="outline"
          :data-testid="`Assembly-Filters-ButtonAssemblyByOperation`"
          @click="openBuildOperation"
        >
          Сборка по операциям
        </YButton>

        <OrderFilter
          class="order-filter"
          data-tour-id="Assembly-OrderFilter"
          :data-testid="`Assembly-Filters-OrderFilter`"
          :selected-ids="initialOrdersIds"
          :subtype-entity="[IzdType.cbed, IzdType.product]"
          :type-entity="state.filteringType"
          @unmount-select="orderFiltering"
          @unmount-type="typeOrderFiltering"
        />

        <div
          class="order-filter-wrapper__filters"
          :data-testid="`Assembly-Filters`"
        >
          <ParentFilter
            class="assembly_parent-filter"
            data-tour-id="Assembly-ParentFilter"
            is-one
            multiple
            :data-testid="`Assembly-ParentFilter`"
            :initial-ids="initialParentIds"
            :is-show-detal="false"
            @unmount-select="unmountParentFilter"
          />

          <YFilterTag
            class="assembly__filter-type"
            data-tour-id="Assembly-TypeFilter"
            title="Тип: "
            :data-testid="`Assembly-Filters-Status`"
            :multiply="false"
            :options="state.sortTypes"
            :selected-values="[state.sortTypeValue]"
            @change="value => selectTypeFilter('selectType', value)"
          />

          <YFilterTag
            class="assembly__readines"
            data-tour-id="Assembly-ReadinessFilter"
            title="Готовность к сборке: "
            show-clear-button
            :data-testid="`Assembly-Filters-Status`"
            :multiply="false"
            :options="state.sortReadinesTypes"
            :selected-values="[state.sortReadiness]"
            @change="value => selectTypeFilter('selectReadines', value)"
          />

          <YBaseFilter
            v-model="state.choosenUsers"
            data-tour-id="Assembly-ExecutorFilter"
            default-option="Все"
            title="Исполнители:"
            is-posible-to-clear
            is-search
            is-show-mini-options
            :class="{
              assembly__select: true,
              'assembly__select-margin': true
            }"
            :options="state.userInitials"
            @change="clearBaseFilter"
            @click="selectUser"
          />
        </div>

        <div class="assembly__table-layout">
          <section
            class="order-filter__section"
            :data-testid="`Assembly-Section`"
          >
            <div class="order-filter__chips">
              <Chip
                v-model="state.isReadnessToComplectation"
                data-tour-id="Assembly-ChipReadiness"
                name="readness"
                :disabled="!state.getComplectIds.length || isDiabledFilter"
                :value="true"
              >
                Готовность к комплектации ({{ state.getComplectIds.length }})
              </Chip>

              <Chip
                v-model="state.notOrderedByProductionTask"
                data-tour-id="Assembly-ChipNotOrdered"
                name="notOrdered"
                :disabled="isDiabledFilter"
                :value="true"
              >
                Не заказано по ПЗ ({{ state.notOrderedAssembleCount }})
              </Chip>
            </div>

            <YTable
              ref="table"
              body-id="assemble-table-body"
              class="assembly-table"
              search-id="table-search"
              :data-testid="`Assembly-ScrollTable`"
              :is-error="state.isErrorFetch"
              @error-handler="unmountRefresh"
              @unmount-scroll="callPagination"
            >
              <template #head>
                <YHeadTableRow :data-testid="`Assembly-TableHead-TableRow`">
                  <YTableTh
                    id="assembly-table-checkbox"
                    class="assembly__table-th assemble__table-th__checkbox no-print"
                    :data-testid="`Assembly-TableHead-Checkbox`"
                  >
                    <div class="assembly__wrapper">
                      <YCheckbox
                        class="assembly-table__checkbox"
                        data-tour-id="AssemblyTable-HeadRow-TotalCheckbox"
                        size="small"
                        :data-testid="`Assembly-TableHeader-CheckboxSelectAll`"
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
                    :data-testid="`Assembly-TableHead-Popover`"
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
                    :data-testid="`Assembly-TableHead-Number`"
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
                    :data-testid="`Assembly-TableHead-Image`"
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
                    :data-testid="`Assembly-TableHead-Type`"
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
                    :data-testid="`Assembly-TableHead-Designation`"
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
                    :data-testid="`Assembly-TableHead-Name`"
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
                    :data-testid="`Assembly-TableHead-Starttime`"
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
                    :data-testid="`Assembly-TableHead-startTimeDelay`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(ProductionPlanSortField.startTimeDelay)
                    "
                  >
                    Просрочка начала работ, ч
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
                    :data-testid="`Assembly-TableHead-calculatedStartTimeDelay`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(
                        ProductionPlanSortField.calculatedStartTimeDelay
                      )
                    "
                  >
                    Просрочка расчётного начала работ, ч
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
                      'assembly__table-calculateNeedsTime',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('calculateNeedsTime'),
                        'no-print':
                          !state.checkColumns.has('calculateNeedsTime')
                      }
                    ]"
                    :data-testid="`Assembly-TableHead-Calculateneedstime`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(
                        ProductionPlanSortField.calculatedCreateTime
                      )
                    "
                  >
                    {{ $tt(`assembleTable.calculateNeedsTime`) }}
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
                    :data-testid="`Assembly-TableHead-Calculatedcreatetime`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(
                        ProductionPlanSortField.calculateNeedsTime
                      )
                    "
                  >
                    {{ $tt(`assembleTable.calculatedCreateTime`) }}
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
                    :data-testid="`Assembly-TableHead-productionDelay`"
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
                    id="assembly-table-ordered"
                    v-model="
                      state.sortedThColumns[
                        ProductionPlanSortField.orderedByProduction
                      ].sortDesc
                    "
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
                    :data-testid="`Assembly-TableHead-Ordered`"
                    :disabled="state.loader"
                    @unmount-change="
                      handleChangeSortTh(
                        ProductionPlanSortField.orderedByProduction
                      )
                    "
                  >
                    {{ $tt(`assembleTable.ordered`) }}
                  </TableThSort>

                  <YTableTh
                    id="assembly-table-readinessToComplectation"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-readinessToComplectation"
                    :class="[
                      'assembly__table-readinessToComplectation',
                      {
                        'assembly__table-checked': state.checkColumns.has(
                          'readinessToComplectation'
                        ),
                        'no-print': !state.checkColumns.has(
                          'readinessToComplectation'
                        )
                      }
                    ]"
                    :data-testid="`Assembly-TableHead-Readinesstocomplectation`"
                  >
                    {{ $tt(`assembleTable.readinessToComplectation`) }}
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-completionToBuild"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-completionToBuild"
                    :class="[
                      'assembly__table-completionToBuild',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('completionToBuild'),
                        'no-print': !state.checkColumns.has('completionToBuild')
                      }
                    ]"
                    :data-testid="`Assembly-TableHead-Completiontobuild`"
                  >
                    <YTooltip
                      class="assembly__table-tooltip"
                      position="top-right"
                      size="small"
                      type="black"
                      :hint="$tt(`assembleTable.completionToBuildTooltip`)"
                    >
                      {{ $tt(`assembleTable.completionToBuild`) }}
                    </YTooltip>
                  </YTableTh>

                  <YTableTh
                    id="assembly-table-timeComplete"
                    class="assembly__table-th"
                    data-tour-id="AssemblyTable-HeadRow-timeComplete"
                    :class="[
                      'assembly__table-timeComplete',
                      {
                        'assembly__table-checked':
                          state.checkColumns.has('timeComplete'),
                        'no-print': !state.checkColumns.has('timeComplete')
                      }
                    ]"
                    :data-testid="`Assembly-TableHead-Timecomplete`"
                  >
                    {{ $tt(`assembleTable.timeComplete`) }}
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #search>
                <YSearch
                  v-model="state.searchString"
                  class="large-table__search"
                  data-tour-id="Assembly-Search"
                  show-history
                  :data-testid="`Assembly-TableHead-Search`"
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
                    v-for="(assemble, idx) of state.assemblyBodyItems"
                    :key="assemble.id"
                    :data-testid="`Assembly-TableBody-Tr${assemble.id}`"
                    @mousedown="getCheck(assemble)"
                  >
                    <!-- Чекбокс -->
                    <YTableTd
                      class="center no-print"
                      :data-testid="`Assembly-TableHead-TableTd`"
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
                      :data-testid="`Assembly-TableHead-Popover`"
                      @click.stop="openPopover(assemble.id)"
                      @mousedown.stop
                    >
                      <div
                        class="td-popover__wrapper"
                        :data-testid="`Assembly-TableHead-PopoverWrapper`"
                      >
                        <ActionPopover
                          :is-show="state.openPopover[assemble.id]"
                          :options="getOptionsPopover(assemble)"
                          :tooltip="$tt(`views.assembly.tooltipPopover`)"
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
                      :data-testid="`Assembly-TableBody-Index`"
                    >
                      {{ idx + 1 }}
                    </YTableTd>

                    <!-- Изображение -->
                    <YTableTd
                      id="th2"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('image')
                      }"
                      :data-testid="`Assembly-TableBody-Image`"
                    >
                      <TableImage
                        class="assembly__table-image"
                        :ava-alt="assemble.name"
                        :ava-path="assemble.image"
                        :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
                      />
                    </YTableTd>

                    <!-- Тип -->
                    <YTableTd
                      id="th3"
                      class="assembly__td-type center p-0"
                      :class="{
                        'no-print': !state.checkColumns.has('type')
                      }"
                      :data-testid="`Assembly-TableBody-Type`"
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
                      :data-testid="`Assembly-TableBody-TdDesignation`"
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
                      :data-testid="`Assembly-TableBody-TdName`"
                      @click.stop="openIzd(assemble)"
                      @mousedown.stop
                    >
                      <TableNameCell
                        :attention="assemble.attention"
                        :description="assemble.description"
                        :discontinued="assemble.discontinued"
                        :footer-data-testid="`Assembly-TableBody-Name-Footer`"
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
                          :data-testid="`Assembly-TableBody-Name`"
                          @click.stop="openIzd(assemble)"
                          @keyup.enter="openIzd(assemble)"
                        >
                          {{ assemble.name }}
                        </button>
                      </TableNameCell>
                    </YTableTd>

                    <!-- Начало работ -->
                    <YTableTd
                      v-permission-disabled="ORDERS_LIST_VIEW_POLICY"
                      class="center assembly-template__td"
                      data-testid="OperationTable-tdStartTime"
                      :class="[
                        { 'no-print': !state.checkColumns.has('startTime') },
                        getStartTimeClass(
                          assemble.startTime,
                          assemble.firstPlanReadyDate
                        )
                      ]"
                    >
                      {{ getLocalDateAndTime(assemble.startTime, true) || '-' }}

                      <TableTimeAttentionIcon
                        v-if="
                          getStartTimeClass(
                            assemble.startTime,
                            assemble.firstPlanReadyDate
                          )
                        "
                        class="assembly-template__icon_time"
                        :tooltip="
                          getDateTooltip([
                            [
                              getCheckOverlayStartTime(
                                assemble.startTime,
                                assemble.firstPlanReadyDate
                              ),
                              DateAlertMessage.earlyStartTimeOperation
                            ],
                            [
                              getCheckLateStartTime(assemble.startTime),
                              DateAlertMessage.earlyStartTime
                            ]
                          ])
                        "
                      />
                    </YTableTd>

                    <!-- Просрочка начала работ, ч -->
                    <YTableTd
                      v-number-colored.isPositive
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('startTimeDelay')
                      }"
                      :data-testid="`Assembly-TableBody-TdStartTimeDelay`"
                    >
                      {{ getTimeHoursFromMinutes(assemble.startTimeDelay) }}
                    </YTableTd>

                    <!-- Просрочка расчётного начала работ, ч -->
                    <YTableTd
                      v-number-colored.isPositive
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has(
                          'calculatedStartTimeDelay'
                        )
                      }"
                      :data-testid="`Assembly-TableBody-TdCalculatedStartTimeDelay`"
                    >
                      {{
                        typeof assemble.calculatedStartTimeDelay === 'number'
                          ? getTimeHoursFromMinutes(
                              assemble.calculatedStartTimeDelay
                            )
                          : '-'
                      }}
                    </YTableTd>

                    <!-- Требуемая дата изготовления -->
                    <YTableTd
                      class="center"
                      data-testid="OperationTable-tdStartTime"
                      :class="{
                        link: assemble.calculateNeedsTime,
                        'no-print':
                          !state.checkColumns.has('calculateNeedsTime')
                      }"
                      @click.stop="handleClickOnRequiredTime(assemble)"
                      @mousedown.stop
                    >
                      {{
                        getLocalDateAndTime(
                          assemble.calculateNeedsTime,
                          true
                        ) || '-'
                      }}
                    </YTableTd>

                    <!-- Расчётная дата изготовления -->
                    <YTableTd
                      class="center assembly-template__td"
                      data-testid="OperationTable-tdEstimateDate"
                      :class="[
                        {
                          'no-print': !state.checkColumns.has(
                            'calculatedCreateTime'
                          )
                        },
                        getAlertDateClass(
                          assemble.calculatedCreateTime,
                          assemble.calculateNeedsTime
                        ),
                        {
                          color_red: getAlertIsNotExistMainTime(
                            assemble?.operationsArr
                          )
                        }
                      ]"
                    >
                      {{
                        assemble.calculatedCreateTime
                          ? getLocalDateAndTime(
                              assemble.calculatedCreateTime,
                              true
                            )
                          : '-'
                      }}

                      <TableTimeAttentionIcon
                        v-if="
                          getAlertDateClass(
                            assemble.calculatedCreateTime,
                            assemble.calculateNeedsTime
                          )
                        "
                        class="assembly-template__icon_time"
                        :tooltip="
                          getDateTooltip([
                            [
                              getAlertDateClass(
                                assemble.calculatedCreateTime,
                                assemble.calculateNeedsTime
                              ),
                              DateAlertMessage.latePrepare
                            ]
                          ])
                        "
                      />

                      <TableIsNotExistTimeIcon
                        v-if="
                          getAlertIsNotExistMainTime(assemble?.operationsArr)
                        "
                        class="assembly-template__icon assembly-template__icon_not-exist"
                      />
                    </YTableTd>

                    <YTableTd
                      v-number-colored.isPositive
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('productionDelay')
                      }"
                      :data-testid="`Assembly-TableBody-TdProductionDelay`"
                    >
                      {{ getTimeHoursFromMinutes(assemble.productionDelay) }}
                    </YTableTd>

                    <!-- Заказано -->
                    <YTableTd
                      id="th6"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('ordered')
                      }"
                      :data-testid="`Assembly-TableBody-TdKolvo`"
                    >
                      {{ assemble.ordered }}
                    </YTableTd>

                    <!-- Готово к комплектации -->
                    <YTableTd
                      id="th18"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has(
                          'readinessToComplectation'
                        )
                      }"
                      :data-testid="`Assembly-TableBody-TdQuantityToComplect`"
                      :rowspan="1"
                    >
                      {{ assemble.quantityToComplect }}
                    </YTableTd>

                    <!-- Готовность к сборке -->
                    <YTableTd
                      v-if="assemble.completionToBuild !== undefined"
                      id="th11"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('completionToBuild')
                      }"
                      :data-testid="`Assembly-TableBody-Collected`"
                    >
                      <div class="assemble__table-td-complete">
                        <YBadges
                          v-if="assemble?.collected > 0"
                          text="Да"
                          type="green"
                          disabled
                        />
                        <YBadges v-else text="Нет" type="red" disabled />
                        <span> {{ assemble.completionToBuild }} </span>
                      </div>
                    </YTableTd>

                    <!-- Время на изготовление -->
                    <YTableTd
                      v-if="assemble.timeComplete !== undefined"
                      id="th13"
                      class="center"
                      :class="{
                        'no-print': !state.checkColumns.has('timeComplete')
                      }"
                      :data-testid="`Assembly-TableBody-TimeComplite`"
                    >
                      {{ assemble?.timeComplete }}
                    </YTableTd>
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
            :data-testid="`Assembly-ButtonControl`"
          >
            <YTooltip
              hint="Сначала закончите настройку столбцов"
              position="top-center"
              :is-can-show="state.choosePrint"
            >
              <YButton
                class="assembly__button"
                data-tour-id="Assembly-ColumnButton"
                size="small"
                :data-testid="`Assembly-Button-PrintColumns`"
                :disabled="
                  state.choosePrint || state.isExcelColumnSelectionOpen
                "
                @click="openChoosePrint"
              >
                <template #left-icon>
                  <YIcon height="16" name="printer" width="16" />
                </template>
                Столбцы для печати
              </YButton>
            </YTooltip>

            <YButton
              data-tour-id="Assembly-ExcelExportButton"
              size="small"
              :data-testid="`Assembly-Button-ExportToExcel`"
              :disabled="
                state.choosePrint ||
                state.isExcelColumnSelectionOpen ||
                isExporting
              "
              @click="openExcelColumnSelection"
            >
              Экспорт в EXCEL
            </YButton>

            <YButton
              v-permission-disabled="PRODUCTION_ASSEMBLY_PERMISSIONS.archive"
              class="assembly__button"
              data-tour-id="Assembly-ArchiveButton"
              size="small"
              :data-testid="`Assembly-Button-Archive`"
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
              v-if="state.choosePrint"
              class="assembly__print-choose no-print"
              translation-prefix="assembleTable"
              :columns="tableHeadersFiled"
              :data-testid="`Assembly-Print`"
              :elements="state.assemblyBodyItems"
              :type="ExportTypesEnum.pdf"
              @unmount-cancel="state.choosePrint = false"
              @unmount-print="unmountPrint"
              @unmount-select="unmountChooseColumns"
            />

            <div
              v-if="state.isExcelColumnSelectionOpen"
              class="assembly__excel-column-selection no-print"
            >
              <ExportTable
                translation-prefix="assembleTable"
                :check-columns="state.checkColumns"
                :columns="tableHeadersFiled"
                :data-testid="`Assembly`"
                :elements="state.assemblyBodyItems"
                :type="ExportTypesEnum.excel"
                @unmount-cancel="state.isExcelColumnSelectionOpen = false"
                @unmount-select="unmountChooseColumns"
              >
                <template #title> Выбор столбцов </template>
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
                      data-tour-id="Assembly-ExcelExportAction"
                      size="little"
                      :aria-label="
                        exportDisabledReason
                          ? `Экспортировать. ${exportDisabledReason}`
                          : 'Экспортировать'
                      "
                      :data-testid="`Assembly-Buttons-Export`"
                      :disabled="state.checkColumns.size === 0 || isExporting"
                      @click="exportAssemblyToExcel"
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
      :data-testid="`Assembly-BanModal`"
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
      :data-testid="`Assembly-Modal-OpenFile`"
      :open="state.showModalFiles"
      @close="state.showModalFiles = false"
    />
    <ModalDescription
      :open="state.showDescriptionModal"
      :parametrs="state.description"
      @unmount-close="state.showDescriptionModal = false"
    />

    <ModalOperationPath
      :assembleId="state.selectAssembly?.id"
      :data-testid="`Assembly-Modal-OpenPath${state.selectAssembly?.id}`"
      :open="state.isShowAsembleOperationModal"
      @unmount-close="unmountCloseModal"
      @unmount-save="unmountOperationPath"
    />
    <ModalWorkingsOperations
      :data-testid="`Assembly-Modal-WorkingsOperations`"
      :is-type="ProductionOperationType.assembly"
      :open="state.openBuildOperation"
      @unmount-close="state.openBuildOperation = false"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectAssembly?.cbedId"
      :acess="state.hasAcess"
      :data-testid="`Assembly-NeedShipmentsToScladModal${state.selectAssembly?.cbedId}`"
      :open="state.modalShipmentsOpen"
      :type="state.selectAssembly?.type"
      @unmount-close="state.modalShipmentsOpen = false"
    />

    <ModalShipmentsToIzed
      :id="state.idForSchipment"
      :data-testid="`Assembly-ModalShipmentsToIzed${state.idForSchipment}`"
      :open="state.showShipments"
      :type="state.typeForShipment"
      @unmount-close="state.showShipments = false"
    />

    <ModalCbed
      :id="state.cbedId"
      :data-testid="`Assembly-ModalCbed${state.cbedId}`"
      :open="state.modalCbed"
      @unmount-close="closeCbed"
    />
    <ModalProduct
      :id="state.productId"
      :data-testid="`Assembly-Modal-Product${state.productId}`"
      :open="state.modalProduct"
      @unmount-close="closeProduct"
    />
    <ModalUsersList
      get-one
      :data-testid="`Assembly-Modal-UsersList`"
      :open-modal="state.showModalUserList"
      :users-list="[state.userIds]"
      @close="state.showModalUserList = false"
      @unmount="unmountUser"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import { random } from 'lodash';
import { showMessage } from '@/utils';
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { handleScroll } from '@/utils/pagination';
import {
  isAssemblyTableColumn,
  useAssembleTable
} from './extenstions/use-assembly-table';
import { useTour } from '@/extensions/use-tour';
import { assemblyTour } from './assembly.tour';

import { usePermissionsStore } from '@/stores/permissions';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';

import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import TableImage from '@/UI/TableImage.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

import {
  AssembleIzdEnum,
  OrderTypeEnum,
  SortReadinesEnum,
  EntityTypes,
  ExcelExportReportType,
  IzdType,
  ProductionOperationType,
  IFiltersByByOrder,
  ProductionPlanSortField,
  ModelAssemble,
  GetAssemblePaginationDtoZodType,
  precentWorksAsOperation,
  returnKolvoCreateWorking
} from '@pksep/zod-shared';
import { ExportTypesEnum } from '@/UI/ExportTable/interface/interface';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import {
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import { TCroppedUser } from '@/stores/interfaces/users';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import Chip from '@/UI/Chips/Chip.vue';
import { printHtmlSafely } from '@/utils/print/print-html-safely';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import getStartTimeClass, {
  getCheckLateStartTime,
  getCheckOverlayStartTime
} from '@/utils/date/get-start-time-class';
import { DateAlertMessage } from '@/utils/enums';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import { AssembleTableBodyItem } from '@/views/Assembly/interfaces/interfaces';
import { isClientError } from '@pksep/reqi';
import { Table } from '@pksep/yui';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { TOrderedCalculatedCreatedAndNeedTimeSortField } from '@/utils/interface/sorting';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import useAssemble from '@/api/assemble';
import useSignal from '@/extensions/use-signal';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import {
  PRODUCTION_ASSEMBLY_PERMISSIONS,
  PRODUCTION_OPERATION_ASSEMBLY_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import useExcelExport from '@/extensions/excel-export/use-excel-export';
import useFilters from '@/extensions/filters/use-filter';
import parseInitialParentIds from '@/utils/filters/parse-initial-parent-ids';
import getInitialByParents from '@/utils/filters/get-initial-by-parents';
import useUsers from '@/api/users';
import { getQueryString } from '@/extensions/filters/query-filter-utils';

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);

const ModalWorkingsOperations = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorkingsOperations.vue')
);

const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);

const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);

const ModalUsersList = defineAsyncComponent(
  () => import('@/components/Users/ModalListUser.vue')
);

const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);

const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNeedShipmentsToSclad.vue')
);

const ModalAttachFileComponent = defineAsyncComponent(
  () => import('@/components/FileBase/ModalAttachFileComponent.vue')
);

const productStore = useProductStore();
const cbedStore = useCbedStore();

const permissionsStore = usePermissionsStore();
const { fetchAssemblePagination, deleteAssemble } = useAssemble();
const { signal, createUpdateDataSignal } = useSignal();
const { canViewCatalogEntity } = useCatalogEntityPermissions();
const { exportDisabledReason, isExporting, startExcelExport } =
  useExcelExport();
const { setQueries } = useFilters();
const { fetchGetUserById } = useUsers();

const { assemblyTableBodyItem, assemblyTableHeaderItems } = useAssembleTable();

const { startThisTour } = useTour('Assembly-Tour', assemblyTour);

const props = withDefaults(
  defineProps<{
    q?: string;
    parentIds?: string;
    ordersIds?: string[] | string;
    orderType?: OrderTypeEnum;
    sortType?: AssembleIzdEnum;
    sortReadiness?: SortReadinesEnum;
    userId?: string;
  }>(),
  {
    q: '',
    orderType: OrderTypeEnum.buyer,
    sortType: AssembleIzdEnum.all
  }
);

const initialOrdersIds = props.ordersIds
  ? Array.isArray(props.ordersIds)
    ? props.ordersIds.map(order => Number(order))
    : [Number(props.ordersIds)]
  : undefined;

const initialParentIds = parseInitialParentIds(props.parentIds || '');

/**
 * Возвращает начальный фильтр готовности к сборке из query-параметра.
 * @returns Валидное значение фильтра готовности или дефолт "Все".
 */
const getInitialSortReadiness = (): SortReadinesEnum => {
  // Нормализуем query к одиночной строке перед сравнением с enum.
  const sortReadiness = getQueryString(props.sortReadiness);

  // Разрешаем только значения, которые есть в вариантах фильтра.
  if (sortReadiness === SortReadinesEnum.yes) return SortReadinesEnum.yes;
  if (sortReadiness === SortReadinesEnum.no) return SortReadinesEnum.no;

  // Пустой или неизвестный query сохраняет прежний дефолт страницы.
  return SortReadinesEnum.any;
};

const state = reactive({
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
  buildOperationKey: random(1, 999),

  loader: false,
  isErrorFetch: false,
  isPaginating: false,
  isReadnessToComplectation: false,
  notOrderedByProductionTask: false,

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

  sortReadiness: getInitialSortReadiness(),
  sortReadinesTypes: [
    {
      label: 'Нет',
      value: SortReadinesEnum.no,
      type: 'red'
    },
    {
      label: 'Да',
      value: SortReadinesEnum.yes,
      type: 'green'
    }
  ],

  userInitials: [],
  choosenUsers: [],
  userIds: null,

  cbedId: null,
  productId: null,
  modalProduct: false,
  modalCbed: false,
  modalShipmentsOpen: false,
  showModalWorkers: false,

  selectAssembly: null,

  currentPage: 0,
  isScrolling: false,
  isArchive: false,
  searchString: props.q,
  checkColumns: new Set<string>(),

  showShipments: false,
  banDialog: false,
  choosePrint: false,
  isExcelColumnSelectionOpen: false,
  openPopover: {},
  checkAss: new Set<number>(),
  byParents: props.parentIds
    ? getInitialByParents(props.parentIds)
    : {
        productIds: [],
        cbedIds: [],
        detalIds: []
      },
  notOrderedAssembleCount: 0,

  getAssembles: [],
  getAssemblesCount: 0,
  getComplectIds: [],
  hasAcess: computed(() =>
    permissionsStore.canRequirement(PRODUCTION_ASSEMBLY_PERMISSIONS.update)
  ),
  assemblyTableHeaderItems,
  assemblyBodyItems: [],
  sortedThColumns: {
    [ProductionPlanSortField.calculateNeedsTime]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.calculateNeedsTime,
      number: 0
    },
    [ProductionPlanSortField.calculatedCreateTime]: {
      sortDesc: false,
      sortField: ProductionPlanSortField.calculatedCreateTime,
      number: 1
    },
    [ProductionPlanSortField.orderedByProduction]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.orderedByProduction,
      number: 0
    },
    [ProductionPlanSortField.productionDelay]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.productionDelay,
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
  } as Record<
    TOrderedCalculatedCreatedAndNeedTimeSortField,
    ITableSortThItemWithNumber<TOrderedCalculatedCreatedAndNeedTimeSortField>
  >
});

const tableHeadersFiled = computed(() => {
  return state.assemblyTableHeaderItems.map(item => ({
    field: item.label,
    label: item.label,
    translationKey:
      'selectionTranslationKey' in item
        ? item.selectionTranslationKey
        : item.label
  }));
});

const countColumn = computed(() => state.assemblyTableHeaderItems.length + 2);

const isDiabledFilter = computed(() => state.loader || state.isPaginating);

const tableRef = useTemplateRef<InstanceType<typeof Table> | null>('table');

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
};

/**
 * Обновляет сборку после изменения производственного пути в модальном окне.
 * @param assemble - Обновленная модель сборки.
 */
const unmountOperationPath = async (assemble: ModelAssemble): Promise<void> => {
  // Без id нельзя найти и обновить запись в сторе.
  if (assemble?.id) {
    const assembly = state.getAssembles.find(
      entity => entity.id === assemble.id
    );
    if (!assembly) return;
    const kits = assembly?.assembly_kits?.slice(0);
    Object.assign(assembly, assemble);
    assembly.precentCreated = precentWorksAsOperation(assemble);

    assembly.assembly_kits = kits;

    if (assembly?.current) {
      const updatedOperations = assemble.tech_process.operations.find(
        operation => assembly.current.id === operation.id
      );

      assembly.current = {
        ...updatedOperations,
        countCreated: returnKolvoCreateWorking(updatedOperations.marks, false)
      };
    }
  }
};

const unmountChooseColumns = (columns: Set<string | number>): void => {
  // Общий компонент поддерживает строковые и числовые ключи, а таблица сборки использует строки.
  state.checkColumns = new Set(Array.from(columns).map(String));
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
  state.buildOperationKey = random(1, 999);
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
 * Открывает прежний выбор столбцов для печати.
 */
const openChoosePrint = (): void => {
  state.isExcelColumnSelectionOpen = false;
  state.choosePrint = true;
};

/**
 * Открывает блок выбора столбцов для нового Excel-экспорта.
 */
const openExcelColumnSelection = (): void => {
  state.choosePrint = false;
  state.isExcelColumnSelectionOpen = true;
};

/**
 * Передаёт отчёт «Сборка» в общую очередь и закрывает выбор после принятия задания.
 */
const exportAssemblyToExcel = async (): Promise<void> => {
  // Сервер получит текущие фильтры и ключи выбранных пользователем столбцов.
  const isQueued = await startExcelExport({
    reportType: ExcelExportReportType.assemblyList,
    columns: Array.from(state.checkColumns).filter(isAssemblyTableColumn),
    filters: getAssemblyFilters()
  });

  if (isQueued) {
    // Задание принято: возвращаем пользователя к таблице, файл продолжает формироваться.
    state.checkColumns.clear();
    state.isExcelColumnSelectionOpen = false;
  }
};

const closePopover = (id: number): void => {
  state.openPopover[id] = false;
};

/**
 * Открывает список заказов по требуемой дате сборки или изделия.
 * @param ass - Строка сборки или изделия.
 */
const handleClickOnRequiredTime = (ass: AssembleTableBodyItem): void => {
  // Без требуемой даты список заказов не открываем.
  if (!ass.calculateNeedsTime) return;

  // Используем существующий путь открытия «Списка заказов».
  returnShipmentsDateModal(ass);
};

const handleBan = async (): Promise<void> => {
  if (!state.checkAss.size)
    return showMessage('', 'Выберите объект для удаления', 'w');

  state.loader = true;

  const promises = [];
  for (const assembleId of Array.from(state.checkAss)) {
    try {
      const func = async (): Promise<void> => {
        await deleteAssemble(assembleId);

        state.checkAss.delete(assembleId);
        state.assemblyBodyItems = state.assemblyBodyItems.filter(
          item => item.id !== assembleId
        );
        state.getAssembles = state.getAssembles.filter(
          item => item.id !== assembleId
        );
        state.getAssemblesCount -= 1;
      };

      promises.push(func());
    } catch (error) {
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return;
      }

      throw error;
    }
  }

  await Promise.all(promises);

  state.loader = false;

  return showMessage('', 'Статус Сборки изменен', 's');
};

const openIzd = (ass: AssembleTableBodyItem): void => {
  // Программный вызов не должен обходить ограничение клика по ячейке.
  if (!canViewCatalogEntity(ass.type)) return;

  const id = ass.cbedId;
  if (!id) return;
  if (ass.type === IzdType.cbed) {
    state.cbedId = id;
    state.modalCbed = true;
  } else {
    state.productId = id;
    state.modalProduct = true;
  }
};

const returnShipmentsDateModal = ({
  type,
  cbedId
}: Pick<AssembleTableBodyItem, 'type' | 'cbedId'>): void => {
  state.typeForShipment =
    type === IzdType.cbed ? EntityTypes.cbed : EntityTypes.product;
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

/**
 * Применяет выбранные заказы к серверному фильтру таблицы сборки.
 * @param ids Идентификаторы выбранных заказов покупателя или склада.
 */
const orderFiltering = async (ids: number[]): Promise<void> => {
  // Сбрасываем идентификаторы заказов покупателя перед применением выбора.
  state.shipmentIds = null;

  // Сохраняем выбранные ID в поле активного типа заказов.
  if (state.filteringType === OrderTypeEnum.buyer) {
    state.shipmentIds = ids;
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    state.stockIds = ids;
  }

  // Сервер самостоятельно определяет связанные сущности по переданным ID заказов.
  state.loader = true;

  // Загружаем таблицу один раз с актуальным фильтром заказов.
  clearPaginationData();
  setPath();
  await updateData();
};

const getOptionsPopover = computed(() => {
  const orders = (assembly: AssembleTableBodyItem) => ({
    value: 'Заказы',
    permission: ORDERS_LIST_VIEW_POLICY,
    function: () => returnShipmentsDateModal(assembly)
  });

  return (assembly: AssembleTableBodyItem) => [
    orders(assembly),
    {
      value: 'Документы',
      function: () => openDocuments(assembly.cbedId, assembly.type)
    },
    {
      value: 'Примечание',
      function: () => openDescription(assembly.description)
    },
    ...(assembly.type !== 'product'
      ? [
          {
            value: 'Принадлежность',
            function: () => openNeedShipmentsToSclad(assembly)
          }
        ]
      : [])
  ];
});

const openNeedShipmentsToSclad = (assembly: AssembleTableBodyItem): void => {
  state.selectAssembly = {
    cbedId: assembly.cbedId,
    type: assembly.type === IzdType.cbed ? IzdType.cbed : IzdType.product
  };
  state.modalShipmentsOpen = true;
};

const openDescription = (description: string): void => {
  state.description = description;
  state.showDescriptionModal = true;
};

const openDocuments = async (id: number, typeIzd: IzdType): Promise<void> => {
  const entity =
    typeIzd === IzdType.cbed
      ? await cbedStore.fetchIncludesCbed({
          includes: ['documents'],
          id
        })
      : await productStore.fetchIncludesProduct({
          includes: ['documents'],
          id
        });

  if (!entity?.documents?.length) return showMessage('', 'Документов нет', 'w');

  state.showModalFiles = true;

  state.itemFiles = entity.documents;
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
  (): ITableSortThItemWithNumber<TOrderedCalculatedCreatedAndNeedTimeSortField>[] => {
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
  (): ITableSortThItem<TOrderedCalculatedCreatedAndNeedTimeSortField>[] => {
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
const handleChangeSortTh = (
  sortType: TOrderedCalculatedCreatedAndNeedTimeSortField
): void => {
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
    () => state.byParents,
    () => state.isReadnessToComplectation,
    () => state.notOrderedByProductionTask,
    () => state.sortedThColumns
  ],
  async () => {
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
 * Сохраняет активные фильтры страницы сборки в query-параметры URL.
 */
const setPath = (): void => {
  // Родительские объекты сохраняются в формате, который понимает ParentFilter.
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

  // Выбранные заказы зависят от активного типа заказов.
  const ordersIds =
    state.filteringType === OrderTypeEnum.buyer
      ? state.shipmentIds
      : state.stockIds;

  // Query хранит только активные фильтры, чтобы пустые значения очищали URL.
  setQueries({
    q: state.searchString || undefined,
    parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,
    ordersIds: ordersIds?.length
      ? ordersIds.map(id => id.toString())
      : undefined,
    orderType: ordersIds?.length ? state.filteringType : undefined,
    sortType: state.sortTypeValue,
    sortReadiness:
      state.sortReadiness && state.sortReadiness !== SortReadinesEnum.any
        ? state.sortReadiness
        : undefined,
    userId: state.choosenUsers?.length ? state.choosenUsers[0] : undefined
  });
};

/**
 * Восстанавливает выбранного исполнителя из query-параметра userId.
 */
const initUser = async (): Promise<void> => {
  // Без userId нечего восстанавливать.
  if (!props.userId) return;

  // Загружаем минимальные поля пользователя для отображения в YBaseFilter.
  const user = await fetchGetUserById({
    id: Number(props.userId),
    attributes: ['id', 'login', 'initial'],
    includes: []
  });

  // Заполняем option фильтра в том же формате, что и при ручном выборе.
  state.userInitials = [
    {
      key: String(user.id),
      value: user.login,
      hint: user.initial
    }
  ];

  // Синхронизируем model-value фильтра и API-фильтр.
  state.choosenUsers = [String(user.id)];
  state.userIds = user.id;
};

const updateAssemblyItems = (): AssembleTableBodyItem[] => {
  const existingIds = new Set();
  if (state.currentPage !== 0) {
    for (const item of state.assemblyBodyItems) {
      existingIds.add(item.id);
    }
  }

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

  for (let i = 0; i < updatedList.length; i++) {
    updatedList[i].number = i + 1;
    updatedList[i].inx = i;
  }

  return updatedList;
};

/**
 * Собирает единый набор фильтров для таблицы и полного Excel-экспорта.
 * @returns Текущие фильтры и сортировка без номера страницы.
 */
const getAssemblyFilters = (): Omit<
  GetAssemblePaginationDtoZodType,
  'page'
> => {
  // Фильтр заказа использует тот же источник идентификаторов, что и экранная таблица.
  let orderIds: number[] = [];

  if (state.filteringType === OrderTypeEnum.buyer) {
    orderIds = state.shipmentIds ?? [];
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    orderIds = state.stockIds ?? [];
  }

  let byOrder: IFiltersByByOrder | undefined;

  if (orderIds.length) {
    byOrder = {
      orderId: orderIds,
      customer: state.filteringType
    };
  }

  // Возвращаем один контракт, чтобы экран и экспорт не расходились по фильтрам.
  return {
    isBan: state.isArchive,
    searchString: state.searchString,
    type: state.sortTypeValue,
    byParents: state.byParents,
    byOrder,
    sortReadines: state.sortReadiness,
    responsibleUserId: state.userIds,
    onlyCanComplect: state.isReadnessToComplectation,
    notOrderedByProductionTask: state.notOrderedByProductionTask,
    sort: getSortItemsForRequest()
  };
};

/**
 * Загружает очередную страницу основной таблицы сборок.
 */
const updateData = async (): Promise<void> => {
  // Сбрасываем прошлую ошибку перед новым запросом данных.
  state.isErrorFetch = false;

  // Создаем новый signal, отменяющий предыдущий запрос таблицы.
  const currentSignal = createUpdateDataSignal();

  // Сохраняем signal для отмены при запуске следующего запроса.
  signal.value = currentSignal;

  try {
    const res = await fetchAssemblePagination(
      {
        ...getAssemblyFilters(),
        page: state.currentPage
      },
      currentSignal
    );

    // Не применяем результат отмененного запроса к актуальному состоянию.
    if (currentSignal.aborted) return;

    state.getAssembles = state.getAssembles.concat(res.rows);
    state.getAssemblesCount = res.count;
    state.getComplectIds = res.complect;

    state.notOrderedAssembleCount = res.notOrderedAssembleCount;

    state.assemblyBodyItems = updateAssemblyItems();
  } catch (error) {
    // Отмененный запрос не считается ошибкой загрузки данных.
    if (currentSignal.aborted) return;

    // Переключаем таблицу в состояние ошибки с возможностью обновления.
    state.isErrorFetch = true;

    // Показываем сообщение API для ожидаемой клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }

    // Ошибку не пробрасываем, чтобы пользователь мог повторить запрос из таблицы.
    return;
  } finally {
    // Снимаем общий skeleton после успешного или неуспешного запроса.
    state.loader = false;
  }
};

/**
 * Повторно загружает текущую страницу сборки после ошибки запроса.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  state.loader = true;

  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.
  await updateData();
};

const clearPaginationData = () => {
  state.currentPage = 0;
  state.isArchive = false;
  state.checkAss.clear();
  state.getAssembles = [];
  state.getAssemblesCount = 0;
  state.assemblyBodyItems = [];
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

/**
 * Печатает прежнее представление таблицы сборки с выбранными столбцами.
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
      }
    `
  });
};

onMounted(async () => {
  state.loader = true;
  clearPaginationData();
  await initUser();
  await updateData();
});

onBeforeUnmount(async () => {
  state.searchString = '';
  clearPaginationData();
});
</script>

<style scoped>
.order-filter__with-filters {
  --order-filter-size: 400px;
  display: grid;
  grid-template-columns: var(--order-filter-size) minmax(0, 1fr);
  row-gap: 15px;
  column-gap: 10px;
  grid-template-areas:
    'build build'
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

  & .assembly__select-margin {
    margin-left: 0 !important;
  }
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

.assembly__table-layout {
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

.assembly__table-layout:has(> .assembly__print-choose),
.assembly__table-layout:has(> .assembly__excel-column-selection) {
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
  min-height: 0 !important;
  --scroll-wrapper-min-height: 0px !important;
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

.assembly__excel-column-selection {
  position: absolute;
  inset: 0 0 0 auto;
  width: 312px;
  min-height: 0;
  overflow: hidden;
}

.assembly__excel-column-selection :deep(aside.export-table) {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  max-height: 100%;
  min-height: 0;
  overflow: hidden;
  align-content: stretch;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
}

.assembly__excel-column-selection :deep(.export-table__table-wrapper) {
  height: auto;
  max-height: none;
  min-height: 0;
  overflow: hidden;
}

.assembly__excel-column-selection :deep(.export-table__table) {
  height: 100%;
  max-height: 100%;
  /* YTable задаёт inline min-height по шапке: в ограниченной панели нужен свой скролл. */
  min-height: 0 !important;
  --scroll-wrapper-min-height: 0px !important;
  --scroll-wrapper-height: 100% !important;
  --scroll-wrapper-max-height: 100% !important;
}

.assembly__excel-column-selection :deep(.scroll-wrapper) {
  height: 100%;
  min-height: 0;
}

.assembly__excel-column-selection :deep(.scroll-wrapper__vertical-wrapper),
.assembly__excel-column-selection :deep(.scroll-wrapper__horizont-wrapper) {
  min-height: 0;
}

.assembly__excel-column-selection :deep(.scroll-wrapper__slot) {
  height: 100% !important;
  max-height: 100% !important;
  min-height: 0 !important;
  overflow-y: auto;
}

.assembly__select {
  --filter-padding: 11px 10px;
}

td.assembly__td-type {
  div.assembly__type {
    justify-content: center;
    display: grid;
  }
}

.order-filter-wrapper__filters {
  display: grid;
  grid-auto-flow: column dense;
  grid-area: filters;
  justify-content: start;
  gap: 10px;
}

.order-filter__section {
  grid-area: table;
  min-width: 0;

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

.order-filter__chips {
  display: flex;
  gap: 10px;
}

.assembly-table {
  height: calc(100vh - 403px);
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
  th.assembly__table-checked {
    background-color: var(--table-surface-accent);
  }
}

.assembly-table {
  font-size: 14px;
}
th.assemble__table-th__checkbox {
  width: 26px;
}

th.assemble__table-th__popover {
  width: 28px;
}

th.assembly__table-number {
  width: 45px;
}

th.assembly__table-image {
  width: 95px;
}

th.assembly__table-type {
  width: 50px;
}

th.assembly__table-designation {
  width: 140px;
}

th.assembly__table-name {
  width: 180px;
}

th.assembly__table-calculateNeedsTime {
  width: 100px;
}

th.assembly__table-startTime {
  width: 100px;
}

th.assembly__table-calculatedCreateTime {
  width: 110px;
}

th.assembly__table-startTimeDelay,
th.assembly__table-calculatedStartTimeDelay,
th.assembly__table-productionDelay {
  width: 100px;
}

th.assembly__table-ordered,
th.assembly__table-readinessToComplectation {
  width: 80px;
}

th.assembly__table-warehouseReadyDate {
  width: 100px;
}

th.assembly__table-completionToBuild {
  width: 100px;
}

th.assembly__table-timeComplete {
  width: 80px;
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

.filter-yui-kit.assembly__readines {
  & :deep(.filter-yui-kit__wrapper.active-yui-kit) {
    border-color: var(--border-table);
  }
}

.assembly-table .assemble__table-td-complete {
  display: grid;
  place-items: center;
  place-content: center;
  text-align: center;
  row-gap: 5px;
}

.assembly__table-image {
  --width: 85px;
  --height: 76px;
}

button.assembly__button {
  gap: 10px;
}

.assembly-template__td {
  position: relative;
}

.assembly-template__icon_not-exist {
  color: var(--text-primary);
  position: absolute;
  right: 8px;
  bottom: 8px;
}

.assembly__wrapper {
  display: flex;
  justify-content: center;
}

.assembly-template__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.assemble__skeleton {
  min-height: 1lh;
}

.assemble__td:nth-child(4) .assemble__skeleton {
  min-height: 76px;
  width: 85px;
  margin: 0 auto;
}

@media (width <=1646px) {
  .assembly-order {
    & :deep(.assembly__readines.filter-yui-kit) {
      grid-row: 1 / span 2;
    }

    & .assembly__filter-type {
      grid-row-start: 1;
    }

    & .assembly__select-margin {
      margin-left: calc(0px - var(--order-filter-size) - 10px);
    }
  }
}
</style>
