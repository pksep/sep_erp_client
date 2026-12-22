<template>
  <div class="shipments-content" :data-testid="props.dataTestid">
    <div :data-testid="`${props.dataTestid}-Table-Wrapper`">
      <div class="table-section">
        <YTable
          id="tableshipments"
          class="shipments-table"
          :data-testid="`${props.dataTestid}-Table`"
          :is-error="hasFetchError"
          @error-handler="unmountRefresh"
          @unmount-scroll="callPagination"
        >
          <template #head>
            <YHeadTableRow
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <YTableTh
                id="check"
                class="table-yui-kit__th colored"
                data-tour-id="IssueShipment-Table-Check"
                width="26"
                :data-testid="`${props.dataTestid}-Thead-CheckNoSetting`"
              >
                {{ ' ' }}
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="number"
                data-tour-id="IssueShipment-Table-Number"
                width="40"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('number')
                }"
                :data-testid="`${props.dataTestid}-Thead-Number`"
              >
                №
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="order"
                data-tour-id="IssueShipment-Table-Order"
                width="100"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('order')
                }"
                :data-testid="`${props.dataTestid}-Thead-Order`"
              >
                Заказ
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="article"
                data-tour-id="IssueShipment-Table-Article"
                width="100"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('article')
                }"
                :data-testid="`${props.dataTestid}-Thead-Article`"
              >
                Артикул изделия
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="name"
                data-tour-id="IssueShipment-Table-Name"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('name')
                }"
                :data-testid="`${props.dataTestid}-Thead-Name`"
                :width="180"
              >
                Наименование изделия
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="quantity"
                data-tour-id="IssueShipment-Table-QuanityPies"
                width="80"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('quantity')
                }"
                :data-testid="`${props.dataTestid}-Thead-QuanityPies`"
              >
                <YTooltip
                  class="shipments-table__tooltip"
                  hint="Потребность по заказам покупателя"
                  position="top-right"
                  :data-testid="`${props.dataTestid}-Thead-QuanityPies-Tooltip`"
                >
                  Потребность по заказам покупателя
                </YTooltip>
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="days"
                data-tour-id="IssueShipment-Table-QuanityDays"
                width="70"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('days')
                }"
                :data-testid="`${props.dataTestid}-Thead-QuanityDays`"
              >
                Кол-во дней
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="remainingDays"
                data-tour-id="IssueShipment-Table-RemainDays"
                width="70"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('remainingDays')
                }"
                :data-testid="`${props.dataTestid}-Thead-RemainDays`"
              >
                Осталось дней
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="base"
                data-tour-id="IssueShipment-Table-Main"
                width="120"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('base')
                }"
                :data-testid="`${props.dataTestid}-Thead-Main`"
              >
                Основание
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="buyer"
                data-tour-id="IssueShipment-Table-Buyer"
                width="140"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('buyer')
                }"
                :data-testid="`${props.dataTestid}-Thead-Buyer`"
              >
                Покупатель
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="completion"
                data-tour-id="IssueShipment-Table-LevelComplectation"
                width="80"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('completion')
                }"
                :data-testid="`${props.dataTestid}-Thead-LevelComplectation`"
              >
                Уровень комплектации
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="status"
                data-tour-id="IssueShipment-Table-Status"
                width="163"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('status')
                }"
                :data-testid="`${props.dataTestid}-Thead-Status`"
              >
                Статус
              </YTableTh>

              <YTableTh
                v-if="props.isSclad"
                class="table-yui-kit__th colored"
                data-tour-id="IssueShipment-Table-ReadyToShipQuantity"
                width="105"
                :data-testid="`${props.dataTestid}-Thead-ReadyToShipQuantity`"
              >
                Кол-во готовое к отгрузке
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="startTime"
                data-tour-id="IssueShipment-Table-StartTime"
                width="90"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('startTime')
                }"
                :data-testid="`${props.dataTestid}-Thead-StartTime`"
              >
                Начало работ
              </YTableTh>

              <TableThSort
                v-model="
                  state.sortedThColumns[
                    ProductionPlanSortField.calculatedStartTimeDelay
                  ].sortDesc
                "
                class="table-yui-kit__th colored"
                data-excel-column="calculatedStartTimeDelay"
                data-tour-id="IssueShipment-Table-CalculatedStartTimeDelay"
                width="100"
                :class="{
                  'excel-export-column-selected': props.selectedColumns?.has(
                    'calculatedStartTimeDelay'
                  )
                }"
                :data-testid="`${props.dataTestid}-Thead-CalculatedStartTimeDelay`"
                :disabled="isLoading"
                @unmount-change="handleChangeSortTh"
              >
                Просрочка расчётного начала работ, чч:мм
              </TableThSort>

              <TableThSort
                v-model="
                  state.sortedThColumns[
                    ProductionPlanSortField.warehouseReadinessDate
                  ].sortDesc
                "
                class="table-yui-kit__th colored shipments-content__th_warehouse-readiness-date shipments-content__th_warehouse-readiness-date-storage"
                data-excel-column="warehouseDate"
                data-tour-id="IssueShipment-Table-DatePlannedStorageReady"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('warehouseDate')
                }"
                :data-testid="`${props.dataTestid}-Thead-DatePlannedStorageReady`"
                :disabled="isLoading"
                @unmount-change="handleChangeSortTh"
              >
                Дата планируемой фактической отгрузки
              </TableThSort>

              <TableThSort
                v-model="
                  state.sortedThColumns[
                    ProductionPlanSortField.calculateNeedsTime
                  ].sortDesc
                "
                class="table-yui-kit__th colored"
                data-excel-column="calculatedTime"
                data-tour-id="IssueShipment-Table-PlanReadiness"
                width="110"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('calculatedTime')
                }"
                :data-testid="`${props.dataTestid}-Thead-PlanReadiness`"
                :disabled="isLoading"
                @unmount-change="handleChangeSortTh"
              >
                Расчётная дата изготовления
              </TableThSort>

              <TableThSort
                v-model="
                  state.sortedThColumns[ProductionPlanSortField.productionDelay]
                    .sortDesc
                "
                class="table-yui-kit__th colored"
                data-excel-column="productionDelay"
                data-tour-id="IssueShipment-Table-ExpirationMake"
                width="100"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('productionDelay')
                }"
                :data-testid="`${props.dataTestid}-Thead-ExpirationMake`"
                @unmount-change="handleChangeSortTh"
              >
                Просрочка изготовления, чч:мм
              </TableThSort>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="shipmentDate"
                data-tour-id="IssueShipment-Table-DatePlannedLoad"
                width="100"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('shipmentDate')
                }"
                :data-testid="`${props.dataTestid}-Thead-DatePlannedLoad`"
              >
                Дата плановой отгрузки
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="actualDate"
                data-tour-id="IssueShipment-Table-DateFactShipments"
                width="90"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('actualDate')
                }"
                :data-testid="`${props.dataTestid}-Thead-DateFactShipments`"
              >
                Дата фактической отгрузки
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="comment"
                data-tour-id="IssueShipment-Table-Comment"
                width="120"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('comment')
                }"
                :data-testid="`${props.dataTestid}-Thead-Comment`"
              >
                Комментарии
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th table-yui-kit__cell_time-on-mo colored"
                data-excel-column="metalTime"
                data-tour-id="IssueShipment-Table-TimeMetalloworking"
                width="80"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('metalTime')
                }"
                :data-testid="`${props.dataTestid}-Thead-TimeMetalloworking`"
              >
                Время на МО чч:мм
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th table-yui-kit__cell_time-on-assembly colored"
                data-excel-column="assemblyTime"
                data-tour-id="IssueShipment-Table-TimeAssemble"
                width="80"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('assemblyTime')
                }"
                :data-testid="`${props.dataTestid}-Thead-TimeAssemble`"
              >
                Время на сборку чч:мм
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th table-yui-kit__cell_total-time colored"
                data-excel-column="totalTime"
                data-tour-id="IssueShipment-Table-TimeAtAll"
                width="80"
                :class="{
                  'excel-export-column-selected':
                    props.selectedColumns?.has('totalTime')
                }"
                :data-testid="`${props.dataTestid}-Thead-TimeAtAll`"
              >
                <YTooltip
                  class="shipments-table__tooltip"
                  hint="Общая трудоемкость чч:мм"
                  position="top-right"
                  :data-testid="`${props.dataTestid}-Thead-TimeAtAll-Tooltip`"
                >
                  Общая трудоемкость чч:мм
                </YTooltip>
              </YTableTh>
            </YHeadTableRow>
          </template>

          <template #search>
            <YSearch
              v-model="state.searchString"
              class="shipments-table__search"
              data-tour-id="IssueShipment-Table-Search"
              show-history
              :data-testid="`${props.dataTestid}-Thead-SearchInput`"
              :placeholder="'Поиск по номеру заказа, артиклу или наименованию'"
              @enter="keySearch"
            />
          </template>

          <template #body>
            <template v-if="isLoading">
              <YTableRow v-for="l in 25" :key="l" class="shipments-table__row">
                <YTableTd
                  v-for="i in props.isSclad ? 24 : 23"
                  :key="i"
                  class="shipments-table__td"
                >
                  <YSkeleton class="shipments-table__skeleton" />
                </YTableTd>
              </YTableRow>
            </template>

            <template v-else>
              <YTableRow
                v-for="(shipments, index) of state.getShipments"
                :key="shipments.id"
                :class="[
                  'table-yui-kit__tr',
                  {
                    'table-row_active':
                      state.activedShipment?.id === shipments.id
                  }
                ]"
                :data-table-page-row="shipments.id"
                :data-testid="`${props.dataTestid}-Tbody-TableRow${shipments.id}`"
                @click="() => handleActiveShipment(shipments)"
                @dblclick="() => openShipmentModal(shipments)"
              >
                <!-- Действия -->
                <YTableTd
                  class="p-5"
                  width="26"
                  :data-testid="`${props.dataTestid}-Tbody-Popover${shipments.id}`"
                  @click="openPopover(shipments.id)"
                  @click.stop
                >
                  <div class="shipments-table__wrapper">
                    <ActionPopover
                      tooltip="Комплектация, примечание и др."
                      :data-testid="`${props.dataTestid}-Popover${shipments.id}`"
                      :is-show="state.openPopover[shipments.id]"
                      :options="[
                        {
                          value: 'Комплектация',
                          permission: SHIPMENT_COMPLECTATION_VIEW_POLICY,
                          function: () => {
                            state.selectedShipment = shipments;
                            if (shipments.productId) {
                              state.showShipmentComplectModal = true;
                            } else {
                              showMessage(
                                '',
                                'Невозможно открыть продукт',
                                'w'
                              );
                            }
                          }
                        },
                        {
                          value: 'Примечание',
                          function: () => openDescription(shipments.description)
                        },
                        {
                          value: 'Накладная на комплектацию',
                          function: () => openWaybillModal(shipments)
                        },
                        {
                          value: 'Производственный путь',
                          function: () => {
                            handleClickOpenOperationPath(shipments);
                          }
                        }
                      ]"
                      @close="() => (state.openPopover[shipments.id] = false)"
                    />
                  </div>
                </YTableTd>

                <!-- Номер -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="64"
                  :data-testid="`${props.dataTestid}-Tbody-Number${shipments.id}`"
                >
                  {{ rowOffset + index + 1 }}
                </YTableTd>

                <!-- Номер заказа -->
                <YTableTd
                  class="table-yui-kit__td left"
                  width="100"
                  :data-testid="`${props.dataTestid}-Tbody-NumberOrder${shipments.id}`"
                >
                  {{ shipments.number_order }}
                </YTableTd>

                <!-- Артикл -->
                <YTableTd
                  class="table-yui-kit__td left"
                  width="100"
                  :data-testid="`${props.dataTestid}-Tbody-Article${shipments.id}`"
                >
                  {{
                    shipments.product ? shipments.product.articl : 'Нет Изделия'
                  }}
                </YTableTd>

                <!-- Наименование -->
                <YTableTd
                  v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
                  class="table-yui-kit__td left link"
                  :data-testid="`${props.dataTestid}-Tbody-Name${shipments.id}`"
                  :width="'251'"
                  @click.stop="handleClickName(shipments.product?.id)"
                  @dblclick.stop="handleClickName(shipments.product?.id)"
                >
                  <TableNameCell
                    :attention="shipments.product?.attention"
                    :data-testid="`${props.dataTestid}-TableNameCell`"
                    :description="shipments.product?.description"
                    :discontinued="shipments.product?.discontinued"
                    :is-ordered-by-stock-order="
                      shipments.product?.isOrderedByStockOrder
                    "
                  >
                    {{
                      shipments.product ? shipments.product.name : 'Нет Изделия'
                    }}
                  </TableNameCell>
                </YTableTd>

                <!-- Количество шт -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="69"
                  :data-testid="`${props.dataTestid}-Product-Kol${shipments.id}`"
                >
                  {{ shipments.kol }}
                </YTableTd>

                <!-- кол-во дней -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="69"
                  :data-testid="`${props.dataTestid}-Product-DateOrder${shipments.id}`"
                >
                  {{
                    dateDifferenceHandle(
                      shipments.date_order,
                      shipments.date_shipments
                    )
                  }}
                </YTableTd>

                <!-- Осталось дней -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="84"
                  :class="{ color_red: daysToGo(shipments.date_shipments) < 0 }"
                  :data-testid="`${props.dataTestid}-Product-ReaminingDays${shipments.id}`"
                >
                  {{ daysToGo(shipments.date_shipments) }}
                </YTableTd>

                <!-- Основное -->
                <YTableTd
                  width="100"
                  :class="{
                    'table-yui-kit__td left': true,
                    link: !!shipments.base
                  }"
                  :data-testid="`${props.dataTestid}-Tbody-ShipmentsBase${shipments.id}`"
                  @click.stop="openDocuments(shipments)"
                  @dblclick.stop="
                    e => {
                      if (shipments.base) {
                        e.stopPropagation();
                      }
                    }
                  "
                >
                  {{ shipments.base ? shortText(shipments.base) : '-' }}
                </YTableTd>

                <!-- Покупатель -->
                <YTableTd class="table-yui-kit__td left">
                  {{ shipments.company?.name || '-' }}
                </YTableTd>

                <!-- Уровень комплектации -->
                <YTableTd class="table-yui-kit__td left">
                  <div class="shipments-table__wrapper">
                    <TableProgressCell :percent="shipments.lvl_complectation" />
                  </div>
                </YTableTd>

                <!-- Статус -->
                <YTableTd
                  class="table-yui-kit__td left"
                  width="100"
                  :data-testid="`${props.dataTestid}-Tbody-Status${shipments.id}`"
                >
                  <div class="shipments-table__wrapper">
                    <YBadges
                      v-if="
                        shipments.product?.quantity <= 0 ||
                        shipments.available_ready_to_ship_quantity === 0 ||
                        changingReadyStatuses[shipments.id] ||
                        shipments.status === statusShipment.ban ||
                        shipments.status === statusShipment.done
                      "
                      class="badge"
                      disabled
                      readonly
                      :data-testid="`${props.dataTestid}-Status-Badge`"
                      :text="shipments.status"
                      :type="
                        {
                          Удалено: 'pink',
                          Отгружено: 'green',
                          Заказано: 'orange',
                          Просрочено: 'red',
                          'Готово к отгрузке': 'green'
                        }[shipments.status]
                      "
                    />

                    <YFilterTag
                      v-else
                      data-tour-id="ShipmentsIssuePullTable-Filter-Filtr2-2"
                      disallow-null
                      :icon-name="null"
                      :multiply="false"
                      :options="getShipmentStatusOptions(shipments)"
                      :selected-values="[shipments.status]"
                      :show-clear-button="
                        shipments.status === statusShipment.readyToShip
                      "
                      @change="
                        value =>
                          handleChangeStatusShipment(
                            shipments.id,
                            value,
                            shipments.status
                          )
                      "
                      @click.stop
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  v-if="props.isSclad"
                  class="table-yui-kit__td center"
                  :data-testid="`${props.dataTestid}-Tbody-ReadyToShipQuantity${shipments.id}`"
                  @click.stop
                >
                  <div class="center_block">
                    <span
                      v-if="shipments.status !== statusShipment.readyToShip"
                    >
                      -
                    </span>
                    <button
                      v-else-if="(shipments.ready_to_ship_quantity ?? 0) > 0"
                      class="shipments-table__ready-quantity-link"
                      type="button"
                      :aria-label="`Изменить готовое к отгрузке количество: ${shipments.ready_to_ship_quantity}`"
                      :data-testid="`${props.dataTestid}-ReadyToShipQuantity-Edit${shipments.id}`"
                      @click="openReadyToShipQuantityModal(shipments)"
                    >
                      {{ shipments.ready_to_ship_quantity }}
                    </button>
                    <YButton
                      v-else
                      size="little"
                      type="secondary"
                      :data-testid="`${props.dataTestid}-ReadyToShipQuantity-Add${shipments.id}`"
                      @click="openReadyToShipQuantityModal(shipments)"
                    >
                      Добавить
                    </YButton>
                  </div>
                </YTableTd>

                <!-- Начало работ -->
                <YTableTd
                  class="table-yui-kit__td center"
                  :data-testid="`${props.dataTestid}-Tbody-StartTime${shipments.id}`"
                  @click.stop
                >
                  {{ getLocalDateAndTime(shipments.start_time, true) }}
                </YTableTd>

                <YTableTd
                  v-number-colored.isPositive
                  class="table-yui-kit__td center"
                  :data-testid="`${props.dataTestid}-Tbody-CalculatedStartTimeDelay${shipments.id}`"
                  @click.stop
                >
                  {{
                    typeof shipments.calculatedStartTimeDelay === 'number'
                      ? getTimeHoursFromMinutes(
                          shipments.calculatedStartTimeDelay
                        )
                      : '-'
                  }}
                </YTableTd>

                <!-- Дата требуемой готовности склада -->
                <YTableTd
                  class="table-yui-kit__td center"
                  :class="{
                    'shipments-content__td_warehouse-readiness-date_attention':
                      isWarehouseReadinessDateNeedsAttention(
                        shipments.warehouse_readiness_date
                      )
                  }"
                  :data-testid="`${props.dataTestid}-Tbody-DateShipments${shipments.id}`"
                  @click.stop
                >
                  <span
                    :data-testid="`${props.dataTestid}-Tbody-WarehouseReadinessDateLink${shipments.id}`"
                  >
                    <PlannedDateLink
                      is-select-time
                      :date="shipments.warehouse_readiness_date"
                      @change="
                        value =>
                          handleChangeWarehouseReadinessDate(shipments, value)
                      "
                    />
                  </span>
                </YTableTd>

                <!-- Расчётная дата изготовления -->
                <YTableTd
                  class="table-yui-kit__td center"
                  :class="{
                    'shipments-content__td_calculated-readiness-date_missing':
                      !shipments.calculateNeedsTime
                  }"
                  :data-testid="`${props.dataTestid}-Tbody-DatePlanReadiness${shipments.id}`"
                  @click.stop
                >
                  {{ getLocalDateAndTime(shipments.calculateNeedsTime, true) }}
                </YTableTd>

                <!-- Просрочка изготовления, чч:мм   -->
                <YTableTd
                  v-number-colored.isPositive
                  class="table-yui-kit__td center"
                  :data-testid="`${props.dataTestid}-Tbody-DateExpirationMake${shipments.id}`"
                  @click.stop
                >
                  {{ getTimeHoursFromMinutes(shipments.productionDelay) }}
                </YTableTd>

                <!-- Дата плановой отгрузки -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="100"
                  :data-testid="`${props.dataTestid}-Tbody-DateShipments${shipments.id}`"
                >
                  {{ getLocalDate(shipments.date_shipments) }}
                </YTableTd>

                <!-- Дата фактической отгрузки -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="100"
                  :data-testid="`${props.dataTestid}-Tbody-DateShipmentsFakt${shipments.id}`"
                >
                  {{
                    shipments.status === 'Отгружено'
                      ? getLocalDate(
                          shipments?.sh_complits?.[0]?.date_shipments_fakt,
                          '-'
                        )
                      : '-'
                  }}
                </YTableTd>

                <!-- Комментарии -->
                <YTableTd
                  class="table-yui-kit__td link"
                  :data-testid="`${props.dataTestid}-Tbody-DateShipmentsFakt${shipments.id}`"
                  @click="handleClickComment(shipments)"
                >
                  <div
                    v-html="
                      shipments?.comment?.content ||
                      `<p>${shipments?.comment?.documents?.length > 0 ? 'Вложение' : 'Оставьте комментарий'}</p>`
                    "
                    class="comment-content"
                  />
                </YTableTd>

                <!-- Время на МО чч:мм -->
                <YTableTd
                  class="table-yui-kit__td table-yui-kit__cell_time-on-mo center"
                  width="85"
                  :data-testid="`${props.dataTestid}-Product-TimeMO${shipments.id}`"
                >
                  {{
                    calculateProducitonTime(
                      shipments?.product?.production_time_metalloworking
                    )
                  }}
                </YTableTd>

                <!-- Время на сборку чч:мм -->
                <YTableTd
                  class="table-yui-kit__td table-yui-kit__cell_time-on-assembly center"
                  width="90"
                  :data-testid="`${props.dataTestid}-Product-TimeAssemble${shipments.id}`"
                >
                  {{
                    calculateProducitonTime(
                      shipments?.product?.production_time_assemble
                    )
                  }}
                </YTableTd>

                <!-- Общая трудоемкость чч:мм -->
                <YTableTd
                  class="table-yui-kit__td table-yui-kit__cell_total-time center"
                  width="100"
                  :data-testid="`${props.dataTestid}-Product-TotalTime${shipments.id}`"
                >
                  {{ calculateTotalProducitonTime(shipments?.product) }}
                </YTableTd>
              </YTableRow>
            </template>

            <YTableRow v-if="isLoadingNextPage" class="shipments-table__row">
              <YTableTd
                v-for="i in props.isSclad ? 24 : 23"
                :key="i"
                class="shipments-table__td"
              >
                <YSkeleton class="shipments-table__skeleton" />
              </YTableTd>
            </YTableRow>

            <YTableRow
              v-if="state.getShipments?.length"
              class="table-yui-kit__tr table-yui-kit__tr_total static"
              :data-testid="`${props.dataTestid}-Tbody-Total`"
            >
              <YTableTd
                class="table-yui-kit__td table-yui-kit__td_result"
                :colspan="props.isSclad ? 21 : 20"
                :data-testid="`${props.dataTestid}-Tbody-Total-Result`"
              >
                Итого:
              </YTableTd>

              <!-- Н/Ч требуется -->
              <YTableTd
                class="table-yui-kit__td center shipments-content__cell_time-on-work"
                :data-testid="`${props.dataTestid}-Tbody-Total-TimeOnMO`"
              >
                {{ state.totalMetalloworkingTime }}
              </YTableTd>

              <!--  Н/Ч выполнено -->
              <YTableTd
                class="table-yui-kit__td center shipments-content__cell_time-on-assembly"
                :data-testid="`${props.dataTestid}-Tbody-Total-TimeOnAssembly`"
              >
                {{ state.totalAssemblyTime }}
              </YTableTd>

              <!-- Н/Ч выполнено -->
              <YTableTd
                class="table-yui-kit__td center shipments-content__cell_total-time"
                :data-testid="`${props.dataTestid}-Tbody-Total-TotalTime`"
              >
                {{ state.totalTime }}
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>
      <ModalDescription
        :data-testid="`${props.dataTestid}-ModalDescription`"
        :open="state.showDescriptionModal"
        :parametrs="state.description"
        @close="state.showDescriptionModal = false"
      />
      <ModalOpenFile
        :data-testid="`${props.dataTestid}-ModalOpenFile`"
        :open="state.isShowFileModal"
        :parametrs="state.itemFiles"
        @unmount-close="unmountCloseModal"
      />
      <ModalShipmentComplect
        :data-testid="`${props.dataTestid}-ModalShipmentComplect`"
        :open="state.showShipmentComplectModal"
        :shipment="state.selectedShipment"
        @close="state.showShipmentComplectModal = false"
      />
      <ModalShipments
        :data-testid="`${props.dataTestid}-ModalShipment`"
        :idShipments="state.selectedShipment?.id"
        :open="state.showModalShipments"
        :shipmentSclad="props.isSclad"
        @shipment-dispatched="updateClearPagination"
        @unmount-close="unmountCloseShipmentModal"
        @unmount_shpment="unmount_shpment"
      />
      <ModalAddWaybill
        :assemblyId="state.selectedAss?.id"
        :data-testid="`${props.dataTestid}-ModalAddWaybill`"
        :open="state.showWaybill"
        :type-open="'see'"
        @close="state.showWaybill = false"
      />
      <ModalProduct
        :id="state.selectedProductId"
        :data-testid="`${props.dataTestid}-ModalProduct`"
        :open="state.isShowProductModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalCompany
        :id="state.modalBuyerId"
        :data-testid="`${props.dataTestid}-ModalCompany`"
        :open="state.showModalBuyer"
        @close="state.showModalBuyer = false"
      />

      <ModalComments
        :entity-id="state.selectedShipment?.id || 0"
        :entity-type="ActionEntityTypes.shipment"
        :open="state.isShowCommentModal"
        @unmount-change-first-comment="handleUpdateComment"
        @unmount-close="unmountCloseModal"
      />
      <ModalOperationPath
        :assemble-id="state.selectedAssembleId"
        :data-testid="`${props.dataTestid}-ModalOperationPath`"
        :open="state.isShowOperationPathModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalWorkersForIzd
        :data-testid="`${props.dataTestid}-ModalWorkersForIzd`"
        :izd="state.workersForIzd"
        :open="state.isShowWorkersForIzd"
        :type="state.workersForIzd?.type"
        @unmount-close="unmountCloseModal"
        @unmount-update="handleUpdateWorkersForIzd"
      />
      <ModalReadyToShipQuantity
        v-if="selectedReadyToShipShipment"
        :available-quantity="availableReadyToShipQuantity"
        :data-testid="`${props.dataTestid}-ModalReadyToShipQuantity`"
        :loading="isLoadingReadyToShipQuantity"
        :open="true"
        :selected-quantity="selectedReadyToShipShipment.ready_to_ship_quantity"
        :submitting="isSavingReadyToShipQuantity"
        @unmount-close="closeReadyToShipQuantityModal"
        @unmount-submit="applyReadyToShipQuantity"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import {
  IzdType,
  ModelShipments,
  ICalculatedStartTimeDelay,
  ProductionTimeType,
  OperationTime,
  ModelProduct,
  IPaginationReturnData,
  ActionEntityTypes,
  ModelComment,
  ProductionPlanSortField,
  ExcelExportReportType,
  DateMethods,
  type CreateWarehouseShipmentExcelExport
} from '@pksep/zod-shared';
import {
  reactive,
  computed,
  watch,
  onMounted,
  nextTick,
  ref,
  defineAsyncComponent
} from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import {
  IShipmentsTableEmit,
  IShipmentsTableProps
} from '@/components/IssueShipment/interfaces/interfaces';
import { statusShipment } from '@pksep/zod-shared';
import { handleScroll } from '@/utils/pagination';
import useAssemble from '@/api/assemble';
import {
  getTimeForRequest,
  getTimeHoursFromMinutes
} from '@/utils/date/default-date';
import { getTimeFromMinute } from '@/utils/time';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import TableProgressCell from '@/UI/Table/TableProgressCell.vue';
import { isClientError } from '@pksep/reqi';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import useShipments from '@/api/shipments';
import type {
  IShipmentPagination,
  IShipmentProductionTotals
} from '@/api/interface/shipment-pagination';
import useSignal from '@/extensions/use-signal';
import { useTablePageWindow } from '@/extensions/use-table-page-window';
import TableThSort from '@/UI/Table/TableThSort.vue';
import type { ITableSortThItem } from '@/UI/interfaces/interfaces';
import type { IFilterTypeOption } from '@/UI/Filters/interface';
import type { TCalculatedNeedTimeWarehouseReadinessDelaySortField } from '@/utils/interface/sorting';
import PlannedDateLink from '@/UI/Table/PlannedDateLink.vue';
import { WarehouseReadinessDateFilterEnum } from '@/utils/filters/warehouse-readiness-date-filter';
import { useWarehouseReadinessDateAttention } from '@/extensions/use-warehouse-readiness-date-attention';
import {
  PRODUCTS_VIEW_PERMISSION,
  SHIPMENT_COMPLECTATION_VIEW_POLICY
} from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import type { TShipmentWithReadyToShipQuantity } from './interface/ready-to-ship-quantity';

const ModalReadyToShipQuantity = defineAsyncComponent(
  () => import('./ModalReadyToShipQuantity.vue')
);

const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);

const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);
const ModalOpenFile = defineAsyncComponent(
  () => import('@/components/FileBase/ModalOpenFile.vue')
);
const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription')
);
const ModalAddWaybill = defineAsyncComponent(
  () => import('@/components/Sclad/Complect/ModalAddWaybill.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalShipmentComplect = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipmentComplect.vue')
);
const ModalCompany = defineAsyncComponent(
  () => import('@/components/Company/ModalCompany.vue')
);
const ModalComments = defineAsyncComponent(
  () => import('@/UI/ModalComments.vue')
);
const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue')
);

const shipmentsStore = useShipmentStore();
const {
  fetchShipmentsPagination,
  fetchUpdateReadyToShipStatus,
  fetchSetReadyToShipQuantity,
  fetchReadyToShipQuantityAvailability,
  fetchSetWarehouseReadinessDate
} = useShipments();
const assembleApi = useAssemble();
const { fetchAssembleByIzdId } = assembleApi;

const { signal, createUpdateDataSignal } = useSignal();

const emit = defineEmits<IShipmentsTableEmit>();
const props = withDefaults(defineProps<IShipmentsTableProps>(), {
  shipmentStatus: () => [statusShipment.done, statusShipment.overbue],
  enableSelecting: false,
  deleteIcon: false,
  dataTestid: 'Shipment',
  searchString: '',
  warehouseReadinessDateFilter: WarehouseReadinessDateFilterEnum.all
});

const usesPageWindow = computed(
  () =>
    !props.shipments &&
    !props.inModal &&
    !props.enableSelecting &&
    !props.deleteIcon
);

const state = reactive({
  selectedShipment: null,
  activedShipment: null,
  openPopover: {},
  disabledStatuses: ['Отгружено', 'Удалено'],

  arrShipmentsState: [],

  isShowProductModal: false,
  showDescriptionModal: false,
  isShowCommentModal: false,
  isShowFileModal: false,
  isShowOperationPathModal: false,
  isShowWorkersForIzd: false,
  description: '',
  selectedAssembleId: null,
  workersForIzd: null,

  itemFiles: null,
  // Важно инициализировать фильтры сразу из props, чтобы первый запрос
  // после обновления страницы ушел уже с полным набором параметров.
  range: props.range || {
    start: null,
    end: null
  },

  loader: false,
  isPaginating: false,
  isErrorFetch: false,

  showModalShipments: false,
  showShipmentComplectModal: false,
  isScrolling: false,
  sortStatusFromProps: props.shipmentStatus,
  currentPage: 0,
  buyerIdFromProps: props.buyerId || 0,
  searchString: props.searchString || '',
  searchEnteredString: '',
  showWaybill: false,
  selectedAss: null,
  getShipmentsCount: 0,
  getShipments: computed<
    (TShipmentWithReadyToShipQuantity &
      Pick<ICalculatedStartTimeDelay, 'calculatedStartTimeDelay'>)[]
  >(() =>
    props.forPrint
      ? props.shipments ?? []
      : usesPageWindow.value
        ? shipmentWindow.state.items
        : rawShipments.value
  ),
  selectedProductId: null,
  modalBuyerId: null,
  showModalBuyer: false,
  selectedShipments: [],
  totalMetalloworkingTime: getTimeFromMinute(0),
  totalAssemblyTime: getTimeFromMinute(0),
  totalTime: getTimeFromMinute(0),
  sortedThColumns: {
    [ProductionPlanSortField.warehouseReadinessDate]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.warehouseReadinessDate
    },

    [ProductionPlanSortField.calculateNeedsTime]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.calculateNeedsTime
    },

    [ProductionPlanSortField.productionDelay]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.productionDelay
    },
    [ProductionPlanSortField.calculatedStartTimeDelay]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.calculatedStartTimeDelay
    }
  } as Record<
    TCalculatedNeedTimeWarehouseReadinessDelaySortField,
    ITableSortThItem<TCalculatedNeedTimeWarehouseReadinessDelaySortField>
  >
});

const rawShipments = ref<
  (TShipmentWithReadyToShipQuantity &
    Pick<ICalculatedStartTimeDelay, 'calculatedStartTimeDelay'>)[]
>([]);
const selectedReadyToShipShipment =
  ref<TShipmentWithReadyToShipQuantity | null>(null);
const isSavingReadyToShipQuantity = ref(false);
const isLoadingReadyToShipQuantity = ref(false);
const availableReadyToShipQuantity = ref(0);
const changingReadyStatuses = ref<Record<number, boolean>>({});
let readyToShipQuantityRequestId = 0;
const { isWarehouseReadinessDateNeedsAttention } =
  useWarehouseReadinessDateAttention();

const unmountCloseModal = (): void => {
  state.isShowProductModal = false;
  state.isShowFileModal = false;
  state.isShowCommentModal = false;
  state.selectedShipment = null;
  state.isShowOperationPathModal = false;
  state.isShowWorkersForIzd = false;
  state.selectedProductId = null;
  state.selectedAssembleId = null;
  state.workersForIzd = null;
};

const isDisabledStatus = (status: string) =>
  state.disabledStatuses.includes(status);

watch(
  [
    () => props.range?.start,
    () => props.range?.end,
    () => props.shipmentStatus,
    () => props.warehouseReadinessDateFilter
  ],
  async (
    [newStart, newEnd, newStatus, newWarehouseFilter],
    [oldStart, oldEnd, oldStatus, oldWarehouseFilter]
  ) => {
    const rangeChanged = newStart !== oldStart || newEnd !== oldEnd;
    const statusChanged =
      JSON.stringify(oldStatus) !== JSON.stringify(newStatus);
    const warehouseFilterChanged = newWarehouseFilter !== oldWarehouseFilter;

    if (rangeChanged || statusChanged || warehouseFilterChanged) {
      state.loader = true;

      if (rangeChanged) {
        state.range = props.range;
      }

      if (statusChanged) {
        state.sortStatusFromProps = props.shipmentStatus;
      }

      clearShipments();
      state.currentPage = 0;

      await updateData();
    }
  }
);

watch(
  () => props.buyerId,
  async newValue => {
    state.loader = true;
    clearShipments();
    state.currentPage = 0;
    state.buyerIdFromProps = newValue;
    await updateData();
  }
);

watch(
  () => props.searchString,
  async newValue => {
    if (newValue === state.searchString) return;

    // Поисковую строку принимаем извне, чтобы можно было восстановить
    // состояние таблицы из query-параметров.
    clearShipments();
    state.currentPage = 0;
    state.searchString = newValue || '';
    state.loader = true;
    await updateData();
  }
);

watch(
  () => props.shipments,
  () => (state.selectedShipments = [])
);

/**
 * Перезапрашивает первую страницу при смене сортировки таблицы.
 */
const handleChangeSortTh = async (): Promise<void> => {
  // Очищаем текущую выборку, чтобы новый порядок не смешивался со старыми строками.
  clearShipments();
  // Возвращаем пагинацию на первую страницу для запроса с новым sort.
  state.currentPage = 0;
  // Показываем состояние загрузки на время обновления строк.
  state.loader = true;
  await updateData();
};

const unmount_shpment = async () => {
  emit('unmount');
  if (!usesPageWindow.value)
    shipmentsStore.pushAddShipments(state.arrShipmentsState);
};

/** Загружает актуальную первую страницу после изменения задач на сервере. */
const updateClearPagination = async (): Promise<void> => {
  // Фильтры и сортировку оставляем прежними; новая выборка заменит старые строки.
  state.loader = true;
  state.currentPage = 0;
  await updateData();
};

const handleClickName = (id?: number): void => {
  if (!id) {
    showMessage('', 'Невозможно открыть продукт', 'w');
    return;
  }
  state.selectedProductId = id;
  state.isShowProductModal = true;
};

const handleClickComment = (shipment: ModelShipments): void => {
  state.selectedShipment = shipment;
  state.isShowCommentModal = true;
};

const handleChangeWarehouseReadinessDate = async (
  shipment: ModelShipments,
  date: Date
): Promise<void> => {
  try {
    if (
      date.toString() === new Date(shipment.warehouse_readiness_date).toString()
    ) {
      return;
    }

    const res = await fetchSetWarehouseReadinessDate(shipment.id, date);

    shipment.warehouse_readiness_date = res.warehouse_readiness_date;

    if (
      props.warehouseReadinessDateFilter !==
      WarehouseReadinessDateFilterEnum.all
    ) {
      // Обновляем отфильтрованный список, если новая дата изменила соответствие строки.
      clearShipments();
      state.currentPage = 0;
      state.loader = true;
      await updateData();
    }

    showMessage('', `Дата изменена для ${shipment.product?.name} `, 's');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const handleUpdateComment = (comment: ModelComment): void => {
  if (!state.selectedShipment) return;
  state.selectedShipment.comment = comment;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const keySearch = async (str: string): Promise<void> => {
  if (!props.enableSelecting) {
    clearShipments();
    state.currentPage = 0;
    state.searchString = str;
    emit('unmount-search', str);
    await updateData();
  } else {
    state.searchEnteredString = str;
  }
};

const handleActiveShipment = (shipment: ModelShipments): void => {
  if (props.deleteIcon) return;
  if (props.enableSelecting) {
    checkShipments(shipment);
  } else {
    if (state.activedShipment?.id === shipment.id) {
      state.activedShipment = null;
      emit('unmount', null);
    } else {
      state.activedShipment = shipment;
      emit('unmount', shipment);
    }
  }
};

/** Обновляет доступность видимых ЗО изделия после назначения или освобождения остатка. */
const refreshReadyToShipAvailability = async (
  productId: number
): Promise<void> => {
  const rows = state.getShipments.filter(
    row =>
      row.productId === productId &&
      !row.ban &&
      ![statusShipment.ban, statusShipment.done].includes(
        row.status as statusShipment
      )
  );

  // Каждый запрос учитывает также заказы вне текущей страницы и фильтров.
  const results = await Promise.allSettled(
    rows.map(async (row): Promise<void> => {
      const current = await fetchReadyToShipQuantityAvailability(row.id);
      row.status = current.status;
      row.ready_to_ship_quantity = current.ready_to_ship_quantity;
      row.available_ready_to_ship_quantity = current.availableQuantity;

      if (
        current.availableQuantity === 0 &&
        current.status === statusShipment.readyToShip
      ) {
        const updated = await fetchUpdateReadyToShipStatus(row.id, false);
        Object.assign(row, updated);
      }
    })
  );

  if (results.some(result => result.status === 'rejected')) {
    showMessage(
      '',
      'Изменение сохранено. Не удалось обновить доступность других заказов',
      'w'
    );
  }
};

/** Открывает отдельный редактор количества у готовой задачи. */
const openReadyToShipQuantityModal = async (
  shipment: TShipmentWithReadyToShipQuantity
): Promise<void> => {
  // Остальные статусы отображают прочерк и не позволяют редактировать количество.
  if (
    shipment.status !== statusShipment.readyToShip ||
    isSavingReadyToShipQuantity.value ||
    isLoadingReadyToShipQuantity.value
  ) {
    return;
  }

  selectedReadyToShipShipment.value = shipment;
  availableReadyToShipQuantity.value = 0;
  isLoadingReadyToShipQuantity.value = true;
  const requestId = ++readyToShipQuantityRequestId;

  try {
    // Сервер учитывает все ЗО изделия, включая скрытые фильтрами и пагинацией.
    const current = await fetchReadyToShipQuantityAvailability(shipment.id);
    if (requestId !== readyToShipQuantityRequestId) return;

    shipment.status = current.status;
    shipment.kol = current.kol;
    shipment.ready_to_ship_quantity = current.ready_to_ship_quantity;
    shipment.available_ready_to_ship_quantity = current.availableQuantity;
    availableReadyToShipQuantity.value = current.availableQuantity;

    if (
      current.availableQuantity === 0 &&
      current.status === statusShipment.readyToShip
    ) {
      const updated = await fetchUpdateReadyToShipStatus(shipment.id, false);
      if (requestId !== readyToShipQuantityRequestId) return;

      Object.assign(shipment, updated);
    }

    if (shipment.status !== statusShipment.readyToShip) {
      selectedReadyToShipShipment.value = null;
      showMessage('', 'Готовность заказа изменилась. Данные обновлены', 'w');
    }
  } catch (error) {
    if (requestId !== readyToShipQuantityRequestId) return;

    selectedReadyToShipShipment.value = null;
    showMessage(
      '',
      isClientError(error)
        ? error.message
        : 'Не удалось загрузить доступное количество',
      'e'
    );
  } finally {
    if (requestId === readyToShipQuantityRequestId) {
      isLoadingReadyToShipQuantity.value = false;
    }
  }
};

/** Закрывает редактор, не применяя введённое количество. */
const closeReadyToShipQuantityModal = (): void => {
  if (isSavingReadyToShipQuantity.value) return;

  // Поздний ответ закрытого окна не должен затронуть следующее открытие.
  readyToShipQuantityRequestId++;
  isLoadingReadyToShipQuantity.value = false;
  // Удаление выбранной строки размонтирует окно и сбрасывает его черновик.
  selectedReadyToShipShipment.value = null;
};

/** Сохраняет количество на сервере и обновляет строку только при успехе. */
const applyReadyToShipQuantity = async (quantity: number): Promise<void> => {
  const shipment = selectedReadyToShipShipment.value;

  // Повторно проверяем состояние строки и пределы перед применением черновика.
  if (
    !shipment ||
    isSavingReadyToShipQuantity.value ||
    isLoadingReadyToShipQuantity.value ||
    shipment.status !== statusShipment.readyToShip ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > availableReadyToShipQuantity.value
  ) {
    return;
  }

  isSavingReadyToShipQuantity.value = true;

  try {
    const saved = await fetchSetReadyToShipQuantity(shipment.id, quantity);

    // При обновлении таблицы во время запроса выбранный объект может смениться.
    shipment.ready_to_ship_quantity = saved.ready_to_ship_quantity;
    const currentShipment = state.getShipments.find(row => row.id === saved.id);
    if (currentShipment) {
      currentShipment.ready_to_ship_quantity = saved.ready_to_ship_quantity;
    }

    selectedReadyToShipShipment.value = null;
    await refreshReadyToShipAvailability(shipment.productId);
    showMessage('', 'Количество готовое к отгрузке сохранено', 's');
  } catch (error) {
    // Не закрываем форму при ошибке: пользователь может исправить число и повторить.
    showMessage(
      '',
      isClientError(error)
        ? error.message
        : 'Не удалось сохранить количество готовое к отгрузке',
      'e'
    );
  } finally {
    isSavingReadyToShipQuantity.value = false;
  }
};

/**
 * Возвращает текущий статус и доступный вариант установки или снятия готовности.
 */
const getShipmentStatusOptions = (
  shipment: ModelShipments
): IFilterTypeOption<string>[] => {
  // При снятии готовности показываем статус по тому же правилу срока, что и сервер.
  const alternativeStatus =
    shipment.status === statusShipment.readyToShip
      ? new DateMethods().dayFrom(null, new Date(shipment.date_shipments)) < 1
        ? statusShipment.overbue
        : statusShipment.order
      : statusShipment.readyToShip;

  const statusColors: Record<string, IFilterTypeOption<string>['type']> = {
    [statusShipment.ban]: 'pink',
    [statusShipment.done]: 'green',
    [statusShipment.order]: 'orange',
    [statusShipment.overbue]: 'red',
    [statusShipment.readyToShip]: 'green'
  };

  // Оба пункта всегда содержат подпись и значение, чтобы не создавать пустую опцию.
  return [shipment.status, alternativeStatus].map(status => ({
    value: status,
    label: status,
    type: statusColors[status]
  }));
};

/**
 * Меняет статус готовности к отгрузке и синхронизирует значение выбранного статуса в строке таблицы.
 *
 * @param id ID отгрузки, в которой меняется статус.
 * @param newValue Новое значение из YFilterTag.
 * @param oldValue Статус до изменения, нужен для восстановления при ошибке.
 */
const handleChangeStatusShipment = async (
  id: number,
  newValue: statusShipment[],
  oldValue: statusShipment
): Promise<void> => {
  if (changingReadyStatuses.value[id]) return;
  changingReadyStatuses.value[id] = true;

  try {
    // Получаем строку текущей отгрузки, чтобы обновить selected-values через shipments.status.
    const changedShipment = state.getShipments.find(p => p.id === id);

    // Если строка не найдена, прекращаем обработку без обращения к несуществующему объекту.
    if (!changedShipment) return;

    // Определяем, включили ли статус "Готово к отгрузке".
    const isReadyToShip = newValue[0] === statusShipment.readyToShip;

    // Сохраняем изменение статуса на сервере.
    const updated = await fetchUpdateReadyToShipStatus(id, isReadyToShip);
    Object.assign(changedShipment, updated);

    if (isReadyToShip && updated.status !== statusShipment.readyToShip) {
      showMessage(
        '',
        'Нет доступного количества для прикрепления к заказу',
        'w'
      );
    } else {
      showMessage('', 'Статус изменен', 's');
    }
    await refreshReadyToShipAvailability(changedShipment.productId);
  } catch (error) {
    // На ошибке возвращаем старый статус текущей строки.
    const shipment = state.getShipments.find(p => p.id === id);
    if (shipment) shipment.status = oldValue;

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    changingReadyStatuses.value[id] = false;
  }
};

const openShipmentModal = (shipment: ModelShipments): void => {
  if (!props.inModal) {
    if (!shipment.productId) {
      showMessage('', 'У заказа не найдено изделие', 'w');
      return;
    }
    state.selectedShipment = shipment;
    if (!usesPageWindow.value) state.arrShipmentsState = state.getShipments;
    state.showModalShipments = true;
  }
};

const unmountCloseShipmentModal = (): void => {
  state.showModalShipments = false;
};

const openDescription = description => {
  state.showDescriptionModal = true;
  state.description = description;
};

const dateDifferenceHandle = (date1: string, date2: string) => {
  const diffInMillis =
    new Date(new Date(date2).setHours(0, 0, 0, 0)).getTime() -
    new Date(new Date(date1).setHours(0, 0, 0, 0)).getTime();
  const diffInDays = diffInMillis / (1000 * 60 * 60 * 24);

  return Math.ceil(diffInDays);
};

const calculateProducitonTime = (operationTime: ProductionTimeType): string => {
  if (!operationTime) return getTimeFromMinute(0);

  const productionTime = new OperationTime(operationTime);

  return getTimeFromMinute(productionTime.count);
};

const calculateTotalProducitonTime = (entity: ModelProduct): string => {
  if (!entity) return getTimeFromMinute(0);

  const productionTimeAssemble = new OperationTime(
    entity.production_time_assemble
  );
  const productionTimeMetalloworking = new OperationTime(
    entity.production_time_metalloworking
  );

  const totalProductionTime =
    productionTimeAssemble.count + productionTimeMetalloworking.count;

  return getTimeFromMinute(totalProductionTime);
};

const daysToGo = (isoDateString: string) => {
  const different = dateDifferenceHandle(
    new Date().toISOString(),
    isoDateString
  );
  return different;
};

const openDocuments = async (shipments: ModelShipments) => {
  if (!shipments.base) return;

  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  const ships = await shipmentsStore.fetchDocumentsShipments(shipments.id);

  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.itemFiles = doc;
        state.isShowFileModal = true;
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};

const clearAllFilters = async () => {
  shipmentsStore.clearFilters();
  clearShipments();
  state.loader = true;
  state.currentPage = 0;
  state.sortStatusFromProps = [statusShipment.order, statusShipment.overbue];
  state.buyerIdFromProps = 0;
  state.searchString = '';
  await updateData();
};

/** Снимает единый набор фильтров для таблицы и серверной выгрузки. */
const getTableFilters = (): CreateWarehouseShipmentExcelExport['filters'] => {
  // Даты сериализуем так же, как API; сортировка берётся из активных заголовков.
  const dateRange = getTimeForRequest(state.range);
  return {
    parentId: props.parentId || null,
    status: props.shipmentStatus,
    dateRange: {
      start: dateRange.start.toISOString(),
      end: dateRange.end.toISOString()
    },
    companyId: state.buyerIdFromProps,
    searchStr: state.searchString,
    warehouseReadinessDateFilter: props.warehouseReadinessDateFilter,
    sort: Object.values(state.sortedThColumns)
      .filter(column => column.sortDesc !== undefined)
      .map(column => ({ ...column }))
  };
};

/** Передаёт выбранные ключи вместе с актуальными фильтрами основной таблицы. */
const createExcelExportRequest = (
  columns: CreateWarehouseShipmentExcelExport['columns']
): CreateWarehouseShipmentExcelExport => ({
  reportType: ExcelExportReportType.warehouseShipmentList,
  columns,
  filters: getTableFilters()
});
/** Сохраняет серверные итоги по всей выборке. */
const applyProductionTotals = ({
  assembleTime,
  metaloworkingTime,
  totalTime
}: IShipmentProductionTotals): void => {
  state.totalTime = getTimeFromMinute(totalTime);
  state.totalAssemblyTime = getTimeFromMinute(assembleTime);
  state.totalMetalloworkingTime = getTimeFromMinute(metaloworkingTime);
};

const shipmentWindow = useTablePageWindow({
  pageSize: 25,
  maxPages: 4,
  rowKey: (order: ModelShipments): number => order.id,
  onPageLoaded: (result: IShipmentPagination, page) => {
    if (page === 0) applyProductionTotals(result.resultProductionTime);
  },
  fetchPage: async (
    page,
    {
      filters,
      signal
    }: {
      filters: ReturnType<typeof getTableFilters>;
      signal: AbortSignal;
    }
  ): Promise<IShipmentPagination> => {
    const result = await fetchShipmentsPagination(
      { ...filters, offset: page },
      signal
    );

    // Количество и статус видимой строки обновляются после сохранения заказа.
    return { ...result, rows: result.rows.map(row => reactive(row)) };
  }
});

const rowOffset = computed(() =>
  usesPageWindow.value ? shipmentWindow.state.rowOffset : 0
);
const isLoading = computed(() =>
  usesPageWindow.value ? shipmentWindow.state.loader : state.loader
);
const hasFetchError = computed(() =>
  usesPageWindow.value ? shipmentWindow.state.isErrorFetch : state.isErrorFetch
);
const isLoadingNextPage = computed(() =>
  usesPageWindow.value
    ? shipmentWindow.state.loadingDirection === 'down'
    : state.isPaginating
);
const isExcelExportDisabled = computed(
  () => isLoading.value || hasFetchError.value
);

/** Перечитывает вытесненные заказы для печати просмотренного диапазона. */
const getPrintRows = (): Promise<ModelShipments[] | undefined | null> =>
  usesPageWindow.value
    ? shipmentWindow.getVisitedRows()
    : Promise.resolve(undefined);

/** Загружает задачи на отгрузку с текущими фильтрами и сортировкой. */
const updateData = async (): Promise<void> => {
  // Создаем отдельный signal, чтобы корректно проверить именно этот запрос.
  const currentSignal = createUpdateDataSignal();
  signal.value = currentSignal;

  if (usesPageWindow.value) {
    state.activedShipment = null;
    emit('unmount', null);
    const filters = getTableFilters();
    filters.status = filters.status?.slice();
    await shipmentWindow.reload({ filters, signal: currentSignal });
    return;
  }

  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.isErrorFetch = false;

  try {
    if (state.currentPage === 0) {
      state.activedShipment = null;
      emit('unmount', null);
    }

    const res = await fetchShipmentsPagination(
      {
        ...getTableFilters(),
        offset: state.currentPage
      },
      currentSignal
    );

    if (currentSignal.aborted) return;
    concatShipmentsPagination(res);

    if (Array.isArray(props.shipments)) {
      emit('unmount-set-props', shipmentsStore.getShipments.slice(0));
    }

    applyProductionTotals(res.resultProductionTime);
  } catch (error) {
    // Отмененный запрос не является ошибкой загрузки данных.
    if (currentSignal.aborted) return;

    // Оставляем текущие строки и показываем встроенное состояние ошибки.
    state.isErrorFetch = true;

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
  } finally {
    state.loader = false;
  }
};

/**
 * Повторно загружает текущую страницу задач на отгрузку после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  if (usesPageWindow.value) {
    await shipmentWindow.retry();
    return;
  }

  // Показываем skeleton до завершения повторного запроса.
  state.loader = true;

  // Повторяем запрос с текущими фильтрами, сортировкой и страницей.
  await updateData();
};

/** Заменяет первую страницу при обновлении, последующие добавляет при прокрутке. */
const concatShipmentsPagination = (
  result: IPaginationReturnData<ModelShipments>
): void => {
  // После отгрузки старые количества и исчезнувшие по фильтру ЗО не сохраняются.
  rawShipments.value =
    state.currentPage === 0
      ? result.rows
      : [...rawShipments.value, ...result.rows];
  state.getShipmentsCount = result.rows.length ? result.count : 0;
};

const clearShipments = (): void => {
  rawShipments.value = [];
  state.getShipmentsCount = 0;
};

const paginationFetch = async () => {
  if (state.getShipments.length) {
    try {
      state.currentPage += 1;
      state.isPaginating = true;
      await updateData();
    } finally {
      state.isPaginating = false;
    }
  }
};

/** Подгружает соседнюю страницу в направлении прокрутки. */
const callPagination = (event: Event): void => {
  if (props.forPrint) return;

  if (usesPageWindow.value) {
    void shipmentWindow.handleScroll(event);
    return;
  }

  void nextTick(() =>
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.getShipmentsCount,
      itemsLength: state.getShipments.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    })
  );
};

const shortText = (str: string) => {
  if (str?.length > 50) {
    return str.slice(0, 47) + '...';
  }

  return str;
};

const openWaybillModal = async shipments => {
  const { productId } = shipments;
  if (!productId) {
    showMessage('', 'Невозможно открыть продукт', 'w');
    return;
  }
  const assembly = await assembleApi.fetchAssembleByIzdId(
    productId,
    IzdType.product
  );
  if (!assembly)
    return showMessage('', 'У данного изделия нет запущенной сборки', 'w');
  state.showWaybill = true;
  state.selectedAss = assembly;
};

const handleClickOpenOperationPath = async (
  shipment: ModelShipments
): Promise<void> => {
  const assymbly = await fetchAssembleByIzdId(
    shipment.productId,
    IzdType.product
  );

  if (!assymbly) {
    return showMessage('', 'У данного изделия нет запущенной сборки', 'w');
  }

  state.selectedAssembleId = assymbly.id;
  state.isShowOperationPathModal = true;
};

/**
 * Обновляет таблицу после сохранения заказа в модальном окне.
 */
const handleUpdateWorkersForIzd = async (): Promise<void> => {
  unmountCloseModal();
  clearShipments();
  state.currentPage = 0;
  state.loader = true;
  await updateData();
};

const isChecked = (id: number) =>
  state.selectedShipments.some(p => p.id === id);

const checkShipments = (shipment: ModelShipments) => {
  if (props.deleteIcon) {
    emit('unmount-delete', shipment);
    return;
  }

  if (isDisabledStatus(shipment.status)) {
    return;
  }

  if (!isChecked(shipment.id)) {
    state.selectedShipments = [...state.selectedShipments, shipment];
  } else {
    state.selectedShipments = [
      ...state.selectedShipments.filter(p => p.id !== shipment.id)
    ];
  }

  emit('unmount-select', state.selectedShipments);
};

onMounted(async () => {
  if (props.forPrint) return;

  rawShipments.value = props.shipments
    ? props.shipments?.filter(
        sh =>
          sh.product?.name
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase()) ||
          sh.product?.articl
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase()) ||
          sh.number_order
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase())
      )
    : [];

  if (!props.shipments) {
    clearShipments();
    state.loader = true;
    await updateData();
  }
});

defineExpose({
  getPrintRows,
  createExcelExportRequest,
  isExcelExportDisabled,
  clearAllFilters,
  updateClearPagination
});
</script>

<style scoped>
.shipments-table__ready-quantity-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-link);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

div.shipments-content {
  &:not(:has(.in-modal)).is-sclad {
    height: fit-content;
    height: calc(100vh - 318px);
  }

  &:not(:has(.is-sclad)):not(:has(.in-modal)) {
    height: calc(100vh - 310px);
    background-color: var(--surface-overlay);
    border-radius: 10px;

    .shipments-table {
      height: calc(100vh - 310px);
    }
  }

  & .is-sclad {
    & .table-section {
      background-color: var(--surface-overlay);
      border-radius: 10px;
    }
  }
}

.shipments-table {
  height: calc(100vh - 320px);
  color: var(--text-primary);

  & th {
    height: 66px;
    hyphens: auto;
    overflow-wrap: anywhere;

    --th-horizontal-padding: 4px;
  }

  & td {
    width: 100px;
    word-break: break-word;
  }

  & .td-flex {
    margin-left: 22px;
    display: flex;
    gap: 10px;

    & > div {
      margin: 0;
    }
  }

  & .icon-yui-kit.red5 {
    color: var(--color, var(--status-error));
  }
}

.shipments-table .shipments-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.shipments-content__th_warehouse-readiness-date {
  width: 100px;
}

.shipments-content__th_warehouse-readiness-date-storage {
  width: 100px;
}

.shipments-content__td_warehouse-readiness-date_attention,
.shipments-content__td_calculated-readiness-date_missing {
  background-color: var(--table-surface-ban);
  color: var(--status-errorDark);
}

.shipments-content__td_warehouse-readiness-date_attention
  :deep(.delivery-planned-date-link__text) {
  color: var(--status-errorDark);
}

.shipments-table__search {
  max-width: 590px;
  height: 40px !important;
}

.table-yui-kit__wrapper {
  display: flex;
  align-items: center;
}

:deep(.date-picker-yui-kit__wrapper .small) {
  padding: 0;
  min-height: 24px;
}

:deep(.date-picker-yui-kit__header-btn) {
  height: 32px;
}

:deep(.badge .badges-text) {
  padding: 2px 4px 4px 5px;
}

td.calendar__td {
  hyphens: auto;
}

.shipments-content__th_complete,
.shipments-content__th_remain,
.shipments-content__th_required,
.shipments-content__cell_time-on-assembly,
.shipments-content__cell_time-on-work,
.shipments-content__cell_total-time {
  position: sticky;
  width: 100px;
}

.table-yui-kit__cell_time-on-mo,
.table-yui-kit__cell_time-on-assembly,
.table-yui-kit__cell_total-time {
  position: sticky;
}

.shipments-content__cell_total-time,
.shipments-content__cell_time-on-assembly,
.shipments-content__cell_time-on-work {
  background-color: var(--surface-overlay);
}

.shipments-content__th_remain,
.shipments-content__cell_total-time,
.shipments-content:has(:not(.in-modal)) .table-yui-kit__cell_total-time {
  right: 0;
}

.shipments-content__th_complete,
.shipments-content__cell_time-on-assembly,
.shipments-content:has(:not(.in-modal)) .table-yui-kit__cell_time-on-assembly {
  right: 80px;
}

.shipments-content__th_required,
.shipments-content__cell_time-on-work,
.shipments-content:has(:not(.in-modal)) .table-yui-kit__cell_time-on-mo {
  right: 160px;
}

td:is(
    .table-yui-kit__cell_time-on-assembly,
    .table-yui-kit__cell_time-on-mo,
    .table-yui-kit__cell_total-time
  ) {
  background-color: var(--surface-overlay);
}

.table-yui-kit__tr_total {
  position: sticky;
  bottom: 0;
}

.table-yui-kit__tr_total td {
  background-color: var(--surface-overlay);
}

.table-yui-kit__td_result {
  font-size: 16px;
  font-weight: 700;
}

.shipments-table__skeleton {
  min-height: 1lh;
}

.shipments-table__wrapper {
  display: flex;
  justify-content: center;
}

.shipments-content__wrapper {
  display: flex;
  justify-content: center;
}

.table-yui-kit__td,
.shipments-table__td {
  height: 40px;
}
.excel-export-column-selected {
  background-color: var(--table-surface-accent) !important;
}
</style>
