<template>
  <ModalRight
    v-bind="props"
    data-tour-id="ModalAddWaybill-Main"
    width="1720px"
    :class="{ 'modal-add-waybill_loading': state.loader }"
    :data-testid="props.dataTestid"
    :is-error="state.isMainDataFetchError"
    :loader="state.loader"
    @unmount-close="closeModal"
    @unmount-refresh="refreshMainData"
    @unmount-support="startThisTour"
  >
    <template #title> {{ modalLabel }} </template>

    <div :id="`tablebody${state.ass?.id}`">
      <div class="row1" data-testid="ModalAddWaybill-WaybillDetails-Right">
        <div
          class="header-waybill"
          data-testid="ModalAddWaybill-WaybillDetails-WaybillHeader"
        >
          <div data-testid="ModalAddWaybill-WaybillDetails-InfoBlock">
            <h3 data-testid="ModalAddWaybill-WaybillDetails-InfoHeading">
              Информация по {{ informationLabel }}
            </h3>

            <div class="modal-add-waybill__tables">
              <YTable
                class="modal-add-waybill__table"
                data-testid="ModalAddWaybill-WaybillDetails-AssemblyTable"
                :is-error="state.isMainDataFetchError"
                @error-handler="refreshMainData"
              >
                <template #colspan>
                  <col style="width: 140px" />
                  <col style="width: 100%" />
                  <col style="width: 90px" />
                  <col style="width: 110px" />
                  <col style="width: 90px" />
                </template>
                <template #head>
                  <YTableRow
                    data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableHeaderRow"
                  >
                    <YTableTh
                      data-testid="ModalAddWaybill-WaybillDetails-DesignationColumn"
                      data-tour-id="ModalAddWaybill-AssemblyDesignationColumn"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('object.designation')
                      }"
                    >
                      Обозначение
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-WaybillDetails-NameColumn"
                      data-tour-id="ModalAddWaybill-AssemblyNameColumn"
                      :class="{
                        'selected-th': selectedExcelColumns.has('object.name')
                      }"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-WaybillDetails-ShipmentDateColumn"
                      data-tour-id="ModalAddWaybill-AssemblyShipmentDateColumn"
                      :class="{
                        'selected-th': selectedExcelColumns.has(
                          'object.shipmentDate'
                        )
                      }"
                    >
                      Дата плановой отгрузки
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityColumn"
                      data-tour-id="ModalAddWaybill-AssemblyRequiredQuantityColumn"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('object.required')
                      }"
                    >
                      Необходимое кол-во по<br />заказу склада
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityColumn"
                      data-tour-id="ModalAddWaybill-AssemblyCollectedQuantityColumn"
                      :class="{
                        'selected-th':
                          selectedExcelColumns.has('object.collected')
                      }"
                    >
                      Скомплектовано
                    </YTableTh>
                  </YTableRow>
                </template>
                <template #body>
                  <YTableRow
                    data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableRow"
                  >
                    <!-- Обозначение сборки -->
                    <YTableTd
                      data-testid="ModalAddWaybill-WaybillDetails-DesignationCell"
                      :class="{
                        color_red: isMissingShipment(mainShipmentSource)
                      }"
                    >
                      {{
                        state.ass?.cbed?.designation ||
                        state?.product?.designation ||
                        '-'
                      }}
                    </YTableTd>

                    <!-- Наименование сборки -->
                    <YTableTd
                      data-testid="ModalAddWaybill-WaybillDetails-NameCell"
                    >
                      <TableNameCell
                        class="modal-add-waybill__waybill-name-cell"
                        :attention="
                          state.ass?.cbed?.attention || state.product?.attention
                        "
                        :discontinued="
                          state.ass?.cbed?.discontinued ||
                          state.product?.discontinued
                        "
                        :is-link="false"
                        :is-ordered-by-stock-order="mainIsOrderedByStockOrder"
                      >
                        {{ state.ass?.cbed?.name || state.product.name || '-' }}
                      </TableNameCell>
                    </YTableTd>

                    <!-- Дата отгрузки -->
                    <YTableTd
                      class="center"
                      data-testid="ModalAddWaybill-WaybillDetails-ShipmentDateCell"
                    >
                      {{
                        returnFirstDate(
                          state.ass?.shipments || state.shipmentsList || []
                        )
                      }}
                    </YTableTd>

                    <!-- Необходимое кол-во -->
                    <YTableTd
                      class="center"
                      data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityCell"
                    >
                      {{ state?.allKolvoLeftToDo || 0 }}
                    </YTableTd>

                    <!-- Скомплектовано -->
                    <YTableTd
                      class="center"
                      data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"
                      :class="{
                        link: assemblyId
                      }"
                      @click="
                        handleOpenComplectByEntity(
                          mainComplectEntity?.id,
                          mainComplectEntity?.type
                        )
                      "
                    >
                      {{ state?.ass?.collected || 0 }}
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>

              <YTable
                data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTable"
                style="width: 336px"
                :is-error="state.isMainDataFetchError"
                @error-handler="refreshMainData"
              >
                <template #colspan>
                  <col style="width: 136px" />
                  <col />
                </template>
                <template #head>
                  <YTableRow
                    data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTableHeaderRow"
                  >
                    <YTableTh
                      data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityColumn"
                      data-tour-id="ModalAddWaybill-OwnQuantityColumn"
                      style="height: 40px"
                      :class="{
                        'selected-th': selectedExcelColumns.has(
                          'calculation.quantity'
                        )
                      }"
                    >
                      Свое кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-WaybillDetails-CompletionLevelColumn"
                      data-tour-id="ModalAddWaybill-CompletionLevelColumn"
                      style="height: 40px"
                      :class="{
                        'selected-th': selectedExcelColumns.has(
                          'calculation.readiness'
                        )
                      }"
                    >
                      Уровень комплектации
                    </YTableTh>
                  </YTableRow>
                </template>
                <template #body>
                  <YTableRow
                    data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTableRow"
                  >
                    <YTableTd
                      class="counter"
                      data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInputCell"
                      style="height: 45px; padding: 6px 12px"
                    >
                      <YInputNumber
                        v-model="state.myCount"
                        class="minor"
                        data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInput"
                        data-tour-id="ModalAddWaybill-OwnQuantityFilter"
                        size="small"
                        style="width: 74px"
                        is-integer
                        :disabled="props.typeOpen === 'see'"
                        :max="maxMeKol"
                        :min="0"
                      />
                    </YTableTd>
                    <YTableTd class="center" style="height: 45px">
                      <div
                        class="td-flex"
                        :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                      >
                        <YCircularProgress
                          :data-testid="`${props.dataTestid}-CircleProgress`"
                          :percent="complectationReadiness"
                        />
                        {{ complectationReadiness + '%' }}
                      </div>
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>
            </div>
          </div>

          <div class="modal-add-waybill__orders-wrapper">
            <h3></h3>
            <YTable
              class="modal-add-waybill__table"
              data-testid="ModalAddWaybill-ShipmentDetailsTable-Table"
              :is-error="
                state.isStockOrdersFetchError || state.isMainDataFetchError
              "
              @error-handler="refreshStockOrders"
            >
              <template #colspan>
                <col style="width: 26px" />
                <col style="width: 100px" />
                <col style="width: 90px" />
                <col style="width: 180px" />
                <col style="width: 50px" />
              </template>
              <template #head>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TableHeaderRow"
                >
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-SelectColumn"
                    data-tour-id="ModalAddWaybill-ShipmentSelectColumn"
                  />
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-OrderNumberColumn"
                    data-tour-id="ModalAddWaybill-ShipmentOrderNumberColumn"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('orders.numberOrder')
                    }"
                  >
                    № заказа
                  </YTableTh>

                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-PlannedShipmentDateColumn"
                    data-tour-id="ModalAddWaybill-ShipmentPlannedDateColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has(
                        'orders.shipmentDate'
                      )
                    }"
                  >
                    Дата плановой отгрузки
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-CustomerColumn"
                    data-tour-id="ModalAddWaybill-ShipmentCustomerColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('orders.buyer')
                    }"
                  >
                    Заказчик
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-QuantityColumn"
                    data-tour-id="ModalAddWaybill-ShipmentQuantityColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('orders.quantity')
                    }"
                  >
                    Кол-во
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #body>
                <YTableRow
                  v-for="item of state.shipmentsList"
                  :key="item.id"
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TableRow"
                  @click="props.typeOpen !== 'see' && addShipments(item.id)"
                  @dblclick="openShipments(item.id)"
                >
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-SelectCell`"
                  >
                    <div
                      class="center_block checkbox_parent"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}CheckboxParent`"
                      @click.stop
                    >
                      <YCheckbox
                        size="small"
                        :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}CheckboxSelect`"
                        :disabled="!assemblyId || props.typeOpen === 'see'"
                        :model-value="item.id === state.activeShipmentId"
                        @update:model-value="addShipments(item.id)"
                      />
                    </div>
                  </YTableTd>

                  <YTableTd
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-OrderNumberCell`"
                  >
                    {{ item.number_order }}
                  </YTableTd>

                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-PlannedShipmentDateCell`"
                  >
                    {{ getLocalDate(item.date_shipments) || '-' }}
                  </YTableTd>

                  <YTableTd
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-CustomerCell`"
                  >
                    {{ item?.company?.name }}
                  </YTableTd>

                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-QuantityCell`"
                  >
                    {{ item.countPerShipment }}
                  </YTableTd>
                </YTableRow>

                <YTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetRow"
                  @click="props.typeOpen !== 'see' && addShipments(-1)"
                >
                  <YTableTd
                    class="center"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetCheckboxCell"
                  >
                    <div
                      class="center_block checkbox_parent"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetSelectedCheckbox"
                      @click.stop
                    >
                      <YCheckbox
                        data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetCheckbox"
                        size="small"
                        :disabled="!assemblyId || props.typeOpen === 'see'"
                        :model-value="state.activeShipmentId === -1"
                        @update:model-value="addShipments(-1)"
                      />
                    </div>
                  </YTableTd>

                  <YTableTd
                    class="center"
                    colspan="4"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetLabel"
                  >
                    Набор на склад
                  </YTableTd>
                </YTableRow>
                <YTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalRow"
                >
                  <YTableTh
                    class="th-blue"
                    colspan="5"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalQuantityLabel"
                    data-tour-id="ModalAddWaybill-ShipmentTotalQuantityLabel"
                  >
                    Всего: {{ state.allKolvo }}
                  </YTableTh>
                </YTableRow>
                <YTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersHeadingRow"
                >
                  <YTableTh
                    class="th-blue"
                    colspan="5"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersLabel"
                    data-tour-id="ModalAddWaybill-StockOrdersLabel"
                  >
                    Заказы склада
                  </YTableTh>
                </YTableRow>
                <YTableRow
                  v-for="item of state.stockOrders"
                  :key="item.id"
                  :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow-${item.id}`"
                  @click="openScladShipments(item)"
                >
                  <YTableTd class="center">
                    <YCheckbox size="small" disabled />
                  </YTableTd>
                  <YTableTd
                    colspan="1"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-OrderNumberCell`"
                  >
                    №{{ item?.stock_order?.number_order }}
                  </YTableTd>
                  <YTableTd class="center">-</YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-TypeCell`"
                  >
                    {{ 'Склад' }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-RemainingQuantityCell`"
                  >
                    {{ item.count_shipments - item.count_create }}
                  </YTableTd>
                </YTableRow>
                <YTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoRow"
                >
                  <YTableTh
                    class="th-blue"
                    colspan="5"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoLabel"
                    data-tour-id="ModalAddWaybill-StockOrdersTotalLeftToDoLabel"
                  >
                    Всего: {{ state.allKolvoLeftToDo }}
                  </YTableTh>
                </YTableRow>
              </template>
            </YTable>
          </div>
          <div
            class="modal-add-waybill__media"
            data-testid="ModalAddWaybill-MainImgContainer"
          >
            <h3 v-if="state?.documents?.length">Медиа</h3>
            <MediaSlider
              data-testid="ModalAddWaybill-MediaSlider"
              :data="state.documents"
            />

            <div v-if="commentEntity && (state.ass || state.product)">
              <h3 data-testid="ModalAddWaybill-Comment-label">Комментарии:</h3>

              <CommentItemView
                :key="`${commentEntity.type}:${commentEntity.id}`"
                :comment="
                  props.assemblyId ? state.ass?.comment : state.catalogComment
                "
                :entity-id="commentEntity.id"
                :entity-type="commentEntity.type"
                @update-comment="handleUpdateComment"
              />
            </div>
          </div>
        </div>
      </div>
      <div
        v-if="!state.miniLoader"
        class="complectation"
        data-testid="ModalAddWaybill-MiniLoader"
      >
        <h3 data-testid="ModalAddWaybill-Complectation-Header">
          Комплектация
          {{
            state.ass?.type_izd === ActionEntityTypes.cbed
              ? 'Сборочной единицы'
              : 'Изделия'
          }}
        </h3>

        <Accordion
          class="accordion"
          title="Сборки"
          open
          :type="AccordionTypeEnum.minor"
        >
          <div
            class="table-scroll"
            data-testid="ModalAddWaybill-CbedTable-Wrapper"
          >
            <YTable
              class="modal-add-waybill__table"
              data-testid="ModalAddWaybill-CbedTable-Table"
              :is-error="state.isMainDataFetchError"
              @error-handler="refreshMainData"
            >
              <template #colspan>
                <!-- popover -->
                <col style="width: 26px" />

                <!-- № -->
                <col style="width: 26px" />

                <!-- Изображение -->
                <col style="width: 95px" />

                <!-- Обозначение -->
                <col style="width: 140px" />

                <!-- Наименование -->
                <col style="width: 330px" />

                <!-- Кол-во на ед. -->
                <col style="width: 70px" />

                <!-- Потребность -->
                <col style="width: 80px" />

                <!-- Скомплектованные наборы -->
                <col style="width: 80px" />

                <!-- Дефицит по комплектации -->
                <col style="width: 80px" />

                <!-- Потребность по заказам склада -->
                <col style="width: 80px" />

                <!-- Общий дефицит -->
                <col style="width: 80px" />

                <!-- Свободное кол-во -->
                <col style="width: 70px" />

                <!-- Кол-во -->
                <col style="width: 70px" />

                <!-- в наборах -->
                <col style="width: 71px" />

                <!-- Место -->
                <col style="width: 70px" />

                <!-- Статус -->
                <col style="width: 100px" />

                <!-- Заказано -->
                <col style="width: 80px" />
              </template>
              <template #head>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-CbedTable-FirstHeaderRow"
                >
                  <YTableTh
                    data-tour-id="ModalAddWaybill-CbedActionsColumn"
                    rowspan="2"
                  />
                  <YTableTh
                    data-testid="ModalAddWaybill-CbedTable-NumberColumn"
                    data-tour-id="ModalAddWaybill-CbedNumberColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.number')
                    }"
                  >
                    №
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-CbedTable-ImageColumn"
                    data-tour-id="ModalAddWaybill-CbedImageColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.image')
                    }"
                  >
                    Изображение
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-CbedTable-DesignationColumn"
                    data-tour-id="ModalAddWaybill-CbedDesignationColumn"
                    rowspan="2"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('cbeds.designation')
                    }"
                  >
                    Обозначение
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-CbedTable-NameColumn"
                    data-tour-id="ModalAddWaybill-CbedNameColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.name')
                    }"
                  >
                    Наименование
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-CbedTable-QuantityPerUnitColumn"
                    data-tour-id="ModalAddWaybill-CbedQuantityPerUnitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('cbeds.countPerUnit')
                    }"
                  >
                    Кол-во на ед.
                  </YTableTh>
                  <YTableTh
                    class="tooltip"
                    data-testid="ModalAddWaybill-CbedTable-NeedColumn"
                    data-tour-id="ModalAddWaybill-CbedNeedColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.need')
                    }"
                  >
                    Потребность
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-CbedTable-CollectedSetsColumn"
                    data-tour-id="ModalAddWaybill-CbedCollectedSetsColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.collected')
                    }"
                  >
                    Скомплектованные наборы
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-CbedTable-DeficitColumn"
                    data-tour-id="ModalAddWaybill-CbedDeficitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.deficit')
                    }"
                  >
                    Дефицит по комплектации
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-CbedTable-ScladNeedColumn"
                    data-tour-id="ModalAddWaybill-CbedScladNeedColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.demand')
                    }"
                  >
                    Потребность по заказам склада
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-CbedTable-TotalDeficitColumn"
                    data-tour-id="ModalAddWaybill-CbedTotalDeficitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('cbeds.totalDeficit')
                    }"
                  >
                    Общий дефицит
                  </YTableTh>
                  <YTableTh
                    colspan="4"
                    data-testid="ModalAddWaybill-CbedTable-OnScladColumns"
                    data-tour-id="ModalAddWaybill-CbedOnScladColumns"
                  >
                    На складе
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-CbedTable-StatusColumn"
                    data-tour-id="ModalAddWaybill-CbedStatusColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.status')
                    }"
                  >
                    Статус <br />(со склада, деф. сборок)
                  </YTableTh>
                  <YTableTh
                    colspan="1"
                    data-testid="ModalAddWaybill-CbedTable-AssemblyColumns"
                    data-tour-id="ModalAddWaybill-CbedAssemblyColumns"
                  >
                    Сборка
                  </YTableTh>
                </YHeadTableRow>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-CbedTable-SecondHeaderRow"
                >
                  <YTableTh
                    class="th-color-blue border-left"
                    data-testid="ModalAddWaybill-CbedTable-FreeQuantityColumn"
                    data-tour-id="ModalAddWaybill-CbedFreeQuantityColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.free')
                    }"
                  >
                    Свободное кол-во
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-CbedTable-QuantityColumn"
                    data-tour-id="ModalAddWaybill-CbedQuantityColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.quantity')
                    }"
                  >
                    Кол-во
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-CbedTable-InKitsColumn"
                    data-tour-id="ModalAddWaybill-CbedInKitsColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.inKits')
                    }"
                  >
                    В наборах
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-CbedTable-LocationColumn"
                    data-tour-id="ModalAddWaybill-CbedLocationColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.place')
                    }"
                  >
                    Место
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-CbedTable-OrderedColumn"
                    data-tour-id="ModalAddWaybill-CbedOrderedColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('cbeds.ordered')
                    }"
                  >
                    Заказано
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #body>
                <YTableRow
                  v-for="(cbed, inx) in state.cbed"
                  :key="cbed.id"
                  class="td-row modal-add-waybill__table-row_stretch"
                  :data-testid="`ModalAddWaybill-CbedTable-TableRow-${cbed.id}`"
                  @dblclick="handleDoubleClickToWaybill(cbed)"
                >
                  <!-- popover -->
                  <YTableTd
                    class="p-5"
                    @click.stop="togglePopover(`cbed${cbed.id}`)"
                  >
                    <ActionPopover
                      tooltip="Документы, примечание и др."
                      :data-testid="`${props.dataTestid}-Popover${cbed.id}`"
                      :is-show="state.openPopoverId === `cbed${cbed.id}`"
                      :options="[
                        {
                          value: 'Документы',
                          function: () =>
                            openDocuments(cbed.id, ActionEntityTypes.cbed)
                        },
                        {
                          value: 'Примечание',
                          function: () => openDescription(cbed.description)
                        },
                        {
                          value: 'Список заказов',
                          permission: ORDERS_LIST_VIEW_POLICY,
                          function: () => returnShipmentsDateModal(cbed)
                        }
                      ]"
                      @close="() => (state.openPopoverId = null)"
                    />
                  </YTableTd>

                  <!-- № -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NumberCell`"
                  >
                    {{ Number(inx) + 1 }}
                  </YTableTd>

                  <!-- Изображение -->
                  <YTableTd
                    class="center img_preload"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ImageCell`"
                  >
                    <TableImage
                      class="img_preload"
                      :ava-alt="cbed?.name"
                      :ava-path="cbed?.ava_path"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-Image`"
                    />
                  </YTableTd>

                  <!-- Обозначение -->
                  <YTableTd
                    class="left"
                    :class="{
                      color_red: isMissingActualShipment(cbed)
                    }"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DesignationCell`"
                  >
                    {{ cbed.designation }}
                  </YTableTd>

                  <!-- Наименование -->
                  <YTableTd
                    v-permission-disabled="
                      getCatalogEntityViewPermission(ActionEntityTypes.cbed)
                    "
                    class="link left modal-add-waybill__name modal-add-waybill__td_name"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NameCell`"
                    @click.stop="openCbed(cbed)"
                  >
                    <TableNameCell
                      :attention="cbed?.attention"
                      :description="cbed?.description"
                      :discontinued="cbed?.discontinued"
                      :footer-data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NameFooter`"
                      :is-ordered-by-stock-order="
                        getCbedIsOrderedByStockOrder(cbed)
                      "
                      :is-show-readness="true"
                      :operations="getCbedOperations(cbed)"
                      :readness="getCbedReadiness(cbed)"
                      @unmount-click-operation="openOperationPathAssembly(cbed)"
                    >
                      {{ cbed.name }}
                    </TableNameCell>
                  </YTableTd>

                  <!-- Кол-во на ед. -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-QuantityPerUnitCell`"
                  >
                    {{ cbed.kolForIzd }}
                  </YTableTd>

                  <!-- Потребность -->

                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NeedCell`"
                  >
                    {{ cbed.kolForIzd * state.myCount }}
                  </YTableTd>

                  <!-- Скомплектованные наборы -->
                  <YTableTd
                    class="center link"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CollectedSetsCell`"
                    @click="
                      handleOpenComplectByEntity(cbed.id, Neo4jEntityTypes.cbed)
                    "
                  >
                    {{ cbed?.assemble?.collected || 0 }}
                  </YTableTd>

                  <!-- Дефицит по комплектации -->
                  <YTableTd
                    v-number-colored
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DeficitCell`"
                  >
                    {{
                      returnDeficit(
                        cbed.kolForIzd * state.myCount,
                        moreMinusNum(cbed.quantity - cbed.in_kit)
                      )
                    }}
                  </YTableTd>

                  <!-- Потребность по заказам склада -->
                  <YTableTd
                    class="center"
                    :class="{
                      deficit: cbed.deficit_by_sclad < 0
                    }"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ScladNeedCell`"
                    @click="
                      openNeedsShipmentsToSclad(cbed, ActionEntityTypes.cbed)
                    "
                  >
                    <span
                      class="link"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ScladNeedLink`"
                      >{{ cbed.deficit_by_sclad }}</span
                    >
                  </YTableTd>

                  <!-- Общий дефицит -->
                  <YTableTd
                    v-number-colored
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-TotalDeficitCell`"
                  >
                    {{ cbed.deficit }}
                  </YTableTd>

                  <!-- Свободное кол-во -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-FreeQuantityCell`"
                  >
                    {{ moreMinusNum(cbed.quantity - cbed.in_kit) }}
                  </YTableTd>

                  <!-- Кол-во -->
                  <YTableTd
                    class="center link"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-QuantityCell`"
                    @click="
                      () => {
                        openRevisionModal(cbed.id, RevisionEntityTypes.cbed);
                      }
                    "
                  >
                    {{ cbed.quantity }}
                  </YTableTd>

                  <!-- В наборах -->
                  <YTableTd
                    class="center link"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-InKitsCell`"
                    @click="
                      handleOpenComplect(
                        props.assemblyId,
                        cbed.id,
                        Neo4jEntityTypes.cbed
                      )
                    "
                  >
                    {{ cbed.in_kit }}
                  </YTableTd>

                  <!-- Место -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-LocationCell`"
                  >
                    -
                  </YTableTd>

                  <!-- Статус -->
                  <YTableTd
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-StatusCell`"
                  >
                    <div class="modal-add-waybill__wrapper">
                      <YBadges
                        v-if="cbed.production_ordered"
                        type="green"
                        disabled
                        readonly
                        :text="trueStatus()"
                      />

                      <YBadges
                        v-else
                        type="orange"
                        disabled
                        readonly
                        :text="falseStatus()"
                      />
                    </div>
                  </YTableTd>

                  <!-- Заказано -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-OrderedCell`"
                  >
                    {{ cbed.production_ordered }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
        </Accordion>

        <Accordion
          class="accordion"
          title="Детали"
          open
          :type="AccordionTypeEnum.minor"
        >
          <div
            class="table-scroll"
            data-testid="ModalAddWaybill-CbedTable-Wrapper"
          >
            <YTable
              class="modal-add-waybill__table"
              data-testid="ModalAddWaybill-DetailsTable-Table"
              :is-error="state.isMainDataFetchError"
              @error-handler="refreshMainData"
            >
              <template #colspan>
                <!-- Popover -->
                <col style="width: 26px" />

                <!-- № -->
                <col style="width: 26px" />

                <!-- Изображение -->
                <col style="width: 95px" />

                <!-- Обозначение -->
                <col style="width: 140px" />

                <!-- Наименование -->
                <col style="width: 180px" />

                <!-- Кол-во на ед. -->
                <col style="width: 70px" />

                <!-- Параметры заготовки -->
                <col style="width: 130px" />

                <!-- Материал -->
                <col style="width: 100px" />

                <!-- Потребность -->
                <col style="width: 80px" />

                <!-- Дефицит по комплектации -->
                <col style="width: 80px" />

                <!-- Потребность по заказам склада -->
                <col style="width: 80px" />

                <!-- Общий дефицит -->
                <col style="width: 80px" />

                <!-- Свободное кол-во -->
                <col style="width: 70px" />

                <!-- Кол-во -->
                <col style="width: 70px" />

                <!-- В наборах -->
                <col style="width: 71px" />

                <!-- Место -->
                <col style="width: 70px" />

                <!-- Статус -->
                <col style="width: 100px" />

                <!-- Заказано -->
                <col style="width: 80px" />
              </template>

              <template #head>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-DetailsTable-FirstHeaderRow"
                >
                  <YTableTh
                    data-tour-id="ModalAddWaybill-DetailsActionsColumn"
                    rowspan="2"
                  />
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-NumberColumn"
                    data-tour-id="ModalAddWaybill-DetailsNumberColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.number')
                    }"
                  >
                    №
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-ImageColumn"
                    data-tour-id="ModalAddWaybill-DetailsImageColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.image')
                    }"
                  >
                    Изображение
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-DesignationColumn"
                    data-tour-id="ModalAddWaybill-DetailsDesignationColumn"
                    rowspan="2"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('detals.designation')
                    }"
                  >
                    Обозначение
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-NameColumn"
                    data-tour-id="ModalAddWaybill-DetailsNameColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.name')
                    }"
                  >
                    Наименование
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-QuantityPerUnitColumn"
                    data-tour-id="ModalAddWaybill-DetailsQuantityPerUnitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has(
                        'detals.countPerUnit'
                      )
                    }"
                  >
                    Кол-во на ед.
                  </YTableTh>
                  <YTableTh
                    class="th_showZagParam"
                    data-testid="ModalAddWaybill-DetailsTable-ZagParamColumn"
                    data-tour-id="ModalAddWaybill-DetailsZagParamColumn"
                    rowspan="2"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('detals.parameters')
                    }"
                  >
                    Параметры заготовки
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-MaterialColumn"
                    data-tour-id="ModalAddWaybill-DetailsMaterialColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.material')
                    }"
                  >
                    Материал
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-NeedColumn"
                    data-tour-id="ModalAddWaybill-DetailsNeedColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.need')
                    }"
                  >
                    Потребность
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-DeficitColumn"
                    data-tour-id="ModalAddWaybill-DetailsDeficitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.deficit')
                    }"
                  >
                    Дефицит по комплектации
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-ScladNeedColumn"
                    data-tour-id="ModalAddWaybill-DetailsScladNeedColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.demand')
                    }"
                  >
                    Потребность по заказам склада
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-TotalDeficitColumn"
                    data-tour-id="ModalAddWaybill-DetailsTotalDeficitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has(
                        'detals.totalDeficit'
                      )
                    }"
                  >
                    Общий дефицит
                  </YTableTh>
                  <YTableTh
                    colspan="4"
                    data-testid="ModalAddWaybill-DetailsTable-OnScladColumns"
                    data-tour-id="ModalAddWaybill-DetailsOnScladColumns"
                  >
                    На складе
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-DetailsTable-StatusColumn"
                    data-tour-id="ModalAddWaybill-DetailsStatusColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.status')
                    }"
                  >
                    Статус <br />(со склада, деф. деталей)
                  </YTableTh>
                  <YTableTh
                    colspan="1"
                    data-testid="ModalAddWaybill-DetailsTable-MetalworkColumns"
                    data-tour-id="ModalAddWaybill-DetailsMetalworkColumns"
                  >
                    Металлообработка
                  </YTableTh>
                </YHeadTableRow>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-DetailsTable-SecondHeaderRow"
                >
                  <YTableTh
                    class="th-color-blue border-left"
                    data-testid="ModalAddWaybill-DetailsTable-FreeQuantityColumn"
                    data-tour-id="ModalAddWaybill-DetailsFreeQuantityColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.free')
                    }"
                  >
                    Свободное кол-во
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-DetailsTable-QuantityColumn"
                    data-tour-id="ModalAddWaybill-DetailsQuantityColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.quantity')
                    }"
                  >
                    Кол-во
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-DetailsTable-InKitsColumn"
                    data-tour-id="ModalAddWaybill-DetailsInKitsColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.inKits')
                    }"
                  >
                    В наборах
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-DetailsTable-LocationColumn"
                    data-tour-id="ModalAddWaybill-DetailsLocationColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.place')
                    }"
                  >
                    Место
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-DetailsTable-OrderedColumn"
                    data-tour-id="ModalAddWaybill-DetailsOrderedColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('detals.ordered')
                    }"
                  >
                    Заказано
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #body>
                <YTableRow
                  v-for="(det, inx) of state.detal"
                  :key="det"
                  class="td-row modal-add-waybill__table-row_stretch"
                  :data-testid="`ModalAddWaybill-DetailsTable-TableRow-${det.id}`"
                >
                  <!-- popover -->
                  <YTableTd @click.stop="togglePopover(`det${det.id}`)">
                    <ActionPopover
                      tooltip="Документы, примечание и др."
                      :data-testid="`${props.dataTestid}-Popover${det.id}`"
                      :is-show="state.openPopoverId === `det${det.id}`"
                      :options="[
                        {
                          value: 'Документы',
                          function: () =>
                            openDocuments(det.id, ActionEntityTypes.detal)
                        },
                        {
                          value: 'Примечание',
                          function: () => openDescription(det.description)
                        },
                        {
                          value: 'Список заказов',
                          permission: ORDERS_LIST_VIEW_POLICY,
                          function: () =>
                            returnShipmentsDateModal(det, EntityTypes.detal)
                        }
                      ]"
                      @close="() => (state.openPopoverId = null)"
                    />
                  </YTableTd>

                  <!-- № -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NumberCell`"
                  >
                    {{ Number(inx) + 1 }}
                  </YTableTd>

                  <!-- Изображение -->
                  <YTableTd
                    class="center img_preload"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ImageCell`"
                  >
                    <TableImage
                      class="img_preload"
                      :ava-alt="det?.name"
                      :ava-path="det.ava_path"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-Image`"
                    />
                  </YTableTd>

                  <!-- Обозначение -->
                  <YTableTd
                    class="left"
                    :class="{
                      color_red: isMissingActualShipment(det)
                    }"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DesignationCell`"
                  >
                    {{ det.designation }}
                  </YTableTd>

                  <!-- Наименование -->
                  <YTableTd
                    v-permission-disabled="
                      getCatalogEntityViewPermission(ActionEntityTypes.detal)
                    "
                    class="link left modal-add-waybill__td_name"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NameCell`"
                    @click.stop="openDetal(det)"
                  >
                    <TableNameCell
                      :attention="det.attention"
                      :description="det.description"
                      :discontinued="det.discontinued"
                      :footer-data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NameFooter`"
                      :is-ordered-by-stock-order="
                        getDetalIsOrderedByStockOrder(det)
                      "
                      :is-show-readness="true"
                      :operations="getDetalOperations(det)"
                      :readness="getDetalReadiness(det)"
                      @unmount-click-operation="openOperationPathMetall(det)"
                    >
                      {{ det.name }}
                    </TableNameCell>
                  </YTableTd>

                  <!-- Кол-во на едю -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-QuantityPerUnitCell`"
                  >
                    {{ det.kolForIzd }}
                  </YTableTd>

                  <!-- Параметры заготовки -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ZagParamCell`"
                  >
                    <TableZag
                      data-testid="ModalAddWaybill-DetailsTable-RowZagParamTable"
                      :characteristics="det?.workpiece_characterization"
                    />
                  </YTableTd>

                  <!-- Материал -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-MaterialCell`"
                  >
                    {{ det.mat_za_obj?.name || 'Нет заготовки' }}
                  </YTableTd>

                  <!-- Потребность -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NeedCell`"
                  >
                    {{ det.kolForIzd * state.myCount }}
                  </YTableTd>

                  <!-- Дефицит по комплектации -->
                  <YTableTd
                    v-number-colored
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DeficitCell`"
                  >
                    {{
                      returnDeficit(
                        det.kolForIzd * state.myCount,
                        moreMinusNum(det.quantity - det.in_kit)
                      )
                    }}
                  </YTableTd>

                  <!-- Потребность по заказам склада -->
                  <YTableTd
                    class="center link"
                    :class="{
                      deficit: det.deficit_by_sclad < 0
                    }"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ScladNeedCell`"
                    @click="
                      openNeedsShipmentsToSclad(det, ActionEntityTypes.detal)
                    "
                  >
                    {{ det.deficit_by_sclad }}
                  </YTableTd>

                  <!-- Общий дефицит -->
                  <YTableTd
                    v-number-colored
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-TotalDeficitCell`"
                  >
                    {{ det.deficit }}
                  </YTableTd>

                  <!-- Свободное кол-во -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-FreeQuantityCell`"
                  >
                    {{ moreMinusNum(det.quantity - det.in_kit) }}
                  </YTableTd>

                  <!-- Кол-во -->
                  <YTableTd
                    class="center link"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-QuantityCell`"
                    @click="
                      () => {
                        openRevisionModal(det.id, RevisionEntityTypes.detal);
                      }
                    "
                  >
                    {{ det.quantity }}
                  </YTableTd>

                  <!-- В наборах -->
                  <YTableTd
                    class="center link"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-InKitsCell`"
                    @click="
                      handleOpenComplect(0, det.id, Neo4jEntityTypes.detal)
                    "
                  >
                    {{ det.in_kit }}
                  </YTableTd>

                  <!-- Место -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-LocationCell`"
                  >
                    {{ '-' }}
                  </YTableTd>

                  <!-- Статус со склада -->
                  <YTableTd
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-StatusCell`"
                  >
                    <div class="modal-add-waybill__wrapper">
                      <YBadges
                        v-if="det.production_ordered"
                        type="green"
                        disabled
                        readonly
                        :text="trueStatus()"
                      />
                      <YBadges
                        v-else
                        type="orange"
                        disabled
                        readonly
                        :text="falseStatus()"
                      />
                    </div>
                  </YTableTd>

                  <!-- Заказано -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-OrderedCell`"
                  >
                    {{ det.production_ordered }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
        </Accordion>

        <Accordion
          class="accordion"
          title="Покупные детали"
          open
          :type="AccordionTypeEnum.minor"
        >
          <div
            class="table-scroll"
            data-testid="ModalAddWaybill-CbedTable-Wrapper"
          >
            <YTable
              class="modal-add-waybill__table"
              data-testid="ModalAddWaybill-PurchasedDetailsTable-Table"
              :is-error="state.isMainDataFetchError"
              @error-handler="refreshMainData"
            >
              <template #colspan>
                <!-- popover -->
                <col style="width: 26px" />

                <!-- № -->
                <col style="width: 40px" />

                <!-- Наименование -->
                <col style="width: Max(400px, 100%)" />

                <!-- Кол-во на ед. -->
                <col style="width: 70px" />

                <!-- ЕИ -->
                <col style="width: 50px" />

                <!-- Потребность -->
                <col style="width: 80px" />

                <!-- Дефицит по комплектации -->
                <col style="width: 80px" />

                <!-- Потребность по заказам склада -->
                <col style="width: 80px" />

                <!-- Общий дефицит -->
                <col style="width: 80px" />

                <!-- свободное кол-во -->
                <col style="width: 70px" />

                <!-- Кол-во -->
                <col style="width: 70px" />

                <!-- Место -->
                <col style="width: 70px" />

                <!-- Статус -->
                <col style="width: 100px" />

                <!-- Заказано кол-во -->
                <col style="width: 80px" />

                <!-- Планируемая дата прихода -->
                <col style="width: 80px" />

                <!-- Заказы поставщиков -->
                <col style="width: 80px" />
              </template>
              <template #head>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-PurchasedDetailsTable-FirstHeaderRow"
                >
                  <YTableTh
                    data-tour-id="ModalAddWaybill-PurchasedDetailsActionsColumn"
                    rowspan="2"
                  />
                  <YTableTh
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-NumberColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsNumberColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.number')
                    }"
                  >
                    №
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-NameColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsNameColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.name')
                    }"
                  >
                    Наименование
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-QuantityPerUnitColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsQuantityPerUnitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has(
                        'bought.countPerUnit'
                      )
                    }"
                  >
                    Кол-во на ед.
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-MeasureNameColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsMeasureNameColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.unit')
                    }"
                  >
                    ЕИ
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-NeedColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsNeedColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.need')
                    }"
                  >
                    Потребность
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-DeficitColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsDeficitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.deficit')
                    }"
                  >
                    Дефицит по комплектации
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-ScladNeedColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsScladNeedColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.demand')
                    }"
                  >
                    Потребность по заказам склада
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-TotalDeficitColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsTotalDeficitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has(
                        'bought.totalDeficit'
                      )
                    }"
                  >
                    Общий дефицит
                  </YTableTh>
                  <YTableTh
                    colspan="3"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-OnScladColumns"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsOnScladColumns"
                  >
                    На складе
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-StatusColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsStatusColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.status')
                    }"
                  >
                    Статус <br />(со склада, деф. сборок)
                  </YTableTh>
                  <YTableTh
                    colspan="3"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-SupplierOrdersColumns"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsSupplierOrdersColumns"
                  >
                    Заказано у поставщиков
                  </YTableTh>
                </YHeadTableRow>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-PurchasedDetailsTable-SecondHeaderRow"
                >
                  <YTableTh
                    class="th-color-blue border-left"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-FreeQuantityColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsFreeQuantityColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.free')
                    }"
                  >
                    Свободное кол-во
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-QuantityColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsQuantityColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.quantity')
                    }"
                  >
                    Кол-во
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-LocationColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsLocationColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.place')
                    }"
                  >
                    Место
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-OrderedQuantityColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsOrderedQuantityColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('bought.ordered')
                    }"
                  >
                    Заказано кол-во
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-PlannedArrivalDateColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsPlannedArrivalDateColumn"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('bought.plannedDate')
                    }"
                  >
                    Планируемая дата прихода
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-SupplierOrdersColumn"
                    data-tour-id="ModalAddWaybill-PurchasedDetailsSupplierOrdersColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has(
                        'bought.supplierOrders'
                      )
                    }"
                  >
                    Заказы поставщиков
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #body>
                <YTableRow
                  v-for="(mat, inx) of state.materialPok"
                  :key="mat"
                  class="td-row"
                  :data-testid="`ModalAddWaybill-PurchasedmatailsTable-TableRow-${mat.id}`"
                >
                  <!-- popover -->
                  <YTableTd @click.stop="togglePopover(`materialPok${mat.id}`)">
                    <div class="modal-add-waybill__wrapper">
                      <ActionPopover
                        tooltip="Документы и примечание"
                        :data-testid="`${props.dataTestid}-Popover${mat.id}`"
                        :is-show="
                          state.openPopoverId === `materialPok${mat.id}`
                        "
                        :options="[
                          {
                            value: 'Документы',
                            function: () =>
                              openDocuments(mat.id, ActionEntityTypes.material)
                          },
                          {
                            value: 'Примечание',
                            function: () => openDescription(mat.description)
                          },
                          {
                            value: 'Список заказов',
                            permission: ORDERS_LIST_VIEW_POLICY,
                            function: () =>
                              returnShipmentsDateModal(
                                mat,
                                EntityTypes.material
                              )
                          }
                        ]"
                        @close="() => (state.openPopoverId = null)"
                      />
                    </div>
                  </YTableTd>

                  <!-- № -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NumberCell`"
                  >
                    {{ Number(inx) + 1 }}
                  </YTableTd>

                  <!-- Наименование -->
                  <YTableTd
                    v-permission-disabled="
                      getCatalogEntityViewPermission(ActionEntityTypes.material)
                    "
                    class="link left"
                    :class="{
                      color_red: isMissingActualShipment(mat)
                    }"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NameCell`"
                    @click.stop="openMaterial(mat.id)"
                  >
                    {{ mat.name }}
                  </YTableTd>

                  <!-- Кол-во на ед. -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-QuantityPerUnitCell`"
                  >
                    {{ getMaterialQuantityPerUnitLabel(mat) }}
                  </YTableTd>

                  <!-- ЕИ -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-MeasureNameCell`"
                  >
                    {{ getMaterialMeasureName(mat) }}
                  </YTableTd>

                  <!-- Потребность -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NeedCell`"
                  >
                    {{ getMaterialNeedLabel(mat) }}
                  </YTableTd>

                  <!-- Дефицит по комплектации -->
                  <YTableTd
                    v-number-colored="
                      getMaterialComplectationDeficitData(mat)
                        .deficitByStockQuantity
                    "
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-DeficitCell`"
                  >
                    {{ getMaterialComplectationDeficit(mat) }}
                  </YTableTd>

                  <!-- Потребность по заказам склада -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-ScladNeedCell`"
                  >
                    {{ mat.deficit_by_sclad }}
                  </YTableTd>

                  <!-- Общий дефицит -->
                  <YTableTd
                    v-number-colored
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-TotalDeficitCell`"
                  >
                    {{ mat.deficit }}
                  </YTableTd>

                  <!-- Свободное кол-во -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-FreeQuantityCell`"
                  >
                    {{ getMaterialAvailableStockQuantity(mat) }}
                  </YTableTd>

                  <!-- Кол-во -->
                  <YTableTd
                    class="center link"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-QuantityCell`"
                    @click="
                      () => {
                        openRevisionModal(mat.id, RevisionEntityTypes.material);
                      }
                    "
                  >
                    {{ mat.quantity }}
                  </YTableTd>

                  <!-- Место -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-LocationCell`"
                  >
                    {{ '-' }}
                  </YTableTd>

                  <!-- Статус -->
                  <YTableTd
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-StatusCell`"
                  >
                    <YBadges
                      v-if="mat.delivery_ordered"
                      type="green"
                      disabled
                      readonly
                      :text="trueStatus()"
                    />

                    <YBadges
                      v-else
                      type="orange"
                      disabled
                      readonly
                      :text="falseStatus()"
                    />
                  </YTableTd>

                  <!-- Заказано кол-во -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-OrderedQuantityCell`"
                  >
                    {{ mat.delivery_ordered }}
                  </YTableTd>

                  <!-- Планируемая дата прихода -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-PlannedDeliveryDateCell`"
                  >
                    {{ getMaterialPlannedDeliveryDateLabel(mat) }}
                  </YTableTd>

                  <!-- Заказы поставщиков -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-SupplierOrdersCell`"
                  >
                    {{ '-' }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
        </Accordion>

        <Accordion
          class="accordion"
          title="Материалы"
          open
          :type="AccordionTypeEnum.minor"
        >
          <div
            class="table-scroll"
            data-testid="ModalAddWaybill-CbedTable-Wrapper"
          >
            <YTable
              class="modal-add-waybill__table"
              data-testid="ModalAddWaybill-MaterialsTable-Table"
              :is-error="state.isMainDataFetchError"
              @error-handler="refreshMainData"
            >
              <template #colspan>
                <!-- popover -->
                <col style="width: 26px" />

                <!-- № -->
                <col style="width: 26px" />

                <!-- Наименование -->
                <col style="width: Max(400px, 100%)" />

                <!-- Кол-во на ед. -->
                <col style="width: 70px" />

                <!-- ЕИ -->
                <col style="width: 50px" />

                <!-- Потребность -->
                <col style="width: 80px" />

                <!-- Дефицит по комплектации -->
                <col style="width: 80px" />

                <!-- Потребность по заказам склада -->
                <col style="width: 80px" />

                <!-- Общий дефицит -->
                <col style="width: 80px" />

                <!-- Свободное кол-во -->
                <col style="width: 70px" />

                <!-- Кол-во -->
                <col style="width: 70px" />

                <!-- Место -->
                <col style="width: 70px" />

                <!-- Статус -->
                <col style="width: 100px" />

                <!-- Заказано кол-во -->
                <col style="width: 80px" />

                <!-- Планируемая дата прихода -->
                <col style="width: 80px" />

                <!-- Заказы поставщиков -->
                <col style="width: 80px" />
              </template>
              <template #head>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-MaterialsTable-FirstHeaderRow"
                >
                  <YTableTh
                    data-tour-id="ModalAddWaybill-MaterialsActionsColumn"
                    rowspan="2"
                  />
                  <YTableTh
                    data-testid="ModalAddWaybill-MaterialsTable-NumberColumn"
                    data-tour-id="ModalAddWaybill-MaterialsNumberColumn"
                    rowspan="2"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('materials.number')
                    }"
                  >
                    №
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-MaterialsTable-NameColumn"
                    data-tour-id="ModalAddWaybill-MaterialsNameColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('materials.name')
                    }"
                  >
                    Наименование
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-MaterialsTable-QuantityPerUnitColumn"
                    data-tour-id="ModalAddWaybill-MaterialsQuantityPerUnitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has(
                        'materials.countPerUnit'
                      )
                    }"
                  >
                    Кол-во на ед.
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-MaterialsTable-MeasureNameColumn"
                    data-tour-id="ModalAddWaybill-MaterialsMeasureNameColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('materials.unit')
                    }"
                  >
                    ЕИ
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-MaterialsTable-NeedColumn"
                    data-tour-id="ModalAddWaybill-MaterialsNeedColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has('materials.need')
                    }"
                  >
                    Потребность
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-MaterialsTable-DeficitColumn"
                    data-tour-id="ModalAddWaybill-MaterialsDeficitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('materials.deficit')
                    }"
                  >
                    Дефицит по комплектации
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-MaterialsTable-ScladNeedColumn"
                    data-tour-id="ModalAddWaybill-MaterialsScladNeedColumn"
                    rowspan="2"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('materials.demand')
                    }"
                  >
                    Потребность по заказам склада
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-MaterialsTable-TotalDeficitColumn"
                    data-tour-id="ModalAddWaybill-MaterialsTotalDeficitColumn"
                    rowspan="2"
                    :class="{
                      'selected-th': selectedExcelColumns.has(
                        'materials.totalDeficit'
                      )
                    }"
                  >
                    Общий дефицит
                  </YTableTh>
                  <YTableTh
                    colspan="3"
                    data-testid="ModalAddWaybill-MaterialsTable-OnScladColumns"
                    data-tour-id="ModalAddWaybill-MaterialsOnScladColumns"
                  >
                    На складе
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-MaterialsTable-StatusColumn"
                    data-tour-id="ModalAddWaybill-MaterialsStatusColumn"
                    rowspan="2"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('materials.status')
                    }"
                  >
                    Статус <br />(со склада, деф. сборок)
                  </YTableTh>
                  <YTableTh
                    colspan="3"
                    data-testid="ModalAddWaybill-MaterialsTable-SupplierOrdersColumns"
                    data-tour-id="ModalAddWaybill-MaterialsSupplierOrdersColumns"
                  >
                    Заказано у поставщиков
                  </YTableTh>
                </YHeadTableRow>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-MaterialsTable-SecondHeaderRow"
                >
                  <YTableTh
                    class="th-color-blue border-left"
                    data-testid="ModalAddWaybill-MaterialsTable-FreeQuantityColumn"
                    data-tour-id="ModalAddWaybill-MaterialsFreeQuantityColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('materials.free')
                    }"
                  >
                    Свободное кол-во
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-MaterialsTable-QuantityColumn"
                    data-tour-id="ModalAddWaybill-MaterialsQuantityColumn"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('materials.quantity')
                    }"
                  >
                    Кол-во
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-MaterialsTable-LocationColumn"
                    data-tour-id="ModalAddWaybill-MaterialsLocationColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has('materials.place')
                    }"
                  >
                    Место
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-MaterialsTable-OrderedQuantityColumn"
                    data-tour-id="ModalAddWaybill-MaterialsOrderedQuantityColumn"
                    :class="{
                      'selected-th':
                        selectedExcelColumns.has('materials.ordered')
                    }"
                  >
                    Заказано кол-во
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-MaterialsTable-PlannedArrivalDateColumn"
                    data-tour-id="ModalAddWaybill-MaterialsPlannedArrivalDateColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has(
                        'materials.plannedDate'
                      )
                    }"
                  >
                    Планируемая дата прихода
                  </YTableTh>
                  <YTableTh
                    class="th-color-blue"
                    data-testid="ModalAddWaybill-MaterialsTable-SupplierOrdersColumn"
                    data-tour-id="ModalAddWaybill-MaterialsSupplierOrdersColumn"
                    :class="{
                      'selected-th': selectedExcelColumns.has(
                        'materials.supplierOrders'
                      )
                    }"
                  >
                    Заказы поставщиков
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #body>
                <YTableRow
                  v-for="(mat, inx) of state.material"
                  :key="mat"
                  class="td-row"
                  :data-testid="`ModalAddWaybill-MaterialsTable-TableRow-${mat.id}`"
                >
                  <!-- popover -->
                  <YTableTd @click.stop="togglePopover(`mat${mat.id}`)">
                    <div class="modal-add-waybill__wrapper">
                      <ActionPopover
                        tooltip="Документы и примечание"
                        :data-testid="`${props.dataTestid}-Popover${mat.id}`"
                        :is-show="state.openPopoverId === `mat${mat.id}`"
                        :options="[
                          {
                            value: 'Документы',
                            function: () =>
                              openDocuments(mat.id, ActionEntityTypes.material)
                          },
                          {
                            value: 'Примечание',
                            function: () => openDescription(mat.description)
                          },
                          {
                            value: 'Список заказов',
                            permission: ORDERS_LIST_VIEW_POLICY,
                            function: () =>
                              returnShipmentsDateModal(
                                mat,
                                EntityTypes.material
                              )
                          }
                        ]"
                        @close="() => (state.openPopoverId = null)"
                      />
                    </div>
                  </YTableTd>

                  <!-- № -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NumberCell`"
                  >
                    {{ Number(inx) + 1 }}
                  </YTableTd>

                  <!-- Наименование -->
                  <YTableTd
                    v-permission-disabled="
                      getCatalogEntityViewPermission(ActionEntityTypes.material)
                    "
                    class="link left"
                    :class="{
                      color_red: isMissingActualShipment(mat)
                    }"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NameCell`"
                    @click.stop="openMaterial(mat.id)"
                  >
                    {{ mat.name }}
                  </YTableTd>

                  <!-- Кол-во на ед. -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-QuantityPerUnitCell`"
                  >
                    {{ getMaterialQuantityPerUnitLabel(mat) }}
                  </YTableTd>

                  <!-- ЕИ -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-MeasureNameCell`"
                  >
                    {{ getMaterialMeasureName(mat) }}
                  </YTableTd>

                  <!-- Потребность -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NeedCell`"
                  >
                    {{ getMaterialNeedLabel(mat) }}
                  </YTableTd>

                  <!-- Дефицит по комплектации -->
                  <YTableTd
                    v-number-colored="
                      getMaterialComplectationDeficitData(mat)
                        .deficitByStockQuantity
                    "
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-DeficitCell`"
                  >
                    {{ getMaterialComplectationDeficit(mat) }}
                  </YTableTd>

                  <!-- Потребность по заказам покупателя -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-ScladNeedCell`"
                  >
                    {{ mat.deficit_by_sclad }}
                  </YTableTd>

                  <!-- Общий дефицит -->
                  <YTableTd
                    v-number-colored
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-TotalDeficitCell`"
                  >
                    {{ mat.deficit }}
                  </YTableTd>

                  <!-- Свободное кол-во -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-FreeQuantityCell`"
                  >
                    {{ getMaterialAvailableStockQuantity(mat) }}
                  </YTableTd>

                  <!-- Кол-во -->
                  <YTableTd
                    class="center link"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-QuantityCell`"
                    @click="
                      () => {
                        openRevisionModal(mat.id, RevisionEntityTypes.material);
                      }
                    "
                  >
                    {{ mat.quantity }}
                  </YTableTd>

                  <!-- Место -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-LocationCell`"
                  >
                    {{ '-' }}
                  </YTableTd>

                  <!-- Статус -->
                  <YTableTd
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-StatusCell`"
                  >
                    <YBadges
                      v-if="mat.delivery_ordered"
                      type="green"
                      disabled
                      readonly
                      :text="trueStatus()"
                    />

                    <YBadges
                      v-else
                      type="orange"
                      disabled
                      readonly
                      :text="falseStatus()"
                    />
                  </YTableTd>

                  <!-- Заказано кол-во -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-OrderedQuantityCell`"
                  >
                    {{ mat.delivery_ordered }}
                  </YTableTd>

                  <!-- Планируемая дата прихода -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-PlannedDeliveryDateCell`"
                  >
                    {{ getMaterialPlannedDeliveryDateLabel(mat) }}
                  </YTableTd>

                  <!-- Заказы поставщиков -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-SupplierOrdersCell`"
                  >
                    {{ '-' }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
        </Accordion>
      </div>

      <MiniLoader
        v-else
        data-testid="ModalAddWaybill-ControlButtons-MiniLoader"
      />
    </div>

    <template v-if="!state.miniLoader && !state.loader" #bottom>
      <div
        id="btnelement"
        class="action-buttons"
        data-testid="ModalAddWaybill-ControlButtons-Container"
      >
        <div></div>

        <div>
          <YButton
            v-if="props.typeOpen !== 'see'"
            data-testid="ModalAddWaybill-ControlButtons-CancelButton"
            data-tour-id="ModalAddWaybill-CancelButton"
            type="outline"
            @click="closeModal"
          >
            Отменить
          </YButton>
          <YButton
            v-if="props.typeOpen !== 'see'"
            data-testid="ModalAddWaybill-ControlButtons-ActualizeButton"
            data-tour-id="ModalAddWaybill-RefreshButton"
            @click="initFetch(true)"
          >
            Обновить
          </YButton>
        </div>

        <div>
          <YButton
            data-testid="ModalAddWaybill-ControlButtons-PrintButton"
            data-tour-id="ModalAddWaybill-PrintButton"
            type="outline"
            @click="printInit"
          >
            <template #left-icon>
              <YIcon name="printer" :height="16" :width="16" />
            </template>
            Печать
          </YButton>

          <TableExcelExportControl
            v-if="props.open"
            button-size="medium"
            data-testid="ModalAddWaybill-ExcelExport"
            data-tour-id="ModalAddWaybill-ExcelExport"
            selection-key="components/Sclad/Complect/ModalAddWaybill:excel"
            right-modal
            :column-definitions="ComplectationWaybillExcelColumnDefinitions"
            :create-request="createExcelRequest"
            :disabled="Boolean(excelDisabledReason)"
            :disabled-reason="excelDisabledReason"
            @selection-change="selectedExcelColumns = $event"
          />

          <template v-if="props.assemblyId">
            <YButton
              v-permission-disabled="WAREHOUSE_RECEIPTS_PERMISSIONS.create"
              data-testid="ModalAddWaybill-ControlButtons-CreateIncomeButton"
              data-tour-id="ModalAddWaybill-CreateIncomeButton"
              type="outline"
              :disabled="props.typeOpen === 'see'"
              @click="createWaybill"
            >
              Создать приход
            </YButton>

            <div data-testid="ModalAddWaybill-ControlButtons-AccessDiv">
              <YTooltip
                hint="Вы не можете скомплектовать набор из-за недостатка комплектующих"
                hint-class="button-tooltip"
                position="top-right"
                :is-can-show="
                  !state.isCanCompletations &&
                  canUpdateCompletedKits &&
                  props.typeOpen !== 'see'
                "
              >
                <YButton
                  v-permission-disabled="
                    WAREHOUSE_COMPLETED_KITS_PERMISSIONS.update
                  "
                  data-testid="ModalAddWaybill-ControlButtons-CompleteSetButton"
                  data-tour-id="ModalAddWaybill-CompleteSetButton"
                  type="outline"
                  :disabled="
                    props.typeOpen === 'see' || !state.isCanCompletations
                  "
                  @click="createComplectKit"
                >
                  Скомплектовать
                </YButton>
              </YTooltip>
            </div>
          </template>
        </div>
      </div>
    </template>

    <!-- Modals -->
    <ModalRevision
      :entity-id="state.revisionEntityId"
      :open="state.isShowRevisionModal"
      :type-object="state.revisionTypeObject"
      @unmount-close="closeRevisionModal"
      @unmount-update="state.isRevisionChanged = true"
    />
    <ModalOperationPathMetaloworking
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOperationPathMetaloworking${state.metalProps?.id}`"
      :metaloworkingId="state.metalProps?.id"
      :open="state.isShowMetalloworkinOperationModal"
      @unmount-close="unmountOperationPathMo"
    />
    <ModalOperationPath
      :assemble-id="state.assemblyProps?.id"
      :open="!!state.assemblyProps"
      @unmount-close="state.assemblyProps = null"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :id="state.idForSchipment"
      :key="state.shipmentKey"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalShipmentsToIzed${state.idForSchipment}`"
      :type="state.typeForShipment"
    />
    <ModalAttachFileComponent
      v-model="state.itemFiles"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOpenFile`"
      :open="state.showModalOpenFile"
      @close="state.showModalOpenFile = false"
    />
    <ModalDescription
      :data-testid="`ModalAddWaybill-ControlButtons-ModalDescription`"
      :open="state.modalDescription"
      :parametrs="state.description"
      @close="state.modalDescription = false"
    />
    <ModalDetal
      :id="state.modalDetalId"
      :data-testid="`OstatkPCBD-ModalDetal${state.modalDetalId}`"
      :open="state.isShowDetalModal"
      @unmount-close="unmountCloseModal"
    />
    <ModalCbed
      :id="state.modalCbedId"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalCbed${state.modalCbedId}`"
      :open="state.isShowCbedModal"
      @unmount-close="unmountCloseModal"
    />
    <ModalMaterialInformation
      :id="state.modalMaterialId"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalMaterial${state.modalMaterialId}`"
      :open="!!state.modalMaterialId"
      @close="state.modalMaterialId = null"
    />
    <ModalShipments
      :data-testid="`ModalAddWaybill-ControlButtons-ModalShipments${state.shipmentsId}`"
      :id-shipments="state.shipmentsId"
      :open="state.isShowShipmentModal"
      @unmount-close="unmountCloseShipmentsModal"
    />
    <ModalWorker
      data-testid="ModalAddWaybill-ControlButtons-ModalWorker"
      :open="state.isShowWorkerModal"
      :stock-order-id="state.selectWorkerId"
      @unmount-close="unmountCloseWorkerModal"
    />
    <ModalComing
      :open="state.comingModal"
      :parent-data="{
        parentId: state.ass?.cbed_id,
        parentType: state.ass?.type_izd
      }"
      @unmount-close="state.comingModal = false"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectIzd?.id"
      :acess="props.typeOpen !== 'see'"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalNeedShipmentsToSclad${state.typeSelectIzd}`"
      :open="state.isShowBelongin"
      :type="state.typeSelectIzd"
      @unmount-close="unmountCloseModal"
    />

    <ModalAddWaybill
      type-open="add"
      :assembly-id="state.selectedAssembleId"
      :open="state.isShowAddWaybillModal"
      @close="unmountCloseModal"
    />
  </ModalRight>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import { printSafely } from '@/utils/print/print-html-safely';
/**
 * [TemplateDiscovery]:
 * Комплектация сборок на план
 * [DiscoveryConditions]:
 * Кликнул на "картинку с изделием СБ"
 */
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  CreateComplectationWaybillExcelExportSchema,
  ExcelExportReportType,
  ComplectationWaybillExcelColumnDefinitions,
  createComplectationMaterialCalculations,
  calculateComplectationReadiness,
  type ComplectationReadinessNeed,
  mergeMaterialWithSpecification
} from '@pksep/zod-shared';
import { isAbortError, showMessage } from '@/utils/';
import { random } from 'lodash';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import ModalRevision from '@/components/Sclad/Revision/ModalRevision.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalComing from '@/components/Sclad/ComingToSclad/ModalComing.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { computed, nextTick, reactive, ref, watch } from 'vue';
import type {
  WaybillChildReadiness,
  WaybillPlannedDelivery
} from './interfaces/readiness';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import { usePermissionsStore } from '@/stores/permissions';
import useAssemble from '@/api/assemble';
import { useStockOrderStore } from '@/stores/stock-order';
import {
  IModalAddNewWaybillEmits,
  IModalAddNewWaybillProps,
  IModalAddWaybillShipmentSource
} from '@/components/Sclad/Complect/interfaces/interfaces';
import {
  ActionEntityTypes,
  compareShipmentWorkingDate,
  compressJson,
  CreateAssembleKitDtoType,
  EntityCommonSpecificationArray,
  EntityTypes,
  IzdType,
  ModelCbed,
  ModelComment,
  ModelDetal,
  ModelMaterial,
  ModuleInclude,
  moreMinusNum,
  Neo4jEntityTypes,
  openInNewTab,
  PromisePoolService,
  RevisionEntityTypes
} from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { useDetalStore } from '@/stores/detal';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import { useMaterialStore } from '@/stores/material';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import { useRouter } from 'vue-router';
import CommentItemView from '@/components/Comments/CommentItemView.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { isClientError, isForbiddenError } from '@pksep/reqi';
import useProduct from '@/api/product';
import useCbed from '@/api/cbed';
import { fetchFirstCommentByEntity } from '@/api/comments';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { useTour } from '@/extensions/use-tour';
import { modalAddWaybillTour } from './modal-add-waybill.tour';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import {
  WAREHOUSE_COMPLETED_KITS_PERMISSIONS,
  WAREHOUSE_RECEIPTS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const stockOrderStore = useStockOrderStore();
const permissionsStore = usePermissionsStore();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const { startThisTour } = useTour('modal-add-waybill', modalAddWaybillTour);
const assembleApi = useAssemble();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const productStore = useProductStore();
const router = useRouter();
const { fetchById: fetchProductById, fetchGetInclude: fetchGetProductInclude } =
  useProduct();
const { fetchById: fetchCbedById, fetchIncludesCbed } = useCbed();

const props = withDefaults(defineProps<IModalAddNewWaybillProps>(), {
  typeOpen: 'see'
});
const emits = defineEmits<IModalAddNewWaybillEmits>();

/** Определяет владельца комментариев по способу открытия модального окна. */
const commentEntity = computed<{ id: number; type: ActionEntityTypes } | null>(
  () => {
    // Комплектация имеет собственные комментарии, даже когда связана с изделием.
    if (props.assemblyId) {
      return { id: props.assemblyId, type: ActionEntityTypes.ass };
    }

    // Открытие из карточки изделия относится к самому изделию.
    if (props.productId) {
      return { id: props.productId, type: ActionEntityTypes.product };
    }

    // Открытие из карточки СБ относится к сборочной единице.
    if (props.cbedId) {
      return { id: props.cbedId, type: ActionEntityTypes.cbed };
    }

    return null;
  }
);

const state = reactive({
  ass: null,
  product: null,
  catalogComment: null as ModelComment | null,
  stockOrders: [],

  allKolvo: 0,
  allKolvoSclad: 0,
  allKolvoLeftToDo: 0,

  detal: [],
  cbed: [],
  materialPok: [],
  material: [],
  loader: true,
  isMainDataFetchError: false,
  isStockOrdersFetchError: false,

  initListDetal: [],
  initListCbed: [],

  metalProps: null,
  assemblyProps: null,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,

  showModalOpenFile: false,
  itemFiles: [],

  description: null,
  modalDescription: false,

  myCount: 0,
  miniLoader: false,
  modalCbedId: null,
  modalDetalId: null,
  modalMaterialId: null,
  revisionEntityId: null as number | null,
  revisionTypeObject: RevisionEntityTypes.cbed,
  isShowRevisionModal: false,
  isRevisionChanged: false,
  isShowDetalModal: false,
  isShowCbedModal: false,
  isShowShipmentModal: false,
  isShowAssembleModal: false,
  isShowMetalloworkinOperationModal: false,
  isShowAddWaybillModal: false,
  isShowBelongin: false,
  isShowModalComing: false,
  isShowWorkerModal: false,
  shipmentsId: null,
  selectedAssembleId: null,

  selectWorkerId: null,
  isCanCompletations: true,
  activeShipmentId: null,
  comingModal: false,
  selectIzd: null,
  typeSelectIzd: null,
  shipmentsList: [],
  avaPath: '',
  actualScladShips: 0,
  openPopoverId: null,
  selectedAss: null,

  documents: []
});

const mainIsOrderedByStockOrder = computed(() => {
  return Boolean(
    state.ass?.cbed?.isOrderedByStockOrder ??
      state.ass?.product?.isOrderedByStockOrder ??
      state.product?.isOrderedByStockOrder
  );
});

const mainShipmentSource = computed<IModalAddWaybillShipmentSource>(() => {
  // Основная строка показывает дату из отгрузок сборки или текущей сущности.
  return {
    ...(state.ass?.cbed || state.ass?.product || state.product || {}),
    shipments: state.ass?.shipments || state.shipmentsList || []
  };
});

/**
 * Проверяет, что у строки отсутствует привязка к shipment.
 * @param entity - Строка основной информации или комплектации.
 * @returns true, если связь с shipment не найдена.
 */
const isMissingShipment = (
  entity?: IModalAddWaybillShipmentSource | null
): boolean => {
  // Без строки нельзя подтвердить наличие отгрузки.
  if (!entity) return true;

  // Для деталей и материалов API часто отдает только id актуальной отгрузки.
  if ('actual_shipment_id' in entity) return !entity.actual_shipment_id;

  // Для сборок часть ответов содержит объект актуальной отгрузки.
  if ('actual_shipment' in entity) return !entity.actual_shipment;

  // Старые ответы могут содержать одиночный shipment.
  if ('shipment' in entity) return !entity.shipment;

  // Основная информация и часть справочников могут содержать массив shipments.
  if ('shipments' in entity) return !entity.shipments?.length;

  // Если поле shipment не пришло вовсе, считаем связь отсутствующей.
  return true;
};

/**
 * Проверяет отсутствие актуальной отгрузки у строки комплектации.
 * @param entity - Строка таблицы комплектации.
 * @returns true, если actual_shipment_id отсутствует.
 */
const isMissingActualShipment = (
  entity?: Pick<IModalAddWaybillShipmentSource, 'actual_shipment_id'> | null
): boolean => {
  // Таблицы комплектации должны ориентироваться только на actual_shipment_id.
  return !entity?.actual_shipment_id;
};

/** Проверяет право на создание нового скомплектованного набора. */
const canUpdateCompletedKits = computed(() =>
  permissionsStore.canRequirement(WAREHOUSE_COMPLETED_KITS_PERMISSIONS.update)
);

const mainComplectEntity = computed(() => {
  if (props.assemblyId && state.ass?.cbed_id) {
    return {
      id: state.ass.cbed_id,
      type:
        state.ass.type_izd === ActionEntityTypes.product
          ? Neo4jEntityTypes.product
          : Neo4jEntityTypes.cbed
    };
  }

  if (props.productId) {
    return {
      id: props.productId,
      type: Neo4jEntityTypes.product
    };
  }

  if (props.cbedId) {
    return {
      id: props.cbedId,
      type: Neo4jEntityTypes.cbed
    };
  }

  return null;
});

const maxMeKol = computed(() => {
  if (props.typeOpen === 'change' || !props.assemblyId) {
    return Infinity;
  }

  return moreMinusNum(state.actualScladShips - state.ass.collected);
});

const modalLabel = computed(() => {
  let type = 'изделия';

  if (state.ass?.type_izd === ActionEntityTypes.cbed || props.cbedId)
    type = 'сборки';

  if (props.typeOpen === 'change') return 'Комплектация' + ' ' + type;

  const label = `Накладная на комплектацию ${type}`;

  return label;
});

const informationLabel = computed(() => {
  if (props.assemblyId)
    state.ass?.type_izd === ActionEntityTypes.cbed
      ? 'сборочной единице'
      : 'изделию';

  if (props.cbedId) return 'сборочной единице';

  return 'изделию';
});

const { sortedShipmentsAndWorkings } = useShipmentsForIzd(state);

watch(
  () => props.open,
  () => {
    if (props.open) {
      initFetch();
    } else {
      // Очищаем базовые сущности и связанные заказы после полного закрытия.
      state.ass = null;
      state.product = null;
      state.catalogComment = null;
      state.stockOrders = [];
      state.shipmentsList = [];
      state.documents = [];
      state.initListCbed = [];
      state.initListDetal = [];
      state.avaPath = '';

      // Сбрасываем состояние вложенных модальных окон и таблиц спецификации.
      state.isShowRevisionModal = false;
      state.isRevisionChanged = false;
      state.comingModal = false;
      state.activeShipmentId = null;
      state.modalDescription = false;
      state.shipmentKey = null;
      state.assemblyProps = null;
      state.metalProps = null;
      state.cbed = [];
      state.detal = [];
      state.material = [];
      state.materialPok = [];

      // Сбрасываем независимые ошибки перед следующим открытием окна.
      state.isMainDataFetchError = false;
      state.isStockOrdersFetchError = false;
    }
  }
);

watch(
  () => state.myCount,
  async () => {
    await nextTick();

    state.miniLoader = true;
    watchCountsForComplit();
    state.miniLoader = false;
  }
);

const unmountCloseModal = (): void => {
  state.isShowModalComing = false;
  state.isShowAssembleModal = false;
  state.isShowBelongin = false;
  state.isShowDetalModal = false;
  state.isShowAddWaybillModal = false;
  state.isShowCbedModal = false;
};

const unmountOperationPathMo = () => {
  state.metalProps = null;
  state.isShowMetalloworkinOperationModal = false;
};

const handleOpenComplect = (
  id?: number,
  childId: string = 'null',
  childType: string = 'null'
): void => {
  const route = router.resolve({
    name: 'complect-kit',
    params: {
      assembly_id: id,
      childId,
      childType
    }
  });
  openInNewTab(route.fullPath);
};

const handleOpenComplectByEntity = (
  entityId?: number,
  entityType?: Neo4jEntityTypes
): void => {
  if (!entityId || !entityType) return;

  const route = router.resolve({
    name: 'complect-kit',
    params: {
      childId: 'null',
      childType: 'null'
    },
    query: {
      entityId: String(entityId),
      entityType,
      sortKitCount: 'all',
      listType: 'all'
    }
  });
  openInNewTab(route.fullPath);
};

/** Синхронизирует превью комментария после изменения обсуждения. */
const handleUpdateComment = (comment: ModelComment): void => {
  // Превью комплектации берётся из загруженной накладной.
  if (props.assemblyId && state.ass) {
    state.ass.comment = comment;
  } else {
    // Для каталожных сущностей превью загружается отдельно.
    state.catalogComment = comment;
  }

  // Таблица комплектации обновляет свой комментарий через существующее событие.
  emits('unmount-update-comment', comment);
};

/** Объединяет строки материалов один раз до изменения состава таблиц. */
const materialRows = computed(() => state.materialPok.concat(state.material));

/** Покрывает потребности детей относительно выбранного «Свое кол-во». */
const getPrecentComplect = (): number => {
  // Каждый остаток ограничивается собственной потребностью: излишки не компенсируют дефицит.
  const needs: ComplectationReadinessNeed[] = state.cbed.map(item => ({
    stockKey: `cbed_${item.id}`,
    available: moreMinusNum(item.quantity - item.in_kit),
    required: Number(item.kolForIzd || 0) * Number(state.myCount || 0)
  }));

  for (const item of state.detal) {
    needs.push({
      stockKey: `detal_${item.id}`,
      available: moreMinusNum(item.quantity - item.in_kit),
      required: Number(item.kolForIzd || 0) * Number(state.myCount || 0)
    });
  }

  for (const item of materialRows.value) {
    needs.push({
      stockKey: `material_${item.id}`,
      available: getMaterialAvailableStockQuantity(item),
      required: getMaterialNeedByStockQuantity(item)
    });
  }

  return calculateComplectationReadiness(needs);
};

/** Кэширует общий процент между чтениями в одном рендере. */
const complectationReadiness = computed(getPrecentComplect);

const openNeedsShipmentsToSclad = (izd, type) => {
  state.selectIzd = izd;
  if (!state.selectIzd?.id) return showMessage('', 'Деталь не выбрана', 'w');

  state.typeSelectIzd = type;
  state.isShowBelongin = true;
};

const returnDeficit = (needs, kolvo) => {
  return -moreMinusNum(needs - kolvo);
};

/** Расчёты единиц и распределение одного остатка между обеими таблицами общие с Excel. */
const {
  getMaterialQuantityPerUnit,
  getMaterialMeasureName,
  getMaterialAvailableStockQuantity,
  getMaterialNeedByStockQuantity,
  getMaterialQuantityPerUnitLabel,
  getMaterialNeedLabel,
  getMaterialComplectationDeficitData,
  getMaterialComplectationDeficit
} = createComplectationMaterialCalculations(() => ({
  count: Number(state.myCount || 0),
  rows: materialRows.value
}));

/** Форматирует загруженную дату поставки материала. */
const getMaterialPlannedDeliveryDateLabel = (
  item: WaybillPlannedDelivery
): string => getLocalDate(item?.plannedDeliveryDate, '-') || '-';

const returnFirstDate = shipments => {
  return compareShipmentWorkingDate({ shipment: shipments[0] });
};

/** Открывает ревизию выбранной позиции поверх окна комплектации. */
const openRevisionModal = (
  entityId: number,
  entityType: RevisionEntityTypes
): void => {
  // Сохраняем проверку просмотра, ранее выполнявшуюся guard страницы ревизии.
  if (!permissionsStore.can('warehouse.revision', 'view')) {
    showMessage('', 'Нет доступа к ревизии на складе', 'w');
    return;
  }

  state.revisionEntityId = entityId;
  state.revisionTypeObject = entityType;
  state.isRevisionChanged = false;
  state.isShowRevisionModal = true;
};

/** После сохранения ревизии актуализирует данные открытой комплектации. */
const closeRevisionModal = async (): Promise<void> => {
  // Обычное закрытие без изменений не запускает дополнительных запросов.
  const shouldRefresh = state.isRevisionChanged;
  state.isShowRevisionModal = false;
  state.isRevisionChanged = false;

  // Используем прежнюю загрузку остатков, дефицитов и доступности комплектации.
  if (shouldRefresh && props.open) await initFetch();
};

const falseStatus = () => {
  return 'Не заказано';
};

const getCbedAssemble = cbed => {
  if (Array.isArray(cbed?.assemble)) return cbed.assemble[0] || null;

  return cbed?.assemble || null;
};

const getCbedOperations = cbed => {
  return (
    getCbedAssemble(cbed)?.cbed?.techProcesses?.operations?.length ||
    cbed?.techProcesses?.operations?.length ||
    0
  );
};

/** Готовность ребёнка — свободное количество относительно потребности комплектации. */
const getCbedReadiness = (cbed: WaybillChildReadiness): number => {
  // Резерв в наборах не входит в свободный остаток.
  return calculateComplectationReadiness([
    {
      available: moreMinusNum(cbed.quantity - cbed.in_kit),
      required: Number(cbed.kolForIzd || 0) * Number(state.myCount || 0)
    }
  ]);
};

const getCbedIsOrderedByStockOrder = cbed => {
  const assemble = getCbedAssemble(cbed);

  return Boolean(
    cbed?.isOrderedByStockOrder ??
      assemble?.isOrderedByStockOrder ??
      assemble?.cbed?.isOrderedByStockOrder ??
      assemble?.product?.isOrderedByStockOrder
  );
};

const getDetalMetalworking = detal => {
  if (Array.isArray(detal?.metaloworking))
    return detal.metaloworking[0] || null;

  return detal?.metaloworking || null;
};

const getDetalOperations = detal => {
  return (
    getDetalMetalworking(detal)?.detal?.techProcesses?.operations?.length ||
    detal?.techProcesses?.operations?.length ||
    0
  );
};

/** Использует тот же расчёт потребности для деталей и сборок. */
const getDetalReadiness = (detal: WaybillChildReadiness): number => {
  // Количество по последней производственной операции здесь не заменяет складской остаток.
  return getCbedReadiness(detal);
};

const getDetalIsOrderedByStockOrder = detal => {
  return Boolean(getDetalMetalworking(detal)?.detal?.isOrderedByStockOrder);
};

const openOperationPathAssembly = cbed => {
  let ass = cbed?.assemble;

  if (props.cbedId || props.productId) {
    if (cbed.assemble?.length) ass = cbed.assemble[0];
  }

  if (!ass) return showMessage('', 'СБ не отправлена на сборку', 'i');
  if (ass?.cbed?.techProcesses) {
    ass.tech_process = ass.cbed.techProcesses;
  } else if (cbed.techProcesses) {
    ass.tech_process = cbed.techProcesses;
  }

  if (!ass?.tech_process?.operations)
    return showMessage('', 'Открыть операцию нельзя', 'w');

  state.assemblyProps = ass;
};

const trueStatus = () => {
  return 'Заказано';
};

const openOperationPathMetall = (detal: any): void => {
  let metal = detal.metaloworking;

  if (props.cbedId || props.productId) {
    if (detal.metaloworking?.length) metal = detal.metaloworking[0];
  }

  if (!metal?.id) {
    return showMessage('', 'Деталь не запущена в производство', 'w');
  }

  if (detal.production_ordered <= 0) {
    return showMessage(
      '',
      'Деталь не заказана на производство, не возможно открыть операцию',
      'w'
    );
  }

  if (metal?.detal?.techProcesses) {
    metal.tech_process = metal.detal.techProcesses;
  } else if (detal?.techProcesses) {
    metal.tech_process = detal.techProcesses;
  }

  if (!metal?.tech_process?.operations)
    return showMessage('', 'Нет операций в технологическом процессе!', 'w');

  state.metalProps = metal;
  state.isShowMetalloworkinOperationModal = true;

  console.log(state.metalProps, state.isShowMetalloworkinOperationModal);
};

const returnShipmentsDateModal = (izd, type = EntityTypes.cbed) => {
  state.typeForShipment = type;
  state.idForSchipment = izd.id;
  state.shipmentKey = random(1, 999);
};

const togglePopover = (key: string) =>
  (state.openPopoverId = state.openPopoverId === key ? null : key);

const openDocuments = async (id: number, type: ActionEntityTypes) => {
  if (!id) return showMessage('', 'Документов нет', 'w');

  const { documents } =
    type === ActionEntityTypes.cbed
      ? await cbedStore.fetchIncludesCbed({
          includes: ['documents'],
          id
        })
      : type === ActionEntityTypes.detal
        ? await detalStore.fetchIncludesDetal({
            includes: ['documents'],
            id
          })
        : await materialStore.getIncludeForMaterial({
            includes: ['documents'],
            id
          });

  if (documents && documents.length) {
    state.showModalOpenFile = true;
    state.itemFiles = documents;
  } else showMessage('', 'Документов нет', 'w');
};

const openDescription = (desc: string) => {
  state.description = desc;
  state.modalDescription = true;
};

/**
 * Печатает прежнее представление комплектации сборки.
 */
const printInit = (): void => {
  const tableId = `tablebody${state.ass?.id}`;

  const style = document.createElement('style');
  style.textContent = '.link { }';
  document.head.appendChild(style);

  printSafely({
    printable: tableId,
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Комплектация сборки',
    font_size: '10pt',
    ignoreElements: ['btnelement'],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          max-width: 100% !important;
        }
        body {
          zoom: 0.7;
        }
      }
    `
  });

  style.remove();
};

const selectedExcelColumns = ref<Set<string>>(new Set());
const excelDisabledReason = computed(() => {
  if (
    state.loader ||
    state.miniLoader ||
    state.isMainDataFetchError ||
    state.isStockOrdersFetchError ||
    !(state.ass || state.product)
  )
    return 'Сначала загрузите таблицы комплектации';
  if (
    !Number.isInteger(Number(state.myCount)) ||
    Number(state.myCount) < 0 ||
    Number(state.myCount) > 1000000000
  )
    return 'Укажите целое неотрицательное своё количество';
  return '';
});
const createExcelRequest = (columns: string[]) =>
  CreateComplectationWaybillExcelExportSchema.parse({
    reportType: ExcelExportReportType.complectationWaybill,
    columns,
    filters: {
      ...(props.assemblyId
        ? { assemblyId: props.assemblyId }
        : props.productId
          ? { productId: props.productId }
          : { cbedId: props.cbedId }),
      quantity: Number(state.myCount)
    }
  });

/**
 * Подготавливает спецификацию перед отправкой на сервер
 */
const getCompressedSpecification = (
  specification?: EntityCommonSpecificationArray
): string => {
  return compressJson(JSON.stringify(specification || []));
};

/**
 * Приводит строки таблицы к формату спецификации
 */
const getSpecificationFromTableItems = (
  items: any[]
): EntityCommonSpecificationArray => {
  return items.map(item => {
    return {
      id: item.id,
      name: item.name || '',
      designation: item.designation || item.mark || '',
      discontinued: item.discontinued || false,
      quantity: Number(item.kolForIzd || item.quantityPerUnit || 0),
      measureId: Number(item.measureId || item.measure_id) || 1
    };
  });
};

/**
 * Формирует payload для создания комплекта сборки
 */
const getCreateComplectKitPayload = (): CreateAssembleKitDtoType => {
  const materialList = getSpecificationFromTableItems(state.material);
  const listPokDet = getSpecificationFromTableItems(state.materialPok);

  return {
    kolvoCollected: Number(state.myCount),
    assembleId: state.ass.id,
    actionSendlerId: 0,
    shipmentsIds: state.activeShipmentId === -1 ? [] : [state.activeShipmentId],
    listCbed: getCompressedSpecification(state.initListCbed),
    listDetal: getCompressedSpecification(state.initListDetal),
    listPokDet: getCompressedSpecification(listPokDet),
    materialList: getCompressedSpecification(materialList)
  };
};

const createComplectKit = async () => {
  if (!state.activeShipmentId) return showMessage('', 'Выберите заказ', 'w');

  if (!props.assemblyId) return showMessage('', 'Сборка не выбрана', 'w');

  if (state.myCount <= 0)
    return showMessage('', 'Кол-во для сборки не может быть 0', 'w');

  const payload = getCreateComplectKitPayload();

  state.loader = true;
  try {
    const res = await assembleApi.createAssembleKit(payload);
    if (res) showMessage('', 'Собрано!', 's');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.loader = false;
  }

  return closeModal();
};

const openDetal = (detal: ModelDetal): void => {
  // Не открываем карточку детали без права просмотра базы деталей.
  if (!canViewCatalogEntity(ActionEntityTypes.detal)) return;

  state.modalDetalId = detal.id;
  state.isShowDetalModal = true;
};

const openCbed = (cbed: ModelCbed): void => {
  // Не открываем карточку сборки без права просмотра базы сборок.
  if (!canViewCatalogEntity(ActionEntityTypes.cbed)) return;

  if (!cbed?.id)
    return showMessage('', 'Не удалось открыть модальное окно', 'w');

  state.modalCbedId = cbed.id;
  state.isShowCbedModal = true;
};

/** Открывает карточку материала при наличии права просмотра базы материалов. */
const openMaterial = (materialId: number): void => {
  // Не изменяем состояние модалки, если роль не может читать материалы.
  if (!canViewCatalogEntity(ActionEntityTypes.material)) return;

  state.modalMaterialId = materialId;
};

const openShipments = _id => {
  state.isShowShipmentModal = true;
  state.shipmentsId = _id;
};

const unmountCloseShipmentsModal = (): void => {
  state.isShowShipmentModal = false;
};

const openScladShipments = work => {
  state.selectWorkerId = work.stock_order.id;
  state.isShowWorkerModal = true;
};

const unmountCloseWorkerModal = (): void => {
  state.isShowWorkerModal = false;
};

const watchCountsForComplit = () => {
  state.isCanCompletations = true;

  for (const item of state.detal) {
    if (!item) continue;

    const { in_kit } = item;

    const listDetalItem = state.initListDetal.find(i => i.id === item.id);

    if (!listDetalItem) continue;

    const quantity = listDetalItem?.quantity || 0;

    const kolvo = item?.quantity || 0;
    const needs = quantity * state.myCount;
    item.kolForIzd = quantity;

    if (needs > kolvo - in_kit) state.isCanCompletations = false;
  }

  for (const item of state.cbed) {
    if (!item) continue;

    const { in_kit } = item;

    const listCbedItem = state.initListCbed.find(i => i.id === item.id);

    if (!listCbedItem) continue;

    const quantity = listCbedItem?.quantity || 0;

    const kolvo = item?.quantity || 0;
    const needs = quantity * state.myCount;
    item.kolForIzd = quantity;

    if (needs > kolvo - in_kit) state.isCanCompletations = false;
  }

  const materialConsumptionMap = new Map<
    number,
    {
      availableStockQuantity: number;
      needByStockQuantity: number;
    }
  >();

  for (const item of state.material.concat(state.materialPok)) {
    if (!item) continue;

    const quantityPerUnit = getMaterialQuantityPerUnit(item);
    const availableStockQuantity = getMaterialAvailableStockQuantity(item);
    const needByStockQuantity = getMaterialNeedByStockQuantity(item);

    item.kolForIzd = quantityPerUnit;
    item.measureId = Number(item.measureId || item.measure_id || 1) || 1;

    const currentConsumption = materialConsumptionMap.get(item.id);

    if (!currentConsumption) {
      materialConsumptionMap.set(item.id, {
        availableStockQuantity,
        needByStockQuantity
      });
      continue;
    }

    currentConsumption.availableStockQuantity = Math.min(
      currentConsumption.availableStockQuantity,
      availableStockQuantity
    );
    currentConsumption.needByStockQuantity += needByStockQuantity;
  }

  for (const materialConsumption of materialConsumptionMap.values()) {
    if (
      materialConsumption.needByStockQuantity >
      materialConsumption.availableStockQuantity
    ) {
      state.isCanCompletations = false;
    }
  }
};

const handleDoubleClickToWaybill = <
  T extends { production_ordered: number; assemble_id: number }
>(
  cbed: T
): void => {
  if (cbed.production_ordered) {
    state.selectedAssembleId = cbed.assemble_id;
    state.isShowAddWaybillModal = true;
  } else {
    showMessage('', 'Сборка не заказана', 'w');
  }
};

const createWaybill = () => {
  state.comingModal = true;
};

const addShipments = (id: number) => {
  state.activeShipmentId = state.activeShipmentId === id ? null : id;
};

/**
 * Подгружает дочерние cbed для основной сущности
 */
const getCbedByIds = async (ids: number[]): Promise<ModelCbed[]> => {
  const promises = [];
  const pool = new PromisePoolService(3);
  const cbeds = [];
  for (const id of ids) {
    promises.push(async () => {
      const cbed = await fetchCbedById({
        id,
        modelsInclude: [ModuleInclude.assemble, ModuleInclude.techProcess]
      });

      // Пустой ответ дочерней сборки отмечаем как ошибку основных таблиц.
      if (!cbed) {
        state.isMainDataFetchError = true;
        return;
      }

      // Добавляем сборочную единицу только после успешного ответа.
      cbeds.push(cbed);
    });
  }

  await pool.runTasks(promises);

  return cbeds;
};

/**
 * Инициализирует по assemble
 */
const initByAssembleId = async (): Promise<void> => {
  // Загружаем комплектацию по идентификатору сборки.
  state.ass = await assembleApi.fetchAssembleWaybill(props.assemblyId);

  // Пустой ответ обрабатывается общим загрузчиком основных таблиц.
  if (!state.ass) {
    state.isMainDataFetchError = true;
    return;
  }

  state.initListCbed = state.ass.cbed?.listCbed?.slice(0) || [];
  state.initListDetal = state.ass.cbed?.listDetal?.slice(0) || [];

  state.shipmentsList = state.ass.assembleShipments;

  state.cbed = state.ass.cbeds;
  state.detal = state.ass.detal;
  state.materialPok = state.ass.materialPok || [];
  state.material = state.ass.material || [];
  state.documents = state.ass.documents || [];
  state.avaPath = state.ass.ava_path;
};

/**
 * Инициализирует по cbed
 */

const initByCbedId = async (): Promise<void> => {
  // Загружаем документы и основную спецификацию сборочной единицы параллельно.
  const promise = [
    (async () => {
      // Получаем документы сборочной единицы отдельным запросом.
      const include = await fetchIncludesCbed({
        id: props.cbedId,
        includes: ['documents']
      });

      // Пустой ответ документов отмечаем как ошибку основной загрузки.
      if (!include) {
        state.isMainDataFetchError = true;
        return;
      }

      state.documents = include?.documents || [];
    })(),

    (async () => {
      // Загружаем сборочную единицу вместе с составом спецификации.
      const cbed = await fetchCbedById({
        id: props.cbedId,
        modelsInclude: [
          ModuleInclude.cbed,
          ModuleInclude.detal,
          ModuleInclude.material
        ],
        isExtension: true
      });

      // Пустой ответ будет обработан общим загрузчиком как ошибка таблиц.
      if (!cbed) {
        state.isMainDataFetchError = true;
        return;
      }

      // Обновляем основные данные после успешного ответа.
      state.product = cbed;
      state.initListCbed = cbed.listCbed.slice(0);
      state.initListDetal = cbed.listDetal.slice(0);

      // Загружаем расширенные данные дочерних сборочных единиц.
      const cbedIds = cbed.listCbed.map(i => i.id);
      state.cbed = await getCbedByIds(cbedIds);
      state.detal = cbed.detals.filter(item =>
        state.initListDetal.find(i => i.id === item.id)
      );

      // Подготавливаем строки покупных и производимых материалов.
      await setMaterials(cbed.materialList || [], cbed.listPokDet || []);
      state.avaPath = cbed.ava_path;
    })()
  ];

  // Дожидаемся завершения обоих независимых запросов сущности.
  await Promise.all(promise);
};

/**
 * Инициализирует данные комплектации по идентификатору изделия.
 */
const initByProductId = async (): Promise<void> => {
  // Загружаем связи изделия и основную спецификацию параллельно.
  const promise = [
    (async () => {
      // Получаем отгрузки и документы изделия.
      const include = await fetchGetProductInclude(props.productId, {
        includes: ['shipments', 'documents']
      });

      // Пустой ответ будет обработан общим загрузчиком как ошибка таблиц.
      if (!include) {
        state.isMainDataFetchError = true;
        return;
      }

      state.shipmentsList = include.shipments;
      state.documents = include?.documents || [];
    })(),

    (async () => {
      // Загружаем изделие вместе с составом спецификации.
      const product = await fetchProductById({
        id: props.productId,
        modelsInclude: [
          ModuleInclude.cbed,
          ModuleInclude.detal,
          ModuleInclude.material
        ]
      });

      // Пустой ответ будет обработан общим загрузчиком как ошибка таблиц.
      if (!product) {
        state.isMainDataFetchError = true;
        return;
      }

      // Обновляем основные данные после успешного ответа.
      state.product = product;
      state.initListCbed = product.listCbed.slice(0);
      state.initListDetal = product.listDetal.slice(0);

      // Подготавливаем строки сборок и деталей изделия.
      state.cbed = product.cbeds.filter(item =>
        state.initListCbed.find(i => i.id === item.id)
      );
      state.detal = product.detals.filter(item =>
        state.initListDetal.find(i => i.id === item.id)
      );

      // Подготавливаем строки покупных и производимых материалов.
      await setMaterials(product.materialList || [], product.listPokDet || []);
      state.avaPath = product.ava_path;
    })()
  ];

  // Дожидаемся завершения обоих независимых запросов изделия.
  await Promise.all(promise);
};

/**
 * Устанавливает покупные и производимые материалы по спецификации
 */
const setMaterials = async (
  materialList: EntityCommonSpecificationArray = [],
  listPokDet: EntityCommonSpecificationArray = []
): Promise<void> => {
  const allSpecificationItems = listPokDet.concat(materialList);
  const uniqueMaterialIds = Array.from(
    new Set(allSpecificationItems.map(item => item.id))
  );

  const fetchedMaterials = await Promise.all(
    uniqueMaterialIds.map(id =>
      materialStore.fetchGetOneMaterial({
        id,
        light: true
      })
    )
  );

  // Не заменяем материалы, если хотя бы один запрос вернул пустой ответ.
  if (fetchedMaterials.some(material => !material)) {
    state.isMainDataFetchError = true;
    return;
  }

  const materialMap = new Map<number, ModelMaterial>();

  for (const material of fetchedMaterials) {
    if (!material?.id) continue;

    materialMap.set(material.id, material);
  }

  state.materialPok = listPokDet.map(specificationItem =>
    mergeMaterialWithSpecification(
      specificationItem,
      materialMap.get(specificationItem.id)
    )
  );

  state.material = materialList.map(specificationItem =>
    mergeMaterialWithSpecification(
      specificationItem,
      materialMap.get(specificationItem.id)
    )
  );
};

/**
 * Инициализирует документы
 */
const initDocuments = async (): Promise<void> => {
  if (props.assemblyId && state.ass) {
    if (ActionEntityTypes.product === state.ass?.type_izd) {
      const res = await productStore.fetchIncludesProduct({
        id: state.ass.cbed_id,
        includes: ['documents']
      });

      // Пустой ответ документов отмечаем как ошибку основной загрузки.
      if (!res) {
        state.isMainDataFetchError = true;
        return;
      }

      state.documents = res?.documents || [];
    } else if (state.ass?.cbed_id) {
      const res = await cbedStore.fetchIncludesCbed({
        id: state.ass.cbed_id,
        includes: ['documents']
      });

      // Пустой ответ документов отмечаем как ошибку основной загрузки.
      if (!res) {
        state.isMainDataFetchError = true;
        return;
      }

      state.documents = res?.documents || [];
    }

    return;
  }
};

/**
 * Обрабатывает ошибку загрузки и исключает штатную отмену запроса.
 * @param error Ошибка, полученная при загрузке данных.
 */
const handleFetchError = (error: unknown): boolean => {
  // Не отображаем ошибку для запроса, отмененного через AbortController.
  if (isAbortError(error)) return false;

  // Показываем сообщение API для известной клиентской ошибки.
  if (isClientError(error)) {
    // Единый глобальный перехватчик уже показывает сообщение для 403.
    if (isForbiddenError(error)) return true;

    showMessage('', error.message, 'e');
    return true;
  }

  // Неизвестная ошибка влияет только на состояние соответствующей таблицы.
  return true;
};

/**
 * Загружает основную сущность и таблицы ее спецификации.
 */
const loadMainData = async (): Promise<boolean> => {
  // Сохраняем текущие данные, чтобы восстановить их при частичном сбое.
  const snapshot = {
    ass: state.ass,
    product: state.product,
    detal: state.detal,
    cbed: state.cbed,
    materialPok: state.materialPok,
    material: state.material,
    initListDetal: state.initListDetal,
    initListCbed: state.initListCbed,
    shipmentsList: state.shipmentsList,
    documents: state.documents,
    avaPath: state.avaPath
  };

  /**
   * Восстанавливает основные таблицы из снимка до неудачного запроса.
   */
  const restoreSnapshot = (): void => {
    // Возвращаем сущность и все зависимые от нее строки таблиц.
    state.ass = snapshot.ass;
    state.product = snapshot.product;
    state.detal = snapshot.detal;
    state.cbed = snapshot.cbed;
    state.materialPok = snapshot.materialPok;
    state.material = snapshot.material;
    state.initListDetal = snapshot.initListDetal;
    state.initListCbed = snapshot.initListCbed;
    state.shipmentsList = snapshot.shipmentsList;
    state.documents = snapshot.documents;
    state.avaPath = snapshot.avaPath;
  };

  // Сбрасываем ошибку только основной группы таблиц перед новой попыткой.
  state.isMainDataFetchError = false;

  try {
    // Выбираем исходную цепочку запросов по параметрам открытия окна.
    if (props.assemblyId) {
      await initByAssembleId();
    } else if (props.productId) {
      await initByProductId();
    } else if (props.cbedId) {
      await initByCbedId();
    }

    // Для сборки документы загружаются отдельным запросом после основной сущности.
    if (!props.assemblyId) await initDocuments();

    // Пустой ответ любого запроса основной цепочки считаем ошибкой таблиц.
    if (
      state.isMainDataFetchError ||
      (props.assemblyId && !state.ass) ||
      ((props.productId || props.cbedId) && !state.product)
    ) {
      restoreSnapshot();
      state.isMainDataFetchError = true;
      return false;
    }

    // Сообщаем вызывающему коду об успешной загрузке спецификации.
    return true;
  } catch (error) {
    // Восстанавливаем прежние строки после ошибки любого основного запроса.
    restoreSnapshot();
    state.isMainDataFetchError = handleFetchError(error);
    return false;
  }
};

/**
 * Загружает складские заказы для отдельной таблицы.
 */
const loadStockOrders = async (): Promise<boolean> => {
  // Сохраняем данные, которые изменяет пересчет складских заказов.
  const snapshot = {
    stockOrders: state.stockOrders,
    shipmentsList: state.shipmentsList,
    allKolvoSclad: state.allKolvoSclad,
    allKolvoLeftToDo: state.allKolvoLeftToDo
  };

  // Сбрасываем ошибку только таблицы складских заказов.
  state.isStockOrdersFetchError = false;

  try {
    // Подготавливаем параметры отдельного складского запроса.
    const entityId = props.assemblyId
      ? state.ass?.cbed_id
      : props.productId || props.cbedId;
    const typeObject = props.assemblyId
      ? state.ass?.type_izd
      : props.productId
        ? IzdType.product
        : IzdType.cbed;

    // Отсутствующие параметры считаем ошибкой текущей таблицы.
    if (!entityId || !typeObject) {
      state.isStockOrdersFetchError = true;
      return false;
    }

    // Повторяем исходный запрос складских заказов с текущими параметрами.
    const working = props.assemblyId
      ? state.ass?.stockOrders
      : await stockOrderStore.fetchStockOrderByObject({
          entityId,
          typeObject
        });

    // Пустой ответ не должен очищать ранее загруженные строки таблицы.
    if (!working) {
      state.isStockOrdersFetchError = true;
      return false;
    }

    // Пересчитываем строки только после успешного ответа складского API.
    const item = state.ass?.cbed || state.product;
    const type =
      state.ass?.type_izd || (state.product ? IzdType.product : IzdType.cbed);
    sortedShipmentsAndWorkings({ izd: item, type }, working);
    return true;
  } catch (error) {
    // Возвращаем данные таблицы к состоянию до неудачного запроса.
    state.stockOrders = snapshot.stockOrders;
    state.shipmentsList = snapshot.shipmentsList;
    state.allKolvoSclad = snapshot.allKolvoSclad;
    state.allKolvoLeftToDo = snapshot.allKolvoLeftToDo;
    state.isStockOrdersFetchError = handleFetchError(error);
    return false;
  }
};

/**
 * Пересчитывает итоговые значения после успешной загрузки таблиц.
 * @param isUpdate Нужно ли закрыть окно при отсутствии доступного количества.
 */
const updateCalculatedState = (isUpdate = false): void => {
  // Для сборки пересчитываем остаток и доступное количество комплектации.
  if (props.assemblyId && state.ass) {
    state.actualScladShips = moreMinusNum(
      state.ass.kolvo_shipments - state.ass.kolvo_create
    );
    state.myCount = moreMinusNum(state.actualScladShips - state.ass.collected);

    // После обновления закрываем окно, если комплектовать больше нечего.
    if (state.myCount <= 0 && isUpdate) {
      closeModal();
      return;
    }
  } else {
    // Для изделия или сборочной единицы используем единичное количество.
    state.myCount = 1;
  }

  // После обновления DOM запускаем итоговый пересчет комплектуемости.
  nextTick(() => {
    watchCountsForComplit();
  });
};

/**
 * Повторяет загрузку основной спецификации после ошибки.
 */
const refreshMainData = async (): Promise<void> => {
  // Показываем общий loader на время повторной загрузки основных таблиц.
  state.loader = true;

  try {
    // После восстановления основной сущности обновляем зависимые складские заказы.
    if (!(await loadMainData())) return;
    if (!(await loadStockOrders())) return;
    updateCalculatedState();
  } finally {
    // Гарантированно скрываем loader после завершения refresh.
    state.loader = false;
  }
};

/**
 * Повторяет только запрос таблицы складских заказов после ошибки.
 */
const refreshStockOrders = async (): Promise<void> => {
  // Показываем общий loader на время повторной загрузки складских заказов.
  state.loader = true;

  try {
    // Повторяем запрос и пересчитываем итоги только после успешного ответа.
    initFetch();
  } finally {
    // Гарантированно скрываем loader после завершения refresh.
    state.loader = false;
  }
};

/** Загружает превью комментария изделия или СБ через общий API обсуждений. */
const loadCatalogComment = async (): Promise<void> => {
  // Для комплектации комментарий уже входит в ответ накладной.
  const entity = commentEntity.value;
  if (!entity || entity.type === ActionEntityTypes.ass) return;

  // Сбрасываем превью до запроса, чтобы не показать комментарий другой сущности.
  state.catalogComment = null;

  try {
    // API возвращает готовый первый комментарий без изменения общего хранилища.
    const comment = await fetchFirstCommentByEntity({
      entityId: entity.id,
      entityType: entity.type
    });

    // Ответ не должен менять превью после закрытия или переключения сущности.
    if (
      props.open &&
      commentEntity.value?.id === entity.id &&
      commentEntity.value?.type === entity.type
    ) {
      state.catalogComment = comment;
    }
  } catch (error) {
    // Ошибка превью не блокирует работу с основной таблицей и обсуждением.
    handleFetchError(error);
  }
};

/**
 * Инициализирует все данные модального окна.
 * @param isUpdate Нужно ли закрыть окно при отсутствии доступного количества.
 */
const initFetch = async (isUpdate = false): Promise<void> => {
  // Проверяем обязательные параметры открытия модального окна.
  if (
    !props.typeOpen ||
    (!props.assemblyId && !props.cbedId && !props.productId)
  ) {
    showMessage('', 'Произошла проблема при передачи данных', 'i');
    closeModal();
    return;
  }

  // Показываем общий loader на время первоначальной загрузки.
  state.loader = true;

  try {
    // Загружаем основную спецификацию и прекращаем цепочку при ее ошибке.
    if (!(await loadMainData())) return;

    // Превью обсуждения и складские заказы не зависят друг от друга.
    const [stockOrdersLoaded] = await Promise.all([
      loadStockOrders(),
      loadCatalogComment()
    ]);
    if (!stockOrdersLoaded) return;

    // Пересчитываем итоговые значения только после успешной загрузки.
    updateCalculatedState(isUpdate);
  } finally {
    // Гарантированно скрываем loader после завершения инициализации.
    state.loader = false;
  }
};

const closeModal = () => {
  emits('close');
};
</script>

<style scoped>
/* Grid YModal не растягивает loader за границы ограниченного экраном окна. */
.modal-right.modal-add-waybill_loading {
  grid-template-columns: minmax(0, 1fr);
}

.modal-right.modal-add-waybill_loading :deep(.modal-yui-kit__modal-content) {
  min-width: 0;
  max-width: 100%;
}

.header-waybill {
  display: flex;
  gap: 15px;
}
.img_preload {
  --width: 85px;
  --height: 75px;
}
th {
  font-weight: 700;
  font-size: 14px;
  height: 66px;
  color: var(--text-primary);
}

h3 {
  font-size: 18px;
  margin: 0 0 15px;
  height: 21px;
}

.row1 {
  gap: 15px;
}

.td-flex {
  display: flex;
  justify-content: center;
  gap: 10px;

  & > div {
    margin: 0;
  }
}

.accordion {
  margin-bottom: 20px;
}

.action-buttons {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 15px;
  min-width: 0;

  & > div {
    display: flex;
    align-items: stretch;
    flex-wrap: wrap;
    margin-left: auto;
    gap: 15px;
  }

  & > div:first-child {
    flex: 1 1 0;
  }

  & > div:nth-child(2) {
    flex: 1 1 0;
    justify-content: center;
  }

  & > div:last-child {
    flex: 1 1 4%;
    justify-content: flex-end;
  }
}

:deep(.button-tooltip) {
  position: fixed !important;
  --hint-width: 289px;
  left: auto !important;
  transform: none !important;
  right: 100px;
}

:deep(.popover-yui-kit__options__item) {
  font-weight: 400;
}

.th-blue {
  height: 40px;
  color: var(--text-brand);
  background-color: var(--surface-overlay) !important;
}

.th-color-blue {
  color: var(--text-brand);
}

.complectation {
  & > h3 {
    margin-top: 20px;
  }
  th {
    height: 50px !important;
  }
  td {
    font-weight: 400;
  }
  .left {
    text-align: left;
  }
}
.border-left {
  border-left: 0.5px solid var(--border-table) !important;
}

.td-row {
  & td {
    border-top: 0.5px solid var(--border-table) !important;
  }
}

.th-color-blue {
  border-bottom: none !important;
}

.center_block {
  width: fit-content;
  margin: auto;
}

.table-td {
  hyphens: auto;
  overflow-wrap: break-word;
}

.modal-add-waybill__table td {
  height: 40px;
}

.modal-add-waybill__waybill-name-cell {
  position: relative;
}

.modal-add-waybill__waybill-name-cell :deep(.table-name-cell__footer) {
  display: flex;
  justify-content: center;
}

.modal-add-waybill__waybill-name-cell :deep(.table-name-footer-status) {
  display: inline-flex;
  width: auto;
  gap: 10px;
  justify-content: center;
}

.modal-add-waybill__waybill-name-cell
  :deep(.table-name-footer-status__section) {
  flex: 0 0 auto;
  justify-content: center;
}

.modal-add-waybill__table-row_stretch > td.table-td {
  position: relative;
  height: auto;
  min-height: 125px;
}

td.modal-add-waybill__td_name {
  overflow: hidden;
  position: relative;
}

.modal-add-waybill__wrapper {
  display: flex;
  justify-content: center;
}

.modal-add-waybill__tables {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-add-waybill__orders-wrapper {
  width: 450px;
}

.modal-add-waybill__orders-wrapper .modal-add-waybill__table {
  width: 100%;
}

.modal-add-waybill__media {
  flex-shrink: 0;
  width: 400px;
}
</style>
