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
          :subtype-entity="[IzdType.cbed, IzdType.product]"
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
            @unmount-scroll="callPagination"
          >
            <template #head>
              <YHeadTableRow :data-testid="`Assembly-TableHead-TableRow`">
                <YTableTh
                  id="assembly-table-checkbox"
                  class="assembly__table-th assemble__table-th__checkbox no-print"
                  :data-testid="`Assembly-TableHead-Checkbox`"
                >
                  <YCheckbox
                    class="assembly-table__checkbox"
                    data-tour-id="AssemblyTable-HeadRow-TotalCheckbox"
                    size="small"
                    :data-testid="`Assembly-TableHeader-CheckboxSelectAll`"
                    :disabled="state.assemblyBodyItems.length === 0"
                    :model-value="
                      state.checkAss.size === state.assemblyBodyItems.length &&
                      state.assemblyBodyItems.length > 0
                    "
                    @change="checkAll"
                  />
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
                      'assembly__table-checked': state.checkColumns.has('type'),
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
                      'assembly__table-checked': state.checkColumns.has('name'),
                      'no-print': !state.checkColumns.has('name')
                    }
                  ]"
                  :data-testid="`Assembly-TableHead-Name`"
                >
                  {{ $tt(`assembleTable.name`) }}
                </YTableTh>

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
                  <YTooltip
                    class="assembly__table-tooltip"
                    position="top-right"
                    size="small"
                    type="black"
                    :hint="$tt(`assembleTable.ordered`)"
                  >
                    {{ $tt(`assembleTable.ordered`) }}
                  </YTooltip>
                </TableThSort>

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
                      'no-print': !state.checkColumns.has('calculateNeedsTime')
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
                  <YTooltip
                    class="assembly__table-tooltip"
                    position="top-right"
                    size="small"
                    type="black"
                    :hint="$tt(`assembleTable.calculateNeedsTime`)"
                  >
                    {{ $tt(`assembleTable.calculateNeedsTime`) }}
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
                  <YTooltip
                    class="assembly__table-tooltip"
                    position="top-right"
                    size="small"
                    type="black"
                    :hint="$tt(`assembleTable.calculatedCreateTime`)"
                  >
                    {{ $tt(`assembleTable.calculatedCreateTime`) }}
                  </YTooltip>
                </TableThSort>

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
                  <YTooltip
                    class="assembly__table-tooltip"
                    hint="Просрочка начала работ, ч"
                    position="top-right"
                    size="small"
                    type="black"
                  >
                    Просрочка начала работ, ч
                  </YTooltip>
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
                    handleChangeSortTh(ProductionPlanSortField.productionDelay)
                  "
                >
                  <YTooltip
                    class="assembly__table-tooltip"
                    hint="Просрочка изготовления, ч"
                    position="top-right"
                    size="small"
                    type="black"
                  >
                    Просрочка изготовления, ч
                  </YTooltip>
                </TableThSort>

                <YTableTh
                  id="assembly-table-operations"
                  class="assembly__table-th"
                  data-tour-id="AssemblyTable-HeadRow-operations"
                  :class="[
                    'assembly__table-operations',
                    {
                      'assembly__table-checked':
                        state.checkColumns.has('operations'),
                      'no-print': !state.checkColumns.has('operations')
                    }
                  ]"
                  :data-testid="`Assembly-TableHead-Operations`"
                >
                  {{ $tt(`assembleTable.operations`) }}
                </YTableTh>

                <YTableTh
                  id="assembly-table-completionPercent"
                  class="assembly__table-th"
                  data-tour-id="AssemblyTable-HeadRow-completionPercent"
                  :class="[
                    'assembly__table-completionPercent',
                    {
                      'assembly__table-checked':
                        state.checkColumns.has('completionPercent'),
                      'no-print': !state.checkColumns.has('completionPercent')
                    }
                  ]"
                  :data-testid="`Assembly-TableHead-Completionpercent`"
                >
                  {{ $tt(`assembleTable.completionPercent`) }}
                </YTableTh>

                <YTableTh
                  id="assembly-table-complectataionReadiness"
                  class="assembly__table-th"
                  data-tour-id="AssemblyTable-HeadRow-complectataionReadiness"
                  :class="[
                    'assembly__table-complectataionReadiness',
                    {
                      'assembly__table-checked': state.checkColumns.has(
                        'complectataionReadiness'
                      ),
                      'no-print': !state.checkColumns.has(
                        'complectataionReadiness'
                      )
                    }
                  ]"
                  :data-testid="`Assembly-TableHead-complectataionReadiness`"
                >
                  <YTooltip
                    class="assembly__table-tooltip"
                    hint="Готовность к комплектации"
                    position="top-right"
                    size="small"
                    type="black"
                  >
                    Готовность к комплектации
                  </YTooltip>
                </YTableTh>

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
                  <YTooltip
                    class="assembly__table-tooltip"
                    position="top-right"
                    size="small"
                    type="black"
                    :hint="$tt(`assembleTable.readinessToComplectation`)"
                  >
                    {{ $tt(`assembleTable.readinessToComplectation`) }}
                  </YTooltip>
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
                  <YTooltip
                    class="assembly__table-tooltip"
                    position="top-right"
                    size="small"
                    type="black"
                    :hint="$tt(`assembleTable.timeComplete`)"
                  >
                    {{ $tt(`assembleTable.timeComplete`) }}
                  </YTooltip>
                </YTableTh>
              </YHeadTableRow>
            </template>

            <template #search>
              <YSearch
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
                    <YCheckbox
                      class="assembly-table__checkbox"
                      data-testid="DeficitCbed-TableData-Checkbox"
                      size="small"
                      :model-value="state.checkAss.has(assemble.id)"
                      @mousedown.stop
                      @update:modelValue="() => getCheck(assemble)"
                    />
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
                      <YPopover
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
                        :text="assemble.type == IzdType.product ? 'ИЗД' : 'СБ'"
                      />
                    </div>
                  </YTableTd>

                  <!-- Обозначение -->
                  <YTableTd
                    id="th4"
                    class="assembly__td--long-names"
                    :class="{
                      'no-print': !state.checkColumns.has('designation')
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
                      :is-ordered-by-stock-order="
                        assemble.isOrderedByStockOrder
                      "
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

                  <!-- Заказано по ПЗ -->
                  <YTableTd
                    v-if="assemble.orderedByPz !== undefined"
                    id="th7"
                    class="center"
                    :class="{
                      'no-print': !state.checkColumns.has('orderByPz')
                    }"
                    :data-testid="`Assembly-TableBody-TdOrderedByPz`"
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
                    :data-testid="`Assembly-TableBody-TdKolvo`"
                  >
                    {{ assemble.ordered }}
                  </YTableTd>

                  <!-- Начало работ -->
                  <YTableTd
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

                  <!-- Требуемая дата изготовления -->
                  <YTableTd
                    class="center"
                    data-testid="OperationTable-tdStartTime"
                    :class="{
                      link: assemble.prevStartTime,
                      'no-print': !state.checkColumns.has('prevStartTime')
                    }"
                    @click.stop="handleClickOnRequiredTime(assemble)"
                    @mousedown.stop
                  >
                    {{
                      getLocalDateAndTime(assemble.prevStartTime, true) || '-'
                    }}
                  </YTableTd>

                  <!-- Расчётная дата изготовления -->
                  <YTableTd
                    class="center assembly-template__td"
                    data-testid="OperationTable-tdEstimateDate"
                    :class="[
                      {
                        'no-print': !state.checkColumns.has('estimateDate')
                      },
                      getAlertDateClass(
                        assemble.totalTime,
                        assemble.prevStartTime
                      ),
                      {
                        color_red: getAlertIsNotExistMainTime(
                          assemble?.operationsArr
                        )
                      }
                    ]"
                  >
                    {{
                      assemble.totalTime
                        ? getLocalDateAndTime(assemble.totalTime, true)
                        : '-'
                    }}

                    <TableTimeAttentionIcon
                      v-if="
                        getAlertDateClass(
                          assemble.totalTime,
                          assemble.prevStartTime
                        )
                      "
                      class="assembly-template__icon_time"
                      :tooltip="
                        getDateTooltip([
                          [
                            getAlertDateClass(
                              assemble.totalTime,
                              assemble.prevStartTime
                            ),
                            DateAlertMessage.latePrepare
                          ]
                        ])
                      "
                    />

                    <TableIsNotExistTimeIcon
                      v-if="getAlertIsNotExistMainTime(assemble?.operationsArr)"
                      class="assembly-template__icon assembly-template__icon_not-exist"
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

                  <YTableTd
                    v-if="assemble.orderDemand !== undefined"
                    id="th8"
                    class="center"
                    :class="{
                      'no-print': !state.checkColumns.has('orderedDemand')
                    }"
                    :data-testid="`Assembly-TableBody-TdOrderDemand`"
                    @click.stop="
                      assemble.type === ActionEntityTypes.cbed &&
                        openNeedShipmentsToSclad(assemble)
                    "
                    @mousedown.stop
                  >
                    <button
                      v-if="assemble.type === ActionEntityTypes.cbed"
                      class="none link"
                      :data-testid="`Assembly-TableBody-OrderDemand`"
                      @click="openNeedShipmentsToSclad(assemble)"
                      @keyup.enter="openNeedShipmentsToSclad(assemble)"
                    >
                      {{ assemble.orderDemand }}
                    </button>
                    <template v-else>
                      {{ assemble.orderDemand }}
                    </template>
                  </YTableTd>

                  <YTableTd
                    v-if="assemble.deficit !== undefined"
                    id="th9"
                    class="center"
                    :class="{
                      'no-print': !state.checkColumns.has('deficit'),
                      color_red: assemble.deficit < 0
                    }"
                    :data-testid="`Assembly-TableBody-TdDeficit`"
                  >
                    {{ assemble.deficit }}
                  </YTableTd>

                  <YTableTd
                    v-if="assemble.countOfSclad !== undefined"
                    id="th9"
                    class="center"
                    :class="{
                      'no-print': !state.checkColumns.has('countOfSclad')
                    }"
                    :data-testid="`Assembly-TableBody-TdCountOfSclad`"
                  >
                    {{ assemble.countOfSclad }}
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

                  <YTableTd
                    id="th9"
                    class="center"
                    :class="{
                      'no-print': !state.checkColumns.has('operations')
                    }"
                    :data-testid="`Assembly-TableBody-TdOperation`"
                    @click.stop="openOperationPath(assemble)"
                    @mousedown.stop
                  >
                    <button
                      class="none link"
                      :data-testid="`Assembly-TableBodyTrTd9Paragraph`"
                      @click="openOperationPath(assemble)"
                      @keyup.enter="openOperationPath(assemble)"
                    >
                      {{ assemble.operations }}
                    </button>
                  </YTableTd>

                  <!-- Готовность -->
                  <YTableTd
                    id="th10"
                    class="center"
                    :class="{
                      'no-print': !state.checkColumns.has('completionPercent')
                    }"
                    :data-testid="`Assembly-TableBody-PrecentCreatedTd`"
                  >
                    <span
                      class="assembly__circular-progress"
                      :data-testid="`Assembly-TableBody-PrecentCreated`"
                    >
                      <YCircularProgress
                        :data-testid="`Assembly-CircleProgress`"
                        :percent="assemble.completionPercent"
                      />
                      {{ assemble.completionPercent }}%
                    </span>
                  </YTableTd>

                  <!-- Готовность к комплектации -->
                  <YTableTd
                    class="center"
                    :class="{
                      'no-print': !state.checkColumns.has(
                        'complectataionReadiness'
                      )
                    }"
                    :data-testid="`Assembly-TableBody-TdComplectataionReadiness`"
                  >
                    {{
                      getLocalDateAndTime(
                        assemble.complectataionReadiness,
                        true
                      )
                    }}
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
          v-if="state.hasAcess"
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
              :disabled="state.choosePrint"
              @click="openChoosePrint"
            >
              <YIcon height="16" name="printer" width="16" />
              Столбцы для печати
            </YButton>
          </YTooltip>

          <YButton
            data-tour-id="Assembly-PrintButton"
            size="small"
            disabled
            :data-testid="`Assembly-Button-ExportToExcel`"
            @click="exportToExcel"
          >
            Экспорт в EXCEL
          </YButton>

          <YButton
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
      </div>

      <ShiftTransition>
        <ExportTable
          v-if="state.choosePrint"
          class="assembly__print-choose no-print"
          translation-prefix="assembleTable"
          :columns="tableHeadersFiled"
          :data-testid="`Assembly`"
          :elements="state.assemblyBodyItems"
          :type="ExportTypesEnum.pdf"
          @unmount-cancel="state.choosePrint = false"
          @unmount-print="unmountPrint"
          @unmount-select="unmountChooseColumns"
        />
      </ShiftTransition>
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

    <ModalProductionTaskByParents
      :id="state.selectedId"
      :open="state.isShowProductionTaskByParentsModal"
      :type="state.selecteEntityType"
      @unmount-close="unmountCloseModal"
    />

    <ModalShipments
      :id-shipments="state.selectedId"
      :open="state.isShowShipmentsModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalWorkersForIzd
      :izd="state.workersForIzd"
      :open="state.isShowWorkersForIzd"
      :type="state.workersForIzd?.type"
      @unmount-close="unmountCloseModal"
    />

    <ModalOneProductionTaskNew
      :id="state.selectedId"
      :open="state.isShowProductionTaskModal"
      @unmount-close="unmountCloseModal"
    />
  </BasePage>
</template>

<script setup lang="ts">
import * as XLSX from 'xlsx';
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
import { useAssembleTable } from './extenstions/use-assembly-table';
import { useTour } from '@/extensions/use-tour';
import { assemblyTour } from './assembly.tour';

import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useStockOrderStore } from '@/stores/stock-order';

import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import TableImage from '@/UI/TableImage.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

import {
  ActionEntityTypes,
  AssembleIzdEnum,
  OrderTypeEnum,
  SortReadinesEnum,
  EntityTypes,
  IzdType,
  ProductionOperationType,
  IFiltersByByOrder,
  ProductionPlanSortField,
  ModelAssemble,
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
import printJS from 'print-js';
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
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';
import { Table } from '@pksep/yui';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { TOrderedCalculatedCreatedAndNeedTimeSortField } from '@/utils/interface/sorting';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import useAssemble from '@/api/assemble';
import useSignal from '@/extensions/use-signal';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';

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

const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue')
);

const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNeedShipmentsToSclad.vue')
);

const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);

const ModalProductionTaskByParents = defineAsyncComponent(
  () =>
    import(
      '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue'
    )
);

const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);

const ModalAttachFileComponent = defineAsyncComponent(
  () => import('@/components/FileBase/ModalAttachFileComponent.vue')
);

const productStore = useProductStore();
const cbedStore = useCbedStore();

const authStore = useAuthStore();
const { fetchAssemblePagination, deleteAssemble } = useAssemble();
const shipmentStore = useShipmentStore();
const stockStore = useStockOrderStore();
const { fetchGetRelativeDateForEntity } = useProductionTask();
const { signal, createUpdateDataSignal } = useSignal();

const { assemblyTableBodyItem, assemblyTableHeaderItems } = useAssembleTable();

const { startThisTour } = useTour('Assembly-Tour', assemblyTour);

const state = reactive({
  description: '',
  itemFiles: [],
  showModalFiles: false,
  showDescriptionModal: false,

  isShowAsembleOperationModal: false,
  isShowProductionTaskModal: false,
  isShowWorkersForIzd: false,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,

  showModalUserList: false,
  openBuildOperation: false,
  buildOperationKey: random(1, 999),

  loader: false,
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
  sortTypeValue: AssembleIzdEnum.all,

  filteringType: OrderTypeEnum.buyer,
  shipmentIds: null,
  stockIds: null,
  cbedIds: [],
  productIds: [],

  sortReadiness: SortReadinesEnum.any,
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

  selectedId: null,
  selecteEntityType: null,
  isShowProductionTaskByParentsModal: false,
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
  searchString: '',
  checkColumns: new Set(),

  showShipments: false,
  banDialog: false,
  choosePrint: false,
  chooseExcel: false,
  openPopover: {},
  checkAss: new Set<number>(),
  byParents: {
    productIds: [],
    cbedIds: [],
    detalIds: []
  },
  notOrderedAssembleCount: 0,

  getAssembles: [],
  getAssemblesCount: 0,
  getComplectIds: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('assembly', 'changeEverything')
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
    }
  } as Record<
    TOrderedCalculatedCreatedAndNeedTimeSortField,
    ITableSortThItemWithNumber<TOrderedCalculatedCreatedAndNeedTimeSortField>
  >
});

const tableHeadersFiled = computed(() => {
  return state.assemblyTableHeaderItems.map(item => ({
    field: item.label,
    label: item.label
  }));
});

const countColumn = computed(() => 19);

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
  state.isShowProductionTaskByParentsModal = false;
  state.isShowShipmentsModal = false;
  state.isShowProductionTaskModal = false;
  state.isShowWorkersForIzd = false;
  state.selectedId = null;
  state.selecteEntityType = null;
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
  state.buildOperationKey = random(1, 999);
};

const handleSearch = async (str: string): Promise<void> => {
  state.loader = true;
  clearPaginationData();
  state.searchString = str;
  await updateData();
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filteringType = filter;
};

const openBanDialog = (): void => {
  state.banDialog = true;
};

const openChoosePrint = (): void => {
  state.choosePrint = true;
};

const closePopover = (id: number): void => {
  state.openPopover[id] = false;
};

const handleClickOnRequiredTime = async (
  ass: AssembleTableBodyItem
): Promise<void> => {
  // Блокирует переход, если требуемая дата изготовления отсутствует.
  if (!ass.prevStartTime) return;

  try {
    const response = await fetchGetRelativeDateForEntity(
      ass.cbedId,
      IzdType[ass.type]
    );

    switch (response.relativeType) {
      case ActionEntityTypes.production_task:
        state.selectedId = response.relativeId;
        state.isShowProductionTaskModal = true;
        break;

      case ActionEntityTypes.cbed:
      case ActionEntityTypes.product:
        state.selectedId = ass.cbedId;
        state.isShowProductionTaskByParentsModal = true;
        state.selecteEntityType = ass.type;
        break;

      case ActionEntityTypes.shipment:
        state.selectedId = response.relativeId;
        state.isShowShipmentsModal = true;
        break;

      case ActionEntityTypes.stock_order:
        state.workersForIzd = {
          id: ass.cbedId,
          type: ass.type,
          designation: ass.designation,
          name: ass.name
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
  }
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
  for (const id of ids) {
    const entity = await getShipments(id);
    state.cbedIds = [...state.cbedIds, ...entity.cbed];
    state.productIds = [...state.productIds, ...entity.product];
  }
  clearPaginationData();
  await updateData();
};

const getOptionsPopover = computed(() => {
  const orders = (assembly: AssembleTableBodyItem) => ({
    value: 'Заказы',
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

const exportToExcel = (): void => {
  state.chooseExcel = true;
  let dt: any = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  const tablebody = document.getElementById('assembly-body');
  const formatName = `Сборка от ${dt}`;

  const workbook = XLSX.utils.table_to_book(tablebody, {
    sheet: 'sheet'
  });

  const wscols = Array.from({ length: 16 }, (_, inx) => {
    if (inx === 0) return { wch: 5 };
    return { wch: 20 };
  });

  const sheet = workbook.Sheets['sheet'];

  sheet['!rows'][0] = { hpt: 25, hpx: 25, level: 2 };
  sheet['!rows'][1] = { hpt: 30, hpx: 30, level: 2 };

  sheet['!cols'] = wscols;
  sheet['!cols'][7] = { hidden: true };
  sheet['!cols'][8] = { hidden: true };
  sheet['!cols'][10] = { hidden: true };
  sheet['!cols'][12] = { hidden: true };
  sheet['!cols'][15] = { hidden: true };

  sheet['A2'] = { t: 's', v: formatName };

  const wopts = {
    bookType: 'xlsx',
    bookSST: false,
    type: 'base64'
  };
  const wbout = XLSX.write(workbook, wopts as any);
  const mediaType =
    'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
    wbout;
  window.location.href = mediaType;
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
    await updateData();
  },
  {
    deep: true
  }
);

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

const updateData = async () => {
  signal.value = createUpdateDataSignal();
  try {
    let orderIds = [];

    if (state.filteringType === OrderTypeEnum.buyer) {
      orderIds = state.shipmentIds;
    } else if (state.filteringType === OrderTypeEnum.sclad) {
      orderIds = state.stockIds;
    }

    let byOrder: IFiltersByByOrder | undefined = undefined;

    if (orderIds && orderIds.length) {
      byOrder = {
        orderId: orderIds,
        customer: state.filteringType
      };
    }

    const res = await fetchAssemblePagination(
      {
        page: state.currentPage,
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
      },
      signal.value
    );

    if (signal.value?.aborted) return;

    state.getAssembles = state.getAssembles.concat(res.rows);
    state.getAssemblesCount = res.count;
    state.getComplectIds = res.complect;

    state.notOrderedAssembleCount = res.notOrderedAssembleCount;

    state.assemblyBodyItems = updateAssemblyItems();
    state.loader = false;
  } catch (error) {
    if (signal.value?.aborted) return;
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      state.loader = false;
      return;
    }

    throw error;
  }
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

const unmountPrint = (): void => {
  // Получаем все исппользуемые стили
  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map(node => node.outerHTML)
    .join('\n');

  printJS({
    printable: 'assembly-template',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Сборка',

    style: `
      ${styles}

      @page {
          size: A4 landscape !important;
          margin: 10mm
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
          color: black !important;
          text-decoration:none !important;
        }

        .no-print{
          display: none !important;
        }



      }
    `
  });
};

onMounted(async () => {
  state.loader = true;
  state.searchString = '';
  clearPaginationData();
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
  grid-template-columns: var(--order-filter-size) auto;
  row-gap: 15px;
  column-gap: 10px;
  grid-template-areas:
    'build  build'
    'filter filters'
    'table table'
    'footer footer';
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
    'filter table'
    'filter footer';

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

.assembly-order:has(aside.export-table.assembly__print-choose) {
  grid-template-columns: auto 312px;
  overflow-x: hidden;

  .order-filter__section {
    --offset: 312px;
  }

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
  grid-column: filters;
  justify-content: start;
  gap: 10px;
}

.order-filter__section {
  grid-column: table;

  display: flex;
  flex-direction: column;
  gap: 10px;

  padding: 10px;
  background: var(--white);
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
  grid-column: build;
  margin-bottom: -5px;
}

.assembly__buttons {
  grid-column: footer;
  display: grid;
  grid-auto-flow: column;
  gap: 10px;
  justify-self: end;
}

.assembly-table {
  th.assembly__table-checked {
    background-color: var(--primary-hover-light-color);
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

th.assembly__table-prevStartTime,
th.assembly__table-calculateNeedsTime {
  width: 100px;
}

th.assembly__table-startTime {
  width: 100px;
}

th.assembly__table-estimateDate,
th.assembly__table-calculatedCreateTime,
th.assembly__table-complectataionReadiness,
th.assembly__table-startTimeDelay,
th.assembly__table-productionDelay {
  width: 100px;
}

th.assembly__table-operations {
  width: 65px;
}

th.assembly__table-completionPercent {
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
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 7px;
  line-height: 17px;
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
    border-color: var(--border-color);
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
  color: var(--text-color);
  position: absolute;
  right: 8px;
  bottom: 8px;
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
