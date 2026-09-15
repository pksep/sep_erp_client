<template>
  <YTable
    ref="table"
    class="table-complect"
    :data-testid="`${props.dataTestid}`"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #colspan>
      <!-- Заказы, операции и др. -->
      <col style="width: 26px" />

      <!-- № -->
      <col style="width: 40px" />

      <!-- Номер ПЗ -->
      <col style="width: 65px" />

      <!-- Изображение -->
      <col style="width: 95px" />

      <!-- Обозначение -->
      <col style="width: 140px" />

      <!-- Наименование -->
      <col style="width: 180px" />

      <!-- Заказано на складе -->
      <col style="width: 80px" />

      <!-- Заказано по ПЗ -->
      <col style="width: 100px" />

      <!-- Начало работ -->
      <col style="width: 90px" />

      <!-- Готовность к комплектации -->
      <col style="width: 110px" />

      <!-- Требуемое время готовности -->
      <col style="width: 100px" />

      <!-- Расчётная дата изготовления -->
      <col style="width: 110px" />

      <!-- Дата плановой отгрузки -->
      <col style="width: 100px" />

      <!-- Готово к комплектации -->
      <col style="width: 80px" />

      <!-- Просрочка начала работ,ч -->
      <col style="width: 100px" />
      <!-- Просрочка расчётного начала работ, ч -->
      <col style="width: 100px" />

      <!-- Готово к комплектации -->
      <col style="width: 80px" />

      <!-- Статус -->
      <col style="width: 80px" />

      <!-- Дефициты -->
      <col v-if="props.type === IzdType.cbed" style="width: 80px" />

      <!-- Уровень готовности к комплектации -->
      <col style="width: 80px" />

      <!-- Сделано, шт -->
      <col style="width: 80px" />

      <!-- Осталось, шт -->
      <col style="width: 80px" />

      <!-- Осталось сделать по ПЗ -->
      <col style="width: 95px" />

      <!-- Комментарии -->
      <col style="width: 120px" />

      <!-- Примечание и др. -->
      <col style="width: 26px" />

      <!-- Дата исполнения -->
      <col style="width: 90px" />

      <!-- Кол-во, собрано -->
      <col style="width: 80px" />

      <!-- Исполнитель -->
      <col style="width: 140px" />
    </template>

    <template #head>
      <YHeadTableRow
        class="table-complect__head-row"
        :data-testid="`${props.dataTestid}-Thead-TableRow`"
      >
        <YTableTh
          class="table-complect__th table-complect__th_popover"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Popover`"
          data-tour-id="TableComplect-Column-Stolbec1-1"
        />

        <YTableTh
          class="table-complect__th table-complect__th_number"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Number`"
          data-tour-id="TableComplect-Column-Element-2"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_number-pt"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-NumberPT`"
          data-tour-id="TableComplect-Column-NomerPz-3"
        >
          Номер ПЗ
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_image"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Image`"
          data-tour-id="TableComplect-Column-Izobrazhenie-4"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_designation"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Designation`"
          data-tour-id="TableComplect-Column-Oboznachenie-5"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_name"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Name`"
          data-tour-id="TableComplect-Column-Naimenovanie-6"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_ordered"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Ordered`"
          data-tour-id="TableComplect-Column-ZakazanoNaSklade-7"
        >
          Заказано на складе
        </YTableTh>

        <TableThSort
          v-model="
            state.sortColumns[ProductionPlanSortField.orderedByProduction]
              .sortDesc
          "
          class="table-complect__th table-complect__th_ordered-pt"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-OrderedPT`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.orderedByProduction)
          "
        >
          Заказано по ПЗ
        </TableThSort>

        <YTableTh
          class="table-complect__th table-complect__th_date-urgency"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-StartTime`"
          data-tour-id="TableComplect-Column-NachaloRabot-8"
        >
          Начало работ
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_readiness-to-complectation"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-ReadinessToComplectation`"
          data-tour-id="TableComplect-Column-GotovnostKKomplektacii-9"
        >
          Готовность к комплектации
        </YTableTh>

        <TableThSort
          v-model="
            state.sortColumns[ProductionPlanSortField.calculatedCreateTime]
              .sortDesc
          "
          class="table-complect__th table-complect__th_required-time"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-EstimateDate`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.calculatedCreateTime)
          "
        >
          Требуемое время готовности
        </TableThSort>

        <TableThSort
          v-model="
            state.sortColumns[ProductionPlanSortField.calculateNeedsTime]
              .sortDesc
          "
          class="table-complect__th table-complect__th_estimate-date"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-EstimateDate`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.calculateNeedsTime)
          "
        >
          Расчётная дата изготовления
        </TableThSort>

        <YTableTh
          class="table-complect__th table-complect__th_date-shipment"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-DateShipment`"
          data-tour-id="TableComplect-Column-DataPlanovoiOtgruzki-10"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_readness"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Readness`"
          data-tour-id="TableComplect-Column-GotovoKKomplektacii-11"
        >
          Готово к комплектации
        </YTableTh>

        <TableThSort
          v-model="
            state.sortColumns[ProductionPlanSortField.startTimeDelay].sortDesc
          "
          class="table-complect__th table-complect__th_start-time-delay"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-StartTimeDelay`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.startTimeDelay)
          "
        >
          Просрочка начала работ,ч
        </TableThSort>

        <TableThSort
          v-model="
            state.sortColumns[ProductionPlanSortField.calculatedStartTimeDelay]
              .sortDesc
          "
          class="table-complect__th table-complect__th_start-time-delay"
          data-tour-id="TableComplect-CalculatedStartTimeDelay"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-CalculatedStartTimeDelay`"
          :disabled="isLoading || isPaginating"
          @unmount-change="
            handleChangeSort(ProductionPlanSortField.calculatedStartTimeDelay)
          "
        >
          Просрочка расчётного начала работ, ч
        </TableThSort>

        <YTableTh
          class="table-complect__th table-complect__th_readness"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Readness`"
          data-tour-id="TableComplect-Column-GotovoKKomplektacii-12"
        >
          Готово к комплектации
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_status"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Status`"
          data-tour-id="TableComplect-Column-Status-13"
        >
          Статус
        </YTableTh>

        <YTableTh
          v-if="props.type === IzdType.cbed"
          class="table-complect__th table-complect__th_deficit"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Deficit`"
          data-tour-id="TableComplect-Column-Deficity-14"
        >
          Дефициты
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_readness"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Readness`"
          data-tour-id="TableComplect-Column-UrovenGotovnostiKKomplektacii-15"
        >
          <YTooltip
            class="table-complect__tooltip"
            hint="Уровень готовности к комплектации"
            position="top-right"
            :data-testid="`${props.dataTestid}-Thead-ReadnessLevel-Tooltip`"
          >
            Уровень готовности к комплектации
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_complited"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Complited`"
          data-tour-id="TableComplect-Column-SdelanoSht-16"
        >
          Сделано, шт
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_remaining"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Remaining`"
          data-tour-id="TableComplect-Column-OstalosSht-17"
        >
          Осталось, шт
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_remaining-pt"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-RemainingPT`"
          data-tour-id="TableComplect-Column-OstalosSdelatPoPz-18"
        >
          Осталось сделать по ПЗ
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_comment"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Comment`"
          data-tour-id="TableComplect-Column-Kommentarii-19"
        >
          Комментарии
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_popover"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Popover`"
          data-tour-id="TableComplect-Column-Stolbec20-20"
        />

        <YTableTh
          class="table-complect__th table-complect__th_kits"
          colspan="3"
          :data-testid="`${props.dataTestid}-Thead-Kits`"
          data-tour-id="TableComplect-Column-Nabory-21"
        >
          Наборы
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="table-complect__head-row table-complect__head-row_kits"
        :data-testid="`${props.dataTestid}-Thead-TableRow`"
      >
        <YTableTh
          class="table-complect__th table-complect__th_date-complite"
          :data-testid="`${props.dataTestid}-Thead-DateComplite`"
          data-tour-id="TableComplect-Column-DataIspolneniya-22"
        >
          Дата исполнения
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_coun-complite"
          :data-testid="`${props.dataTestid}-Thead-CounComplite`"
          data-tour-id="TableComplect-Column-KolVoSobrano-23"
        >
          Кол-во, собрано
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_executor"
          :data-testid="`${props.dataTestid}-Thead-Executor`"
          data-tour-id="TableComplect-Column-Ispolnitel-24"
        >
          Исполнитель
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="table-complect__head-row"
        :data-testid="`${props.dataTestid}-Thead-TableRow`"
      >
        <YTableTh
          class="table-complect__th table-complect__th_search"
          :colspan="countCol"
          :data-testid="`${props.dataTestid}-Thead-Search`"
          data-tour-id="TableComplect-Column-Stolbec25-25"
        >
          <YSearch
            v-model="state.searchValue"
            class="table-complect__search"
            placeholder="Поиск по обозначению и наименованию"
            show-history
            :data-testid="`${props.dataTestid}-SearchInput`"
            @choosed="unmountSearch"
            @enter="unmountSearch"
            data-tour-id="TableComplect-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"
          />
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 10" :key="l" class="table-complect__row">
          <YTableTd v-for="i in countCol" :key="i" class="table-complect__td">
            <YSkeleton class="table-complect__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <template
          v-for="(item, idx) in state.items"
          :key="`${item.productionTaskNumber}-${item.entityId}`"
        >
          <YTableRow
            v-permission-disabled="completionViewPermission"
            class="table-complect__row table-complect__row_cbed"
            is-observed
            :colspan="mainCountCol"
            :data-testid="`${props.dataTestid}-TableRow${item.id}`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
            :scrolledElement="tableRef?.scrollWrapperRef?.slotRef"
            @dblclick="handleDoubleClick(item.id)"
          >
            <template #default>
              <!-- Заказы, операции и др. -->
              <YTableTd
                class="table-complect__td"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Popover`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
                @click.stop="toggleShipmentPopover(`${item.id}-${idx}`, $event)"
                @dblclick.stop
              >
                <div
                  class="table-complect__wrapper"
                  :data-testid="`${props.dataTestid}-TableRow${item.id}-Popover-wrapper`"
                >
                  <ActionPopover
                    class="table-complect__popover"
                    tooltip="Заказы и др."
                    :data-testid="`${props.dataTestid}-TableRow${item.id}-Popover-wrapper-Popover`"
                    :is-show="
                      stateShipmentPopover.popoverOpen[`${item.id}-${idx}`]
                    "
                    :options="item.shipmentPopover"
                    @click.stop="
                      toggleShipmentPopover(`${item.id}-${idx}`, $event)
                    "
                    @close="closeShipmentPopover(`${item.id}-${idx}`)"
                  />
                </div>
              </YTableTd>

              <!-- № -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Number`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ idx + 1 }}
              </YTableTd>

              <!-- Номер ПЗ -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-NumberPT`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                <ProductionTaskNumber
                  v-if="
                    Number.isInteger(Number(item.productionTaskNumber)) &&
                    Number(item.productionTaskNumber) !== 0
                  "
                  :production-task-id="Number(item.productionTaskNumber)"
                />
                <template v-else>-</template>
              </YTableTd>

              <!-- Изображение -->
              <YTableTd
                class="table-complect__td"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Image`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                <div
                  class="table-complect__wrapper"
                  :data-testid="`${props.dataTestid}-TableRow${item.id}-Image-wrapper`"
                >
                  <BaseImage
                    class="table-complect__image"
                    :alt="item.name"
                    :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
                    :src="item.image"
                  />
                </div>
              </YTableTd>

              <!-- Обозначение -->
              <YTableTd
                class="table-complect__td"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Designation`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ item.designation || '-' }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                v-permission-disabled="entityViewPermission"
                class="table-complect__td table-complect__td_name link"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Name`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
                @click.stop="handleClickName(item.entityId)"
                @dblclick.stop
              >
                <TableNameCell
                  :attention="item.attention"
                  :description="item?.description"
                  :discontinued="item.discontinued"
                  :footer-data-testid="`${props.dataTestid}-TableRow${item.id}-Name-Footer`"
                  :is-ordered-by-stock-order="item.isOrderedByStockOrder"
                  :is-show-readness="false"
                  :operations="item.operations"
                  :readness="0"
                  @unmount-click-operation="handleClickOperation(item.id)"
                >
                  {{ item.name }}
                </TableNameCell>
              </YTableTd>

              <!-- Заказано -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Ordred`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ item.ordred }}
              </YTableTd>

              <!-- Заказано по ПЗ -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-OrdredPT`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ item.orderedByProductionTask }}
              </YTableTd>

              <!-- Начало работ -->
              <YTableTd
                class="table-complect__td center"
                :class="[
                  getStartTimeClass(item.startTime, item.firstPlanReadyDate)
                ]"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-DateUrgency`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ getLocalDateAndTime(item.startTime, true) || '-' }}

                <TableTimeAttentionIcon
                  v-if="
                    getStartTimeClass(item.startTime, item.firstPlanReadyDate)
                  "
                  class="table-complect__icon_time"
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

              <!-- Готовность к комплектации -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-ReadinessToComplectation`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ getLocalDateAndTime(item.readinessToComplectDate, true) }}
              </YTableTd>

              <!-- Требуемое время готовности -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-EstimateDate`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{
                  item.totalTime
                    ? getLocalDateAndTime(item.totalTime, true)
                    : '-'
                }}
              </YTableTd>

              <!-- Расчётная дата изготовления -->
              <YTableTd
                class="table-complect__td center"
                :class="[
                  getAlertDateClass(item.requiredTime, item.totalTime),
                  {
                    color_red: getAlertIsNotExistMainTime(item?.operationsArr)
                  }
                ]"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-EstimateDate`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{
                  item.requiredTime
                    ? getLocalDateAndTime(item.requiredTime, true)
                    : '-'
                }}

                <TableTimeAttentionIcon
                  v-if="getAlertDateClass(item.requiredTime, item.totalTime)"
                  class="table-complect__icon_time"
                  :tooltip="
                    getDateTooltip([
                      [
                        getAlertDateClass(item.requiredTime, item.totalTime),
                        DateAlertMessage.latePlaned
                      ]
                    ])
                  "
                />

                <TableIsNotExistTimeIcon
                  v-if="getAlertIsNotExistMainTime(item?.operationsArr)"
                  class="table-complect__icon table-complect__icon_not-exist"
                />
              </YTableTd>

              <!-- Дата плановой отгрузки -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-DataShipment`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ item.dataShipment }}
              </YTableTd>

              <!-- Готово к комплектации -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-DateUrgency`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ item?.quantityToComplect }}
              </YTableTd>

              <!-- Просрочка начала работ,ч -->
              <YTableTd
                v-number-colored.isPositive
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-StartTimeDelay`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ getTimeHoursFromMinutes(item.startTimeDelay) }}
              </YTableTd>

              <YTableTd
                v-number-colored.isPositive
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-CalculatedStartTimeDelay`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{
                  typeof item.calculatedStartTimeDelay === 'number'
                    ? getTimeHoursFromMinutes(item.calculatedStartTimeDelay)
                    : '-'
                }}
              </YTableTd>

              <!-- Готово к комплектации -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-DateUrgency`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ item?.quantityToComplect }}
              </YTableTd>

              <!-- Статус -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Status`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                <div
                  class="table-complect__wrapper"
                  :data-testid="`${props.dataTestid}-TableRow${item.id}-Status-wrapper`"
                >
                  <div
                    class="table-complect__percent-wrapper"
                    :data-testid="`${props.dataTestid}-TableRow${item.id}-Status-wrapper-Percent`"
                  >
                    <YCircularProgress
                      class="table-complect__progress"
                      :data-testid="`${props.dataTestid}-TableRow${item.id}-Status-wrapper-Percent-Progress`"
                      :percent="item.status"
                    />

                    {{ item.status }}%
                  </div>
                </div>
              </YTableTd>

              <!-- Дефициты -->
              <YTableTd
                v-if="props.type === IzdType.cbed"
                v-number-colored
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Deficits`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ item.deficits }}
              </YTableTd>

              <!-- Уровень готовности к комплектации -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Readness`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                <div
                  class="table-complect__wrapper"
                  :data-testid="`${props.dataTestid}-TableRow${item.id}-Readness-wrapper`"
                >
                  <div
                    class="table-complect__percent-wrapper"
                    :data-testid="`${props.dataTestid}-TableRow${item.id}-Readness-wrapper-Percent`"
                  >
                    <YCircularProgress
                      class="table-complect__progress"
                      :data-testid="`${props.dataTestid}-TableRow${item.id}-Readness-wrapper-Percent-Progress`"
                      :percent="item.readness"
                    />

                    {{ item.readness }}%
                  </div>
                </div>
              </YTableTd>

              <!-- Сделано, шт -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Complited`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ item.complited }}
              </YTableTd>

              <!-- Осталось, шт -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Left`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ item.remaining }}
              </YTableTd>

              <!-- Осталось сделать по ПЗ -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-LeftPT`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                {{ item.remainingByProductionTask }}
              </YTableTd>

              <!-- Комментарии -->
              <YTableTd
                class="table-complect__td"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Comment`"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
                @click="state.selectedCommentEntity = item"
              >
                <div
                  v-html="
                    item.comment?.content ||
                    `<p>${item.comment?.documents?.length > 0 ? 'Вложение' : 'Оставьте комментарий'}</p>`
                  "
                  class="comment-content link"
                />
              </YTableTd>
            </template>

            <template #skeleton>
              <YTableTd
                v-for="i in mainCountCol"
                :key="i"
                class="table-complect__td"
                :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              >
                <YSkeleton class="table-complect__skeleton" />
              </YTableTd>
            </template>
          </YTableRow>

          <!-- Наборы -->
          <template v-if="item.kits.length">
            <YTableRow
              v-for="(kit, idy) in item.kits"
              :key="idy"
              class="table-complect__row table-complect__row_kit"
              :class="{
                'table-complect__row_danger': !kit.isActualSpecification
              }"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}`"
            >
              <!-- Примечание и др. -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-Kit`"
                @click.stop="
                  toggleKitPopover(`${item.id}-${kit.id}-${idx}`, $event)
                "
                @dblclick.stop
              >
                <div
                  class="table-complect__wrapper"
                  :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-Kit-wrapper`"
                >
                  <YPopover
                    class="table-complect__popover"
                    position="top-right"
                    tooltip="Примечание и др."
                    :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-Kit-wrapper-Popover`"
                    :is-show="
                      stateKitPopover.popoverOpen[`${item.id}-${kit.id}-${idx}`]
                    "
                    :options="kit.kitPopover"
                    @click.stop="
                      toggleKitPopover(`${item.id}-${kit.id}-${idx}`, $event)
                    "
                    @close="closeKitPopover(`${item.id}-${kit.id}-${idx}`)"
                  />
                </div>
              </YTableTd>

              <!-- Дата исполнения -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-DateExecute`"
              >
                {{ kit.dataExecute }}
              </YTableTd>

              <!-- Кол-во, собрано -->
              <YTableTd
                class="table-complect__td center"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-Count`"
              >
                {{ kit.count }}
              </YTableTd>

              <!-- Исполнитель -->
              <YTableTd
                class="table-complect__td"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-Executer`"
              >
                {{ kit.executer }}
              </YTableTd>
            </YTableRow>
          </template>

          <template v-else>
            <YTableRow
              class="table-complect__row table-complect__row_kit"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit`"
            >
              <YTableTd
                class="table-complect__td center"
                colspan="4"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit-empty`"
              >
                Нет собранных наборов
              </YTableTd>
            </YTableRow>
          </template>
        </template>
      </template>

      <YTableRow v-if="isPaginating" class="table-complect__row">
        <YTableTd v-for="i in countCol" :key="i" class="table-complect__td">
          <YSkeleton class="table-complect__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalAddWaybill
          :assemblyId="state.selectedId"
          :data-testid="`TableComplect-ModalAddWaybill`"
          :open="state.isShowAddWaybill"
          :type-open="waybillOpenMode"
          @close="unmountCloseModal"
          @unmount-update-comment="handleUpdateComment"
        />

        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalCbed${state.keyModal}`"
          :open="state.isShowCbed"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalProduct${state.keyModal}`"
          :open="state.isShowProduct"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          v-if="state.isShowOrders"
          :id="state.selectedId"
          :key="state.keyModal"
          :data-testid="`${props.dataTestid}-ModalShipmentsToIzed${state.keyModal}`"
          :type="IzdType[PositionItemType[props.type]]"
          @unmount-close="unmountCloseModal"
        />

        <ModalDescription
          :data-testid="`${props.dataTestid}-ModalDescription`"
          :open="state.isShowDescription"
          :parametrs="state.selectedDescription"
          @unmount-close="unmountCloseModal"
        />

        <ModalHistoryAction
          :data-testid="`${props.dataTestid}-ModalHistoryAction`"
          :entity-id="state.selectedId"
          :name="[]"
          :open="state.isShowHistory"
          :type="ActionEntityTypes.assembly_kit"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :assembleId="state?.selectedId"
          :data-testid="`${props.dataTestid}-ModalOperationPath`"
          :open="state.isShowOperation"
          @unmount-close="unmountCloseModal"
        />
        <ModalDeficitForObjectNew
          :assemble-id="state.selectedId"
          :entity-type="props.type"
          :open="state.isShowDeficit"
          @unmount-close="unmountCloseModal"
        />

        <ModalComments
          :entity-id="state.selectedCommentEntity?.id || 0"
          :entity-type="ActionEntityTypes.ass"
          :open="Boolean(state.selectedCommentEntity)"
          @unmount-change-first-comment="handleUpdateComment"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import {
  ITableComplectEmit,
  ITableComplectItem,
  ITableComplectItemWithAction,
  ITableComplectKitWithAction,
  ITableComplectNewProps
} from '@/components/Sclad/Complect/interfaces/interfaces';
import usePopover from '@/extensions/popover/use-popover';
import BaseImage from '@/UI/Files/BaseImage.vue';
import {
  ActionEntityTypes,
  IzdType,
  ModelComment,
  PositionItemType,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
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
import {
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import { Table } from '@pksep/yui';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import { usePermissionsStore } from '@/stores/permissions';
import {
  CBEDS_VIEW_PERMISSION,
  PRODUCTS_VIEW_PERMISSION,
  WAREHOUSE_COMPLETED_KITS_PERMISSIONS,
  WAREHOUSE_CBED_COMPLETION_VIEW_PERMISSION,
  WAREHOUSE_PRODUCT_COMPLETION_VIEW_PERMISSION,
  getDeficitViewPermission
} from '@/utils/permissions/permission-policies';

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);
const ModalDeficitForObjectNew = defineAsyncComponent(
  () =>
    import(
      '@/components/Sclad/Complect/ModalsDeficit/ModalDeficitForObject.vue'
    )
);
const ModalAddWaybill = defineAsyncComponent(
  () => import('@/components/Sclad/Complect/ModalAddWaybill.vue')
);
const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
const ModalComments = defineAsyncComponent(
  () => import('@/UI/ModalComments.vue')
);
const ModalHistoryAction = defineAsyncComponent(
  () => import('@/components/Editor/ModalHistoryAction.vue')
);

defineOptions({
  name: 'TableComplectNew'
});

const {
  closePopover: closeShipmentPopover,
  state: stateShipmentPopover,
  togglePopover: toggleShipmentPopover
} = usePopover();

const {
  closePopover: closeKitPopover,
  state: stateKitPopover,
  togglePopover: toggleKitPopover
} = usePopover();

const props = withDefaults(defineProps<ITableComplectNewProps>(), {
  isErrorFetch: false
});
const emit = defineEmits<ITableComplectEmit>();
const permissionsStore = usePermissionsStore();

/** Возвращает право просмотра комплектации для типа текущей таблицы. */
const completionViewPermission = computed(() =>
  props.type === IzdType.product
    ? WAREHOUSE_PRODUCT_COMPLETION_VIEW_PERMISSION
    : WAREHOUSE_CBED_COMPLETION_VIEW_PERMISSION
);

/** Возвращает разрешение на краткую информацию текущего типа сущности. */
const entityViewPermission = computed(() =>
  props.type === IzdType.product
    ? PRODUCTS_VIEW_PERMISSION
    : CBEDS_VIEW_PERMISSION
);

/** Разрешает изменять накладную через право управления собранными наборами. */
const waybillOpenMode = computed(() =>
  permissionsStore.canRequirement(WAREHOUSE_COMPLETED_KITS_PERMISSIONS.update)
    ? 'add'
    : 'see'
);

/**
 * Запрашивает повторную загрузку списка комплектации у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами и страницей.
  emit('unmount-refresh');
};

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelecte).map(item => item.id)
);

const countCol = computed(() => (props.type === IzdType.cbed ? 28 : 27));

const mainCountCol = computed(() => countCol.value - 4);

const state = reactive<{
  isShowCbed: boolean;
  isShowProduct: boolean;
  isShowOrders: boolean;
  isShowDescription: boolean;
  isShowHistory: boolean;
  isShowOperation: boolean;
  isShowDeficit: boolean;
  isShowAddWaybill: boolean;
  items: ITableComplectItemWithAction[];
  selectedId: number | null;
  selectedDescription: string;
  keyModal: number;
  selectedCommentEntity: any;
  searchValue: string;
  sortColumns: Record<
    Exclude<
      ProductionPlanSortField,
      | ProductionPlanSortField.warehouseReadinessDate
      | ProductionPlanSortField.productionDelay
    >,
    ITableSortThItemWithNumber<
      Exclude<
        ProductionPlanSortField,
        | ProductionPlanSortField.warehouseReadinessDate
        | ProductionPlanSortField.productionDelay
      >
    >
  >;
}>({
  isShowCbed: false,
  isShowProduct: false,
  isShowOrders: false,
  isShowDescription: false,
  isShowHistory: false,
  isShowOperation: false,
  isShowDeficit: false,
  isShowAddWaybill: false,
  selectedDescription: '',
  items: [],
  selectedId: null,
  keyModal: 0,
  selectedCommentEntity: null,
  searchValue: props.searchValue,
  sortColumns: {
    [ProductionPlanSortField.calculateNeedsTime]: {
      sortField: ProductionPlanSortField.calculateNeedsTime,
      sortDesc: false,
      number: 1
    },

    [ProductionPlanSortField.calculatedCreateTime]: {
      sortField: ProductionPlanSortField.calculatedCreateTime,
      sortDesc: false,
      number: 0
    },

    [ProductionPlanSortField.orderedByProduction]: {
      sortField: ProductionPlanSortField.orderedByProduction,
      sortDesc: undefined,
      number: 0
    },

    [ProductionPlanSortField.startTimeDelay]: {
      sortField: ProductionPlanSortField.startTimeDelay,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.calculatedStartTimeDelay]: {
      sortField: ProductionPlanSortField.calculatedStartTimeDelay,
      sortDesc: undefined,
      number: 0
    }
  }
});

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);
const unmountSearch = (value: string): void => emit('unmount-search', value);

const unmountCloseModal = (): void => {
  state.isShowOperation = false;
  state.isShowCbed = false;
  state.isShowProduct = false;
  state.isShowOrders = false;
  state.isShowDescription = false;
  state.isShowHistory = false;
  state.isShowDeficit = false;
  state.isShowAddWaybill = false;
  state.selectedId = null;
  state.selectedCommentEntity = null;
};

const handleUpdateComment = (comment: ModelComment): void => {
  const id = state.selectedCommentEntity?.id || state.selectedId;
  const index = state.items.findIndex(item => item.id === id);

  if (index > -1) state.items[index].comment = comment;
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

const handleClickName = (id: number): void => {
  state.selectedId = id;
  state.keyModal++;
  switch (props.type) {
    case IzdType.cbed:
      state.isShowCbed = true;
      break;

    case IzdType.product:
      state.isShowProduct = true;
      break;
  }
};

const handleDoubleClick = (id: number): void => {
  state.selectedId = id;
  state.isShowAddWaybill = true;
};

const handleClickOperation = (id: number) => {
  state.selectedId = id;
  state.isShowOperation = true;
};

const getItemsWithAction = (
  item: ITableComplectItem
): ITableComplectItemWithAction => {
  const kits = item.kits;
  let kitWithAction: ITableComplectKitWithAction[] = [];
  if (kits)
    kitWithAction = kits.map(kit => ({
      ...kit,
      kitPopover: [
        {
          value: 'Примечание',
          function: () => {
            state.selectedDescription = kit.description || '';
            state.isShowDescription = true;
          }
        },

        {
          value: 'История изменения',
          function: () => {
            state.selectedId = kit.id;
            state.isShowHistory = true;
          }
        }
      ]
    }));

  return {
    ...item,
    isSelecte: false,
    shipmentPopover: [
      {
        value: 'Заказы',
        permission: ORDERS_LIST_VIEW_POLICY,
        function: () => {
          state.keyModal++;
          state.isShowOrders = true;
          state.selectedId = item.entityId;
        }
      },

      {
        value: 'Дефициты',
        permission: getDeficitViewPermission(props.type),
        function: () => {
          if (
            !permissionsStore.canRequirement(
              getDeficitViewPermission(props.type)
            )
          )
            return;
          state.isShowDeficit = true;
          state.selectedId = item.id;
        }
      }
    ],
    kits: kitWithAction
  };
};

type TableComplectSortField = Exclude<
  ProductionPlanSortField,
  | ProductionPlanSortField.warehouseReadinessDate
  | ProductionPlanSortField.productionDelay
>;

/**
 * Возвращает активные колонки сортировки с внутренним приоритетом.
 * @returns Активные колонки сортировки.
 */
const getActiveSortColumns =
  (): ITableSortThItemWithNumber<TableComplectSortField>[] => {
    // Приоритет нужен только активным сортировкам.
    return Object.values(state.sortColumns).filter(item =>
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
const getSortItemsForEmit = (): ITableSortThItem<TableComplectSortField>[] => {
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
const handleChangeSort = (sortType: TableComplectSortField): void => {
  const sortColumn = state.sortColumns[sortType];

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

const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.items = props.items.map(item => getItemsWithAction(item));

  state.items.forEach(item => {
    item.isSelecte = oldSelectedIds.includes(item.id);
  });
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.table-complect {
  min-height: 210px;
}

.table-complect__head-row:nth-child(2) > *:first-child {
  border-left: 0.5px solid var(--border-table);
}

.table-complect__head-row:nth-child(2) > * {
  height: 50px;
}

th.table-complect__th {
  hyphens: auto;
  overflow-wrap: anywhere;
}
.table-complect__th_checkbox {
  width: 26px;
}

.table-complect__th_popover {
  width: 26px;
}
.table-complect__th_number-pt {
  width: 65px;
}

.table-complect__th_number {
  width: 40px;
}

.table-complect__th_image {
  width: 95px;
}

.table-complect__th_designation {
  width: 140px;
}

.table-complect__th_name {
  width: 180px;
}

.table-complect__th_ordered,
.table-complect__th_date-urgency,
.table-complect__th_ordered,
.table-complect__th_readness {
  width: 80px;
}

.table-complect__th_comment {
  width: 120px;
}

.table-complect__th_remaining-pt {
  width: 95px;
}

.table-complect__th_status,
.table-complect__th_deficit,
.table-complect__th_complited,
.table-complect__th_remaining {
  width: 80px;
}

.table-complect .table-complect__th_search {
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 5px;

  background-color: var(--surface-overlay);
}
.table-complect__th_required-time,
.table-complect__th_estimate-date,
.table-complect__th_date-shipment,
.table-complect__th_ordered-pt {
  width: 100px;
}

.table-complect__th_date-complite,
.table-complect__th_coun-complite {
  width: 80px;
}

.table-complect__th_executor {
  width: 140px;
}

.table-complect__th_kits {
  width: 300px;
}

.table-complect__th_readiness-to-complectation,
.table-complect__th_start-time-delay {
  width: 100px;
}

.table-complect__wrapper {
  display: flex;
  justify-content: center;
}

th.table-complect__th_date-shipment {
  hyphens: none;
}

.table-complect .table-complect__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.table-complect__search {
  max-width: 580px;
}

.table-complect__row_kit:nth-child(2) > * {
  border-top: none;
}

.table-complect__row_kit > *:first-child {
  border-left: 0.5px solid var(--border-table);
}

.table-complect__td {
  position: relative;
  hyphens: auto;
  overflow-wrap: anywhere;
}

td.table-complect__td_name {
  overflow: hidden;
  position: relative;
}

.table-complect__name-wrapper {
  display: flex;
  justify-content: space-between;
}

.table-complect__icons {
  display: flex;
}

.table-complect__percent-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 6.5ch;
  gap: 5px;
}

.table-complect__image {
  width: 85px;
  height: 76px;
  border-radius: 5px;
}

.table-complect__row_danger > td {
  background-color: var(--table-surface-ban);
  border-left: 0.5px solid var(--border-table);
  border-top: 0.5px solid var(--border-table);
  transition: all 0.2s ease;
}

.table-complect__row_danger:hover > td {
  background-color: var(--table-surface-banActive);
}

.table-complect__row.table-complect__row_danger:last-child > * {
  border-bottom: 0.5px solid transparent;
}

:is(.table-complect__row:last-child, .table-complect__row:nth-last-child(2))
  td {
  border-bottom: 0.5px solid var(--border-table);
}

.table-complect__head-row_kits {
  color: var(--text-brand);
}

.comment-content {
  max-height: 85px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.table-complect__icon_not-exist {
  position: absolute;
  bottom: 8px;
  right: 8px;
  color: var(--text-primary);
}

.table-complect__icon_time {
  position: absolute;
  bottom: 8px;
  left: 8px;
}

.table-complect__skeleton {
  min-height: 1lh;
}

.table-complect__td:nth-child(4) .table-complect__skeleton {
  min-height: 76px;
  width: 85px;
  margin: 0 auto;
}
</style>
