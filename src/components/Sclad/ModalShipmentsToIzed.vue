<template>
  <ModalRight
    class="modal-shipments-to-ized"
    data-testid="ModalShipmentsToIzed-RightMenu-Modal"
    data-tour-id="ModalShipmentsToIzed-RightMenu-Modal"
    width="1580px"
    :is-error="state.isMainFetchError"
    :loader="state.loader"
    :open="
      state.openModal &&
      permissionsStore.canRequirement(ORDERS_LIST_VIEW_POLICY)
    "
    @unmount-close="destroyModalF"
    @unmount-refresh="computedShipments"
    @unmount-support="startThisTour"
  >
    <template #title>
      {{ $tt('orderList.title') }}
    </template>

    <template #default>
      <section
        class="modal-shipments-to-ized__section"
        :data-testid="props.dataTestid"
      >
        <div
          v-if="canViewCatalogEntity(props.type)"
          class="modal-shipments-to-ized__info-block"
        >
          <TableImage
            class="modal-shipments-to-ized__header-image"
            :ava-alt="state.izdels?.name || ''"
            :ava-path="state.izdels?.ava_path || ''"
          />

          <div class="modal-shipments-to-ized__block">
            <div
              v-if="state.izdels"
              class="modal-shipments-to-ized__info"
              data-testid="ModalShipmentsToIzed-Type-Name"
              data-tour-id="ModalShipmentsToIzed-Type-Name"
            >
              <span class="modal-shipments-to-ized__info-designation">
                {{ $tt(`orderList.info.${props.type}`) }}:
              </span>

              <span
                class="modal-shipments-to-ized__info-value"
                data-testid="ModalShipmentsToIzed-Name"
              >
                {{ state.izdels?.name }}
              </span>

              <CopyIcon :content="state.izdels?.name || ''" />
            </div>

            <p
              v-if="type !== EntityTypes.material"
              class="modal-shipments-to-ized__info"
              data-testid="ModalShipmentsToIzed-Info-Designation"
              data-tour-id="ModalShipmentsToIzed-Info-Designation"
            >
              <span class="modal-shipments-to-ized__info-designation">
                {{ $tt('orderList.info.designation') }}:
              </span>

              <span
                class="modal-shipments-to-ized__info-value"
                data-testid="ModalShipmentsToIzed-Designation"
              >
                {{ state.izdels?.designation }}
              </span>

              <CopyIcon :content="state.izdels?.designation || ''" />
            </p>

            <div
              v-if="props.type !== EntityTypes.product"
              class="modal-shipments-to-ized__info"
              data-testid="ModalShipmentsToIzed-Info-Demand"
              data-tour-id="ModalShipmentsToIzed-Info-Demand"
            >
              <span class="modal-shipments-to-ized__info-designation">
                {{ $tt('orderList.info.demandByStorageOrder') }}:
              </span>

              <span
                class="modal-shipments-to-ized__info-value modal-shipments-to-ized__info-value_link"
                @click="openNeedsShipmentsToSclad"
              >
                {{ state.izdels?.deficit_by_sclad }}
              </span>
            </div>

            <div
              class="modal-shipments-to-ized__info"
              data-testid="ModalShipmentsToIzed-Info-QuantityInStock"
              data-tour-id="ModalShipmentsToIzed-Info-QuantityInStock"
            >
              <span class="modal-shipments-to-ized__info-designation">
                {{ $tt('orderList.info.quantityInStock') }}:
              </span>

              <span
                class="modal-shipments-to-ized__info-value"
                data-testid="ModalShipmentsToIzed-CountOfSclad-Quantity"
              >
                {{ state.izdels?.quantity }}
              </span>
            </div>
            <div
              v-if="props.type !== EntityTypes.product"
              class="modal-shipments-to-ized__info"
              data-testid="ModalShipmentsToIzed-Info-QuantityInKit"
              data-tour-id="ModalShipmentsToIzed-Info-QuantityInKit"
            >
              <span class="modal-shipments-to-ized__info-designation">
                {{ $tt('orderList.info.quantityInKit') }}:
              </span>

              <span
                class="modal-shipments-to-ized__info-value modal-shipments-to-ized__info-value_link"
                @click="openComplectKits"
              >
                {{ state.izdels?.in_kit }}
              </span>
            </div>
            <div
              class="modal-shipments-to-ized__info"
              data-testid="ModalShipmentsToIzed-Info-FreeQuantity"
              data-tour-id="ModalShipmentsToIzed-Info-FreeQuantity"
            >
              <span class="modal-shipments-to-ized__info-designation">
                {{ $tt('orderList.info.freeQuantity') }}:
              </span>

              <span class="modal-shipments-to-ized__info-value">
                {{
                  moreMinusNum(state.izdels?.quantity - state.izdels?.in_kit)
                }}
              </span>
            </div>
          </div>
        </div>

        <Accordion
          v-if="hasOrdersSummaryTable"
          v-permission-disabled="PRODUCTION_TASKS_VIEW_PERMISSION"
          data-tour-id="ModalShipmentsToIzed-OrdersSummary-Title"
          :open="
            permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION)
          "
          :title="$tt('orderList.summary.title')"
          :type="AccordionTypeEnum.minor"
        >
          <div class="modal-shipments-to-ized__block">
            <YTable
              v-if="
                state.isOrdersSummaryLoading || ordersSummaryTableRows.length
              "
              data-testid="ModalShipmentsToIzed-OrdersSummary-Table"
            >
              <template #colspan>
                <col style="width: 148px" />
                <col style="width: 80px" />
                <col style="width: 90px" />
                <col style="width: 50px" />
                <template v-if="showOrdersSummaryParentPTColumns">
                  <col style="width: 140px" />
                  <col style="width: 80px" />
                  <col style="width: 80px" />
                  <col style="width: 90px" />
                </template>
                <template v-else>
                  <col style="width: 140px" />
                  <col style="width: 80px" />
                  <col style="width: 80px" />
                  <col style="width: 90px" />
                </template>
                <col style="width: 140px" />
                <col style="width: 80px" />
                <col style="width: 80px" />
                <col style="width: 90px" />
                <col style="width: 90px" />
                <col style="width: 80px" />
                <col style="width: 90px" />
                <col style="width: 80px" />
              </template>

              <template #head>
                <YHeadTableRow class="modal-shipments-to-ized__head-row">
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersProductiontasknumber-1"
                    rowspan="2"
                  >
                    {{ $tt('orderList.summary.headers.productionTaskNumber') }}
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersQuantitybyproductiontask-2"
                    rowspan="2"
                  >
                    {{
                      $tt('orderList.summary.headers.quantityByProductionTask')
                    }}
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersFirstplanreadydate-3"
                    rowspan="2"
                  >
                    <YTooltip
                      class="modal-shipments-to-ized__th-tooltip"
                      position="top-center"
                      :hint="
                        $tt('orderList.summary.headers.firstPlanReadyDate')
                      "
                    >
                      <span class="modal-shipments-to-ized__th-tooltip-label">
                        {{
                          $tt('orderList.summary.headers.firstPlanReadyDate')
                        }}
                      </span>
                    </YTooltip>
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersPositionnumber-4"
                    rowspan="2"
                  >
                    {{ $tt('orderList.summary.headers.positionNumber') }}
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_group"
                    colspan="4"
                    data-tour-id="ModalShipmentsToIzed-Column-PzPoRoditelyu-5"
                  >
                    {{
                      showOrdersSummaryParentPTColumns
                        ? 'ПЗ по родителю'
                        : 'Заказ покупателя'
                    }}
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_group"
                    colspan="4"
                    data-tour-id="ModalShipmentsToIzed-Column-ZakazySklada-6"
                  >
                    {{ 'Заказы склада' }}
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_group"
                    colspan="4"
                    data-tour-id="ModalShipmentsToIzed-Column-TekuschayaSuschnost-7"
                  >
                    {{ 'Текущая сущность' }}
                  </YTableTh>
                </YHeadTableRow>

                <YHeadTableRow
                  class="modal-shipments-to-ized__head-row modal-shipments-to-ized__head-row_sub"
                >
                  <template v-if="showOrdersSummaryParentPTColumns">
                    <YTableTh
                      class="modal-shipments-to-ized__th"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersParentptnumber-8"
                    >
                      {{ $tt('orderList.summary.headers.parentPTNumber') }}
                    </YTableTh>
                    <YTableTh
                      class="modal-shipments-to-ized__th"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersParentptquantity-9"
                    >
                      <YTooltip
                        class="modal-shipments-to-ized__th-tooltip"
                        position="top-center"
                        :hint="
                          $tt('orderList.summary.headers.parentPTQuantity')
                        "
                      >
                        <span class="modal-shipments-to-ized__th-tooltip-label">
                          {{
                            $tt('orderList.summary.headers.parentPTQuantity')
                          }}
                        </span>
                      </YTooltip>
                    </YTableTh>
                    <YTableTh
                      class="modal-shipments-to-ized__th"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersParentptneed-10"
                    >
                      {{ $tt('orderList.summary.headers.parentPTNeed') }}
                    </YTableTh>
                    <YTableTh
                      class="modal-shipments-to-ized__th"
                      data-tour-id="ModalShipmentsToIzed-Column-Stolbec11-11"
                    >
                      <YTooltip
                        class="modal-shipments-to-ized__th-tooltip"
                        position="top-center"
                        :hint="ordersSummaryCurrentEntityReadinessHeader"
                      >
                        <span class="modal-shipments-to-ized__th-tooltip-label">
                          {{ ordersSummaryCurrentEntityReadinessHeader }}
                        </span>
                      </YTooltip>
                    </YTableTh>
                  </template>
                  <template v-else>
                    <YTableTh
                      class="modal-shipments-to-ized__th"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersCustomerordernumber-12"
                    >
                      {{ $tt('orderList.summary.headers.customerOrderNumber') }}
                    </YTableTh>
                    <YTableTh
                      class="modal-shipments-to-ized__th"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersQuantitybycustomerorder-13"
                    >
                      {{
                        $tt('orderList.summary.headers.quantityByCustomerOrder')
                      }}
                    </YTableTh>
                    <YTableTh
                      class="modal-shipments-to-ized__th"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersCustomerorderneed-14"
                    >
                      {{ $tt('orderList.summary.headers.customerOrderNeed') }}
                    </YTableTh>
                    <YTableTh
                      class="modal-shipments-to-ized__th"
                      data-tour-id="ModalShipmentsToIzed-Column-Stolbec15-15"
                    >
                      <YTooltip
                        class="modal-shipments-to-ized__th-tooltip"
                        position="top-center"
                        :hint="ordersSummaryCurrentEntityReadinessHeader"
                      >
                        <span class="modal-shipments-to-ized__th-tooltip-label">
                          {{ ordersSummaryCurrentEntityReadinessHeader }}
                        </span>
                      </YTooltip>
                    </YTableTh>
                  </template>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersStockordernumber-16"
                  >
                    {{ $tt('orderList.summary.headers.stockOrderNumber') }}
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersQuantitybystockorder-17"
                  >
                    {{ $tt('orderList.summary.headers.quantityByStockOrder') }}
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersStockorderneed-18"
                  >
                    {{ $tt('orderList.summary.headers.stockOrderNeed') }}
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-Stolbec19-19"
                  >
                    <YTooltip
                      class="modal-shipments-to-ized__th-tooltip"
                      position="top-center"
                      :hint="ordersSummaryStockOrderReadinessHeader"
                    >
                      <span class="modal-shipments-to-ized__th-tooltip-label">
                        {{ ordersSummaryStockOrderReadinessHeader }}
                      </span>
                    </YTooltip>
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-Stolbec20-20"
                  >
                    <YTooltip
                      class="modal-shipments-to-ized__th-tooltip"
                      position="top-center"
                      :hint="ordersSummaryCurrentEntityRequiredDateHeader"
                    >
                      <span class="modal-shipments-to-ized__th-tooltip-label">
                        {{ ordersSummaryCurrentEntityRequiredDateHeader }}
                      </span>
                    </YTooltip>
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersPlannedincoming-21"
                  >
                    {{ $tt('orderList.summary.headers.plannedIncoming') }}
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersDeficitwithplannedincoming-22"
                  >
                    {{
                      $tt(
                        'orderList.summary.headers.deficitWithPlannedIncoming'
                      )
                    }}
                  </YTableTh>
                  <YTableTh
                    class="modal-shipments-to-ized__th"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistSummaryHeadersDeficit-23"
                  >
                    {{ $tt('orderList.summary.headers.deficit') }}
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #body>
                <template v-if="state.isOrdersSummaryLoading">
                  <YTableRow
                    v-for="rowIndex in 8"
                    :key="`orders-summary-skeleton-row-${rowIndex}`"
                    class="modal-shipments-to-ized__row"
                    data-testid="ModalShipmentsToIzed-OrdersSummary-SkeletonRow"
                  >
                    <YTableTd
                      v-for="columnIndex in 16"
                      :key="columnIndex"
                      class="modal-shipments-to-ized__td"
                    >
                      <YSkeleton class="modal-shipments-to-ized__skeleton" />
                    </YTableTd>
                  </YTableRow>
                </template>

                <template v-else>
                  <YTableRow
                    v-for="row of ordersSummaryTableRows"
                    :key="`${row.positionNumber}-${row.productionTaskId || 'no-pt'}-${row.stockOrderId || 'no-zs'}`"
                    class="modal-shipments-to-ized__row"
                  >
                    <YTableTd
                      v-if="row.isProductionTaskGroupStart"
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isProductionTaskZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.productionTaskRowspan"
                    >
                      <span
                        v-if="row.productionTaskId"
                        v-permission-disabled="PRODUCTION_TASKS_VIEW_PERMISSION"
                        class="link"
                        @click="openProductionTask(row.productionTaskId)"
                      >
                        <ProductionTaskNumber
                          :production-task-id="row.productionTaskId"
                        />
                      </span>

                      <span v-else>-</span>
                    </YTableTd>

                    <YTableTd
                      v-if="row.isProductionTaskGroupStart"
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isProductionTaskZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.productionTaskRowspan"
                    >
                      {{
                        getOrdersSummaryDisplayValue(
                          row.totalQuantityByProductionTask
                        )
                      }}
                    </YTableTd>

                    <YTableTd
                      v-if="row.isProductionTaskGroupStart"
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isProductionTaskZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.productionTaskRowspan"
                    >
                      {{
                        getOrdersSummaryDisplayDate(
                          row.firstPlanReadyDate,
                          true
                        )
                      }}
                    </YTableTd>

                    <YTableTd
                      v-if="row.isPositionGroupStart"
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_group-left-border':
                            !row.isProductionTaskGroupStart,
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isPositionZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.positionRowspan"
                    >
                      {{
                        getOrdersSummaryDisplayValue(row.positionNumber, {
                          zeroAsDash: false
                        })
                      }}
                    </YTableTd>

                    <template v-if="showOrdersSummaryParentPTColumns">
                      <YTableTd
                        v-if="row.isShipmentGroupStart"
                        :class="[
                          'modal-shipments-to-ized__td',
                          'modal-shipments-to-ized__td_center',
                          {
                            'modal-shipments-to-ized__td_not-deficit':
                              row.isShipmentZeroDeficitGroup
                          }
                        ]"
                        :rowspan="row.shipmentRowspan"
                      >
                        <span
                          v-if="row.parentPTNumber"
                          v-permission-disabled="
                            PRODUCTION_TASKS_VIEW_PERMISSION
                          "
                          class="link"
                          @click="openProductionTask(row.parentPTNumber, true)"
                        >
                          <ProductionTaskNumber
                            :production-task-id="row.parentPTNumber"
                          />
                        </span>

                        <span v-else>-</span>
                      </YTableTd>

                      <YTableTd
                        v-if="row.isShipmentGroupStart"
                        :class="[
                          'modal-shipments-to-ized__td',
                          'modal-shipments-to-ized__td_center',
                          {
                            'modal-shipments-to-ized__td_not-deficit':
                              row.isShipmentZeroDeficitGroup
                          }
                        ]"
                        :rowspan="row.shipmentRowspan"
                      >
                        {{ getOrdersSummaryDisplayValue(row.parentPTQuantity) }}
                      </YTableTd>

                      <YTableTd
                        v-if="row.isShipmentGroupStart"
                        :class="[
                          'modal-shipments-to-ized__td',
                          'modal-shipments-to-ized__td_center',
                          {
                            'modal-shipments-to-ized__td_not-deficit':
                              row.isShipmentZeroDeficitGroup
                          }
                        ]"
                        :rowspan="row.shipmentRowspan"
                      >
                        {{
                          getOrdersSummaryDisplayValue(row.totalShipmentNeed, {
                            zeroAsDash: !row.parentPTNumber
                          })
                        }}
                      </YTableTd>

                      <YTableTd
                        v-if="row.isShipmentGroupStart"
                        :class="[
                          'modal-shipments-to-ized__td',
                          'modal-shipments-to-ized__td_center',
                          {
                            'modal-shipments-to-ized__td_not-deficit':
                              row.isShipmentZeroDeficitGroup
                          }
                        ]"
                        :rowspan="row.shipmentRowspan"
                      >
                        <span
                          v-if="
                            isOrdersSummaryRequiredReadyDateClickable(
                              row,
                              getOrdersSummaryDemandRequiredReadyDate(row)
                            )
                          "
                          v-permission-disabled="
                            PRODUCTION_TASKS_VIEW_PERMISSION
                          "
                          class="link"
                          @click="
                            handleOrdersSummaryRequiredReadyDateClick(row)
                          "
                        >
                          {{
                            getOrdersSummaryDisplayDate(
                              getOrdersSummaryDemandRequiredReadyDate(row),
                              true
                            )
                          }}
                        </span>

                        <span v-else>
                          {{
                            getOrdersSummaryDisplayDate(
                              getOrdersSummaryDemandRequiredReadyDate(row),
                              true
                            )
                          }}
                        </span>
                      </YTableTd>
                    </template>

                    <template v-else>
                      <YTableTd
                        v-if="row.isShipmentGroupStart"
                        :class="[
                          'modal-shipments-to-ized__td',
                          'modal-shipments-to-ized__td_center',
                          {
                            'modal-shipments-to-ized__td_not-deficit':
                              row.isShipmentZeroDeficitGroup
                          }
                        ]"
                        :rowspan="row.shipmentRowspan"
                      >
                        {{ row.shipmentNumber || '-' }}
                      </YTableTd>

                      <YTableTd
                        v-if="row.isShipmentGroupStart"
                        :class="[
                          'modal-shipments-to-ized__td',
                          'modal-shipments-to-ized__td_center',
                          {
                            'modal-shipments-to-ized__td_not-deficit':
                              row.isShipmentZeroDeficitGroup
                          }
                        ]"
                        :rowspan="row.shipmentRowspan"
                      >
                        {{
                          getOrdersSummaryDisplayValue(
                            row.totalQuantityByShipment
                          )
                        }}
                      </YTableTd>

                      <YTableTd
                        v-if="row.isShipmentGroupStart"
                        :class="[
                          'modal-shipments-to-ized__td',
                          'modal-shipments-to-ized__td_center',
                          {
                            'modal-shipments-to-ized__td_not-deficit':
                              row.isShipmentZeroDeficitGroup
                          }
                        ]"
                        :rowspan="row.shipmentRowspan"
                      >
                        {{
                          getOrdersSummaryDisplayValue(row.totalShipmentNeed, {
                            zeroAsDash: !row.shipmentId
                          })
                        }}
                      </YTableTd>
                      <YTableTd
                        v-if="row.isShipmentGroupStart"
                        :class="[
                          'modal-shipments-to-ized__td',
                          'modal-shipments-to-ized__td_center',
                          {
                            'modal-shipments-to-ized__td_not-deficit':
                              row.isShipmentZeroDeficitGroup
                          }
                        ]"
                        :rowspan="row.shipmentRowspan"
                      >
                        <span
                          v-if="
                            isOrdersSummaryRequiredReadyDateClickable(
                              row,
                              getOrdersSummaryDemandRequiredReadyDate(row)
                            )
                          "
                          v-permission-disabled="SHIPMENT_ORDERS_VIEW_POLICY"
                          class="link"
                          @click="
                            handleOrdersSummaryRequiredReadyDateClick(row)
                          "
                        >
                          {{
                            getOrdersSummaryDisplayDate(
                              getOrdersSummaryDemandRequiredReadyDate(row),
                              true
                            )
                          }}
                        </span>

                        <span v-else>
                          {{
                            getOrdersSummaryDisplayDate(
                              getOrdersSummaryDemandRequiredReadyDate(row),
                              true
                            )
                          }}
                        </span>
                      </YTableTd>
                    </template>

                    <YTableTd
                      v-if="row.isStockOrderGroupStart"
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_group-left-border':
                            !row.isShipmentGroupStart,
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isStockOrderZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.stockOrderRowspan"
                    >
                      <span
                        v-if="row.stockOrderId"
                        v-permission-disabled="
                          WAREHOUSE_STOCK_ORDERS_VIEW_POLICY
                        "
                        class="link"
                        @click="openScladOrderById(row.stockOrderId)"
                      >
                        {{ row.stockOrderNumber }}
                      </span>

                      <span v-else>-</span>
                    </YTableTd>

                    <YTableTd
                      v-if="row.isStockOrderGroupStart"
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isStockOrderZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.stockOrderRowspan"
                    >
                      {{
                        getOrdersSummaryDisplayValue(
                          row.totalQuantityByStockOrder
                        )
                      }}
                    </YTableTd>

                    <YTableTd
                      v-if="row.isStockOrderGroupStart"
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isStockOrderZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.stockOrderRowspan"
                    >
                      {{
                        getOrdersSummaryDisplayValue(row.totalStockOrderNeed, {
                          zeroAsDash: !row.stockOrderId
                        })
                      }}
                    </YTableTd>

                    <YTableTd
                      v-if="row.isStockOrderGroupStart"
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isStockOrderZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.stockOrderRowspan"
                    >
                      {{
                        getOrdersSummaryDisplayDate(
                          row.warehouseReadinessDate,
                          true
                        )
                      }}
                    </YTableTd>

                    <YTableTd
                      v-if="row.isStockOrderGroupStart"
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isStockOrderZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.stockOrderRowspan"
                    >
                      <span
                        v-if="
                          isOrdersSummaryRequiredReadyDateClickable(
                            row,
                            getOrdersSummaryStockReadinessDate(row)
                          )
                        "
                        class="link"
                        @click="handleOrdersSummaryRequiredReadyDateClick(row)"
                      >
                        {{
                          getOrdersSummaryDisplayDate(
                            getOrdersSummaryStockReadinessDate(row),
                            true
                          )
                        }}
                      </span>

                      <span v-else>
                        {{
                          getOrdersSummaryDisplayDate(
                            getOrdersSummaryStockReadinessDate(row),
                            true
                          )
                        }}
                      </span>
                    </YTableTd>

                    <YTableTd
                      v-if="row.isPlannedIncomingGroupStart"
                      v-number-colored
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isDeficitZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.plannedIncomingRowspan"
                    >
                      <!-- Серым ячейкам показываем 0, сохраняя исходный баланс в строке. -->
                      {{
                        getOrdersSummaryDisplayValue(
                          row.isDeficitZeroDeficitGroup
                            ? 0
                            : Math.max(0, row.totalPlannedIncomingFinal),
                          {
                            zeroAsDash: false
                          }
                        )
                      }}
                    </YTableTd>

                    <YTableTd
                      v-if="row.isDeficitGroupStart"
                      v-number-colored
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isDeficitZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.deficitRowspan"
                    >
                      {{ row.totalDeficitWithPlannedIncoming }}
                    </YTableTd>

                    <YTableTd
                      v-if="row.isDeficitGroupStart"
                      v-number-colored
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_not-deficit':
                            row.isDeficitZeroDeficitGroup
                        }
                      ]"
                      :rowspan="row.deficitRowspan"
                    >
                      {{ row.totalDeficit }}
                    </YTableTd>
                  </YTableRow>

                  <YTableRow
                    class="modal-shipments-to-ized__row modal-shipments-to-ized__row_total"
                  >
                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total modal-shipments-to-ized__td_total-caption"
                      colspan="6"
                    >
                      Итого:
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total"
                    >
                      {{
                        getOrdersSummaryDisplayValue(
                          ordersSummaryTotals.totalOrderNeed,
                          { zeroAsDash: false }
                        )
                      }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total"
                    />

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total"
                    />

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total"
                    >
                      {{
                        getOrdersSummaryDisplayValue(
                          ordersSummaryTotals.totalQuantityByStockOrder,
                          { zeroAsDash: false }
                        )
                      }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total"
                    >
                      {{
                        getOrdersSummaryDisplayValue(
                          ordersSummaryTotals.totalStockOrderNeed,
                          { zeroAsDash: false }
                        )
                      }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total"
                    />

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total"
                    />

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total"
                    />

                    <YTableTd
                      v-number-colored
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total"
                    >
                      {{
                        getOrdersSummaryDisplayValue(
                          ordersSummaryTotals.totalDeficitWithPlannedIncoming,
                          { zeroAsDash: false }
                        )
                      }}
                    </YTableTd>

                    <YTableTd
                      v-number-colored
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_total"
                    >
                      {{
                        getOrdersSummaryDisplayValue(
                          ordersSummaryTotals.totalDeficit,
                          { zeroAsDash: false }
                        )
                      }}
                    </YTableTd>
                  </YTableRow>
                </template>
              </template>
            </YTable>

            <span
              v-else
              class="modal-shipments-to-ized__empty"
              data-testid="ModalShipmentsToIzed-OrdersSummary-Empty"
            >
              {{ $tt('orderList.empty.order') }}
            </span>
          </div>
        </Accordion>

        <Accordion
          v-permission-disabled="ORDERS_LIST_VIEW_POLICY"
          data-tour-id="ModalShipmentsToIzed-Demand-Title"
          title="Потребность"
          :type="AccordionTypeEnum.minor"
          @unmount-toggle="handleDemandToggle"
        >
          <div
            class="modal-shipments-to-ized__block"
            data-testid="ModalShipmentsToIzed-Demand"
          >
            <template
              v-if="
                newState.demandItems.length ||
                state.isDemandItemsLoading ||
                state.isDemandItemsFetchError
              "
            >
              <TableDemandOrder
                :is-fetch-error="state.isDemandItemsFetchError"
                :is-loading="state.isDemandItemsLoading"
                :items="newState.demandItems"
                :parent-highlight-source="
                  props.id && props.type
                    ? { entityId: props.id, entityType: props.type }
                    : null
                "
                :target-entity-type="props.type as IzdType"
                @error-handler="handleDemandToggle(true)"
              />
            </template>

            <span
              v-else
              class="modal-shipments-to-ized__empty"
              data-testid="ModalShipmentsToIzed-noDemand"
            >
              {{ $tt('orderList.empty.order') }}
            </span>
          </div>
        </Accordion>

        <Accordion
          v-permission-disabled="SHIPMENT_ORDERS_VIEW_POLICY"
          data-tour-id="ModalShipmentsToIzed-Title-Block"
          :title="$tt('orderList.blockTitle.customerOrder')"
          :type="AccordionTypeEnum.minor"
          @unmount-toggle="handleCustomerOrdersToggle"
        >
          <div class="modal-shipments-to-ized__block">
            <template
              v-if="
                state.isShipmentItemsLoading ||
                newState.shipmentItems.length ||
                state.isShipmentItemsFetchError
              "
            >
              <TableShipmentOrderParent
                :is-fetch-error="state.isShipmentItemsFetchError"
                :is-loading="state.isShipmentItemsLoading"
                :items="newState.shipmentItems"
                :loading-children-ids="state.loadingShipmentChildrenIds"
                @error-handler="handleCustomerOrdersToggle(true)"
                @load-childrens="handleLoadShipmentsChildren"
              />

              <!-- <p
                v-if="!state.isShipmentItemsLoading"
                class="modal-shipments-to-ized__count"
                data-testid="ModalShipmentsToIzed-TotalLabel"
                data-tour-id="ModalShipmentsToIzed-TotalLabel"
              >
                {{ $tt('orderList.totals.total') }}: {{ countShipment }}
              </p> -->
            </template>

            <span
              v-else
              class="modal-shipments-to-ized__empty"
              data-testid="ModalShipmentsToIzed-noOrders"
            >
              {{ $tt('orderList.empty.order') }}
            </span>
          </div>
        </Accordion>

        <Accordion
          v-if="props.type !== IzdType.product"
          v-permission-disabled="WAREHOUSE_STOCK_ORDERS_VIEW_POLICY"
          data-tour-id="ModalShipmentsToIzed-TitleParentSclad-Orders"
          :title="$t('orderList.blockTitle.parentStorageOrder')"
          :type="AccordionTypeEnum.minor"
          @unmount-toggle="handleParentStockOrdersToggle"
        >
          <div
            class="modal-shipments-to-ized__block"
            data-testid="ModalShipmentsToIzed-ParentScladOrders"
          >
            <template
              v-if="
                state.isStockOrderParentItemsLoading ||
                newState.stockOrderParentItems.length ||
                state.isStockOrderParentItemsFetchError
              "
            >
              <TableStockOrderParent
                :is-fetch-error="state.isStockOrderParentItemsFetchError"
                :is-loading="state.isStockOrderParentItemsLoading"
                :items="newState.stockOrderParentItems"
                :loading-children-ids="state.loadingStockOrderChildrenIds"
                @error-handler="handleParentStockOrdersToggle(true)"
                @load-childrens="handleLoadStockOrderChildren"
                @unmount-change-stock-order-item="
                  unnmountChangeStockOrderItemParent
                "
                @unmount-delete-stock-order="unmountDeleteStockOrderParent"
                @unmount-delete-stock-order-item="
                  unmountDeleteStockOrderItemParent
                "
                @unmount-updated="unmountEditWorkersForIzd"
              />

              <!-- <div
                v-if="!state.isStockOrderParentItemsLoading"
                class="modal-shipments-to-ized__counts"
                data-testid="ModalShipmentsToIzed-ParentScladTotal"
              >
                <p
                  class="modal-shipments-to-ized__count"
                  data-testid="ModalShipmentsToIzed-ParentScladTotalLabel1"
                  data-tour-id="ModalShipmentsToIzed-ParentScladTotalLabel1"
                >
                  {{ $t('orderList.totals.totalByOrders') }}:
                  {{ state.allKolvoParentSclad }}
                </p>

                <p
                  class="modal-shipments-to-ized__count"
                  data-testid="ModalShipmentsToIzed-ParentScladTotal-Label2"
                  data-tour-id="ModalShipmentsToIzed-ParentScladTotal-Label2"
                >
                  {{ $t('orderList.totals.remaining') }}:
                  {{ state.allKolvoLeftToDoParentSclad }}
                </p>
              </div> -->
            </template>

            <span
              v-else
              class="modal-shipments-to-ized__empty"
              data-testid="ModalShipmentsToIzed-noOrdersParentSclad"
            >
              {{ $t('orderList.empty.order') }}
            </span>
          </div>
        </Accordion>

        <Accordion
          v-permission-disabled="WAREHOUSE_STOCK_ORDERS_VIEW_POLICY"
          class="modal-shipments-to-ized__accordion_storage-orders"
          data-tour-id="ModalShipmentsToIzed-TitleSclad-Orders"
          :title="$tt('orderList.blockTitle.storageOrder')"
          :type="AccordionTypeEnum.minor"
          @unmount-toggle="handleStockOrdersToggle"
        >
          <div
            class="modal-shipments-to-ized__block"
            data-testid="ModalShipmentsToIzed-ScladOrders"
          >
            <span v-if="state.isStockOrdersLoading">
              {{ $tt('orderList.summary.loading') }}
            </span>

            <template
              v-else-if="
                state.stockOrders.length || state.isStockOrdersFetchError
              "
            >
              <YTable
                data-testid="ModalShipmentsToIzed-Table-Sclad"
                :is-error="state.isStockOrdersFetchError"
                @error-handler="handleStockOrdersToggle(true)"
              >
                <template #colspan>
                  <!-- № Заказа -->
                  <col style="width: clamp(300px, 680px, 100%)" />

                  <!-- Последнее изменение заказа: дата и время -->
                  <col style="width: 160px" />

                  <!-- Требуемое время готовности -->
                  <col style="width: 160px" />

                  <!-- Дата требуемой готовности склада -->
                  <col style="width: 110px" />

                  <!-- Кол-во сущностей на заказ -->
                  <col style="width: 80px" />

                  <!-- Оприходавано по заказу -->
                  <col style="width: 80px" />

                  <!-- Дефицит на заказ -->
                  <col style="width: 80px" />
                </template>

                <template #head>
                  <YHeadTableRow
                    data-testid="ModalShipmentsToIzed-Thead-RowSclad"
                  >
                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_warehouse"
                      data-testid="ModalShipmentsToIzed-TheadSclad-Number"
                      data-tour-id="ModalShipmentsToIzed-TheadSclad-Number"
                    >
                      {{ $tt('orderList.table.headers.number') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_warehouse"
                      data-testid="ModalShipmentsToIzed-TheadSclad-Date"
                      data-tour-id="ModalShipmentsToIzed-TheadSclad-Date"
                    >
                      {{ $tt('orderList.table.headers.lastOrderChange') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_warehouse"
                      data-testid="ModalShipmentsToIzed-TheadSclad-RequiredTime"
                      data-tour-id="ModalShipmentsToIzed-TheadSclad-RequiredTime"
                    >
                      {{ $tt('orderList.table.headers.requiredTime') }}
                    </YTableTh>

                    <TableThSort
                      v-model="state.sortDescStock"
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_warehouse"
                      data-testid="ModalShipmentsToIzed-TheadSclad-warehouse"
                      data-tour-id="ModalShipmentsToIzed-TheadSclad-warehouse"
                    >
                      <YTooltip
                        class="modal-shipments-to-ized__tooltip"
                        hint="Дата требуемой готовности склада"
                        position="top-right"
                      >
                        Дата требуемой готовности склада
                      </YTooltip>
                    </TableThSort>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_warehouse"
                      data-testid="ModalShipmentsToIzed-TheadSclad-Colvo"
                      data-tour-id="ModalShipmentsToIzed-TheadSclad-Colvo"
                    >
                      Кол-во сущностей на заказ
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_warehouse"
                      data-testid="ModalShipmentsToIzed-TheadSclad-Capitalized"
                      data-tour-id="ModalShipmentsToIzed-TheadSclad-Capitalized"
                    >
                      {{ $tt('orderList.table.headers.arrivedOnOrder') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_warehouse"
                      data-testid="ModalShipmentsToIzed-TheadSclad-deficit"
                      data-tour-id="ModalShipmentsToIzed-TheadSclad-deficit"
                    >
                      Дефицит на заказ
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <YTableRow
                    v-for="work of sortedStockOrders"
                    :key="work.id"
                    class="modal-shipments-to-ized__row"
                    :data-testid="`ModalShipmentsToIzed-TbodySclad-StockOrder${work.id}`"
                    @click="openScladShipments(work)"
                  >
                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodySclad-Number"
                    >
                      {{ work?.stock_order?.number_order }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodySclad-DateOrder"
                    >
                      <!-- Если заказ ещё не изменяли, показываем время его создания. -->
                      {{
                        getLocalDateAndTime(
                          work?.stock_order?.updatedAt ||
                            work?.stock_order?.createdAt
                        )
                      }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodySclad-RequiredTime"
                    >
                      {{ getLocalDateAndTime(work?.calculatedCreateTime) }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center link"
                      data-testid="ModalShipmentsToIzed-TbodySclad-warehouse"
                      @click.stop="handleClickWarehouseReadinessDate(work)"
                    >
                      {{ getLocalDate(work?.warehouse_readiness_date, '-') }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodySclad-CountShipments"
                    >
                      {{ work.count_shipments }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodySclad-CountCreate"
                    >
                      {{ work.count_create }}
                    </YTableTd>

                    <YTableTd
                      v-number-colored
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodySclad-CountCreate"
                    >
                      {{ work.deficitByStockOrderItem }}
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>

              <div
                v-if="!state.isStockOrdersFetchError"
                class="modal-shipments-to-ized__counts"
                data-testid="ModalShipmentsToIzed-ScladTotal"
              >
                <p
                  class="modal-shipments-to-ized__count"
                  data-testid="ModalShipmentsToIzed-ScladTotalLabel1"
                  data-tour-id="ModalShipmentsToIzed-ScladTotalLabel1"
                >
                  {{ $tt('orderList.totals.totalByOrders') }}:
                  {{ state.allKolvoSclad }}
                </p>

                <p
                  class="modal-shipments-to-ized__count"
                  data-testid="ModalShipmentsToIzed-ScladTotal-Label2"
                  data-tour-id="ModalShipmentsToIzed-ScladTotal-Label2"
                >
                  {{ $tt('orderList.totals.remaining') }}:
                  {{ state.allKolvoLeftToDo }}
                </p>
              </div>
            </template>

            <span
              v-else
              class="modal-shipments-to-ized__empty"
              data-testid="ModalShipmentsToIzed-noOrdersSclad"
            >
              {{ $tt('orderList.empty.order') }}
            </span>
          </div>
        </Accordion>

        <Accordion
          v-if="isParentProductionTasksAvailable"
          v-permission-disabled="PRODUCTION_TASKS_VIEW_PERMISSION"
          class="modal-shipments-to-ized__accordion_parent-production-tasks"
          data-tour-id="ModalShipmentsToIzed-ParentProductionTask-Title"
          :title="$tt('orderList.blockTitle.parentProductionTasks')"
          :type="AccordionTypeEnum.minor"
          @unmount-toggle="handleParentProductionTasksToggle"
        >
          <div
            class="modal-shipments-to-ized__block"
            data-testid="ModalShipmentsToIzed-ParentProductionTask"
          >
            <span v-if="state.isParentProductionTasksLoading">
              {{ $tt('orderList.summary.loading') }}
            </span>

            <YTable
              v-else-if="
                state.parentProductionTasks.length ||
                state.isParentProductionTasksFetchError
              "
              class="modal-shipments-to-ized__parent-production-tasks-table"
              data-testid="ModalShipmentsToIzed-ParentProductionTask-Table"
              :is-error="state.isParentProductionTasksFetchError"
              @error-handler="handleParentProductionTasksToggle(true)"
            >
              <template #colspan>
                <col style="width: 36px" />
                <col style="width: 45px" />
                <col style="width: 115px" />
                <col style="width: 180px" />
                <col style="width: 80px" />
                <col style="width: 60px" />
                <col style="width: 85px" />
                <col style="width: 105px" />
                <col style="width: 75px" />
                <col style="width: 75px" />
                <col style="width: 85px" />
                <col style="width: 75px" />
                <col style="width: 80px" />
                <col style="width: 80px" />
              </template>

              <template #head>
                <YHeadTableRow
                  data-testid="ModalShipmentsToIzed-ParentProductionTask-Row"
                >
                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-Actions"
                    data-tour-id="ModalShipmentsToIzed-Column-Stolbec30-30"
                  />

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-Number"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentnumber-31"
                  >
                    {{ $tt('orderList.table.headers.parentNumber') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-Designation"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentdesignation-32"
                  >
                    {{ $tt('orderList.table.headers.parentDesignation') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-Name"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentname-33"
                  >
                    {{ $tt('orderList.table.headers.parentName') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-Photo"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentphoto-34"
                  >
                    {{ $tt('orderList.table.headers.parentPhoto') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-ProductionTaskNumber"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersProductiontasknumber-35"
                  >
                    {{ $tt('orderList.table.headers.productionTaskNumber') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-Date"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersDatecreate-36"
                  >
                    {{ $tt('orderList.table.headers.dateCreate') }}
                  </YTableTh>

                  <TableThSort
                    v-model="state.sortDescParentProductionTasks"
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task-calculated-create-time"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-RequiredTime"
                    data-tour-id="ModalShipmentsToIzed-ParentProductionTask-RequiredTime"
                  >
                    Требуемое время готовности текущей сущности
                  </TableThSort>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-Colvo"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersCounttask-37"
                  >
                    {{ $tt('orderList.table.headers.countTask') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-StockQuantity"
                    data-tour-id="ModalShipmentsToIzed-Column-OstatokNaSklade-38"
                  >
                    Остаток на складе
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-AssembledQuantity"
                    data-tour-id="ModalShipmentsToIzed-Column-SkomplektovannoeKolichestvo-39"
                  >
                    Скомплектованное количество
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-Capitalized"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersPz-40"
                  >
                    {{ $tt('orderList.table.headers.pz') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-Need"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentproductiontaskneed-41"
                  >
                    {{
                      $tt('orderList.table.headers.parentProductionTaskNeed')
                    }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ParentProductionTask-Row-Deficit"
                    data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersParentproductiontaskdeficit-42"
                  >
                    {{
                      $tt('orderList.table.headers.parentProductionTaskDeficit')
                    }}
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #body>
                <YTableRow
                  v-for="(task, taskIndex) of sortedParentProductionTasks"
                  :key="`${task.id}-${task.parentEntityType}-${task.parentEntityId}`"
                  v-permission-disabled="PRODUCTION_TASKS_VIEW_PERMISSION"
                  class="modal-shipments-to-ized__row"
                  :data-testid="`ModalShipmentsToIzed-TbodyParentProductionTask-ProductionTask${task.id}`"
                  @click="openProductionTask(task.id, true)"
                >
                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_parent-actions"
                    :data-testid="`ModalShipmentsToIzed-TbodyParentProductionTask-Actions-${task.id}-${task.parentEntityType}-${task.parentEntityId}`"
                    @click.stop="
                      toggleParentProductionTaskPopover(
                        getParentProductionTaskPopoverKey(task),
                        $event
                      )
                    "
                    @mousedown.stop
                  >
                    <ActionPopover
                      tooltip="Список заказов"
                      :data-testid="`ModalShipmentsToIzed-ParentProductionTask-${task.id}-${task.parentEntityType}-${task.parentEntityId}-Popover`"
                      :is-show="
                        parentProductionTaskPopoverState.popoverOpen[
                          getParentProductionTaskPopoverKey(task)
                        ]
                      "
                      :options="getParentProductionTaskPopoverOptions(task)"
                      @close="
                        closeParentProductionTaskPopover(
                          getParentProductionTaskPopoverKey(task)
                        )
                      "
                    />
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-Number"
                  >
                    {{ taskIndex + 1 }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-Designation"
                  >
                    {{ task.parentDesignation || '-' }}
                  </YTableTd>

                  <YTableTd
                    v-permission-disabled="
                      getCatalogEntityViewPermission(task.parentEntityType)
                    "
                    class="modal-shipments-to-ized__td"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-Name"
                    @click.stop="openParentInformation(task)"
                  >
                    <TableNameCell :is-link="task.parentEntityId !== undefined">
                      {{ task.parentName || '-' }}
                    </TableNameCell>
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_parent-photo"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-Photo"
                  >
                    <TableImage
                      class="modal-shipments-to-ized__parent-photo"
                      :ava-alt="task.parentName || ''"
                      :ava-path="task.parentAvatar || ''"
                    />
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-ProductionTaskNumber"
                  >
                    <ProductionTaskNumber :production-task-id="task.id" />
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-DateOrder"
                  >
                    {{ getLocalDate(task.due_data) }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-RequiredTime"
                  >
                    {{ getLocalDateAndTime(task.plan_ready_time, true) }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-CountShipments"
                  >
                    {{ task.quantity }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-StockQuantity"
                  >
                    {{ task.parentStockQuantity ?? 0 }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-AssembledQuantity"
                  >
                    {{ task.parentAssembledQuantity ?? 0 }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-CountCreate"
                  >
                    {{ 0 }}
                  </YTableTd>

                  <YTableTd
                    v-if="
                      isParentProductionTaskCommonFieldsGroupStart(taskIndex)
                    "
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-Need"
                    :rowspan="getParentProductionTaskCommonFieldsRowspan(task)"
                  >
                    {{ getParentProductionTaskNeed(task) }}
                  </YTableTd>

                  <YTableTd
                    v-if="
                      isParentProductionTaskCommonFieldsGroupStart(taskIndex)
                    "
                    v-number-colored
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentProductionTask-Deficit"
                    :rowspan="getParentProductionTaskCommonFieldsRowspan(task)"
                  >
                    {{ getParentProductionTaskDeficit(task) }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>

            <span
              v-else
              class="modal-shipments-to-ized__empty"
              data-testid="ModalShipmentsToIzed-ParentProductionTask-NoOrders"
            >
              {{ $tt('orderList.empty.tasks') }}
            </span>
          </div>
        </Accordion>

        <Accordion
          v-permission-disabled="PRODUCTION_TASKS_VIEW_PERMISSION"
          class="modal-shipments-to-ized__accordion_production-tasks"
          data-tour-id="ModalShipmentsToIzed-ProductionTask-Title"
          :title="$tt('orderList.blockTitle.productionTasks')"
          :type="AccordionTypeEnum.minor"
          @unmount-toggle="handleProductionTasksToggle"
        >
          <div
            class="modal-shipments-to-ized__block"
            data-testid="ModalShipmentsToIzed-ProductionTask"
          >
            <span v-if="state.isProductionTasksLoading">
              {{ $tt('orderList.summary.loading') }}
            </span>

            <YTable
              v-else-if="
                state.productionTasks.length ||
                state.isProductionTasksFetchError
              "
              ref="productionTasksDragTable"
              class="production-queue-drag-enabled modal-shipments-to-ized__tasks-drag-table"
              data-testid="ModalShipmentsToIzed-ProductionTask-Table"
              :is-error="state.isProductionTasksFetchError"
              @error-handler="handleProductionTasksToggle(true)"
            >
              <template #colspan>
                <col style="width: 44px" />
                <col style="width: 44px" />
                <col style="width: clamp(100px, 635px, 100%)" />
                <col style="width: 150px" />
                <col style="width: 150px" />
                <col style="width: 150px" />
                <col style="width: 150px" />
              </template>

              <template #head>
                <YHeadTableRow
                  data-testid="ModalShipmentsToIzed-ProductionTask-Row"
                >
                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ProductionTask-Row-Drag"
                    data-tour-id="ModalShipmentsToIzed-Column-Stolbec43-43"
                  />

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ProductionTask-Row-Actions"
                    data-tour-id="ModalShipmentsToIzed-Column-Stolbec44-44"
                  />

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ProductionTask-Row-Number"
                    data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Number"
                  >
                    {{ $tt('orderList.table.headers.number') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ProductionTask-Row-Date"
                    data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Date"
                  >
                    {{ $tt('orderList.table.headers.dateCreate') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task-calculated-create-time"
                    data-testid="ModalShipmentsToIzed-ProductionTask-Row-Date"
                    data-tour-id="ModalShipmentsToIzed-ProductionTask-RequiredTime"
                  >
                    Требуемое время готовности
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ProductionTask-Row-Colvo"
                    data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Colvo"
                  >
                    {{ $tt('orderList.table.headers.countTask') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                    data-testid="ModalShipmentsToIzed-ProductionTask-Row-Capitalized"
                    data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Capitalized"
                  >
                    {{ $tt('orderList.table.headers.pz') }}
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #body-group>
                <Draggable
                  v-bind="productionQueueDragOptions"
                  handle=".drag-handle_active"
                  item-key="id"
                  tag="tbody"
                  :disabled="state.isProductionTaskReordering"
                  :group="productionQueueDragGroup"
                  :model-value="state.productionTasks"
                  :move="canMoveProductionTaskRow"
                  @change="handleProductionTaskOrderChange"
                  @end="stopQueueDrag"
                  @start="startQueueDrag"
                  @unchoose="stopQueueDrag"
                >
                  <template #item="{ element: task }">
                    <YTableRow class="modal-shipments-to-ized__row">
                      <YTableTd
                        class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_production-task-drag"
                        :class="{
                          'drag-handle_active':
                            !task.ban && !state.isProductionTaskReordering
                        }"
                        :data-testid="`ModalShipmentsToIzed-TbodyProductionTask-Drag-${task.id}`"
                        @mousedown.stop
                      >
                        <YIcon
                          v-if="!task.ban"
                          color="var(--text-light-color)"
                          name="move"
                        />
                      </YTableTd>

                      <YTableTd
                        class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center modal-shipments-to-ized__td_parent-actions"
                        :data-testid="`ModalShipmentsToIzed-TbodyProductionTask-Actions-${task.id}`"
                        @click.stop="
                          !task.parent_production_task_id &&
                            toggleProductionTaskPopover(
                              getProductionTaskPopoverKey(task),
                              $event
                            )
                        "
                        @mousedown.stop
                      >
                        <div
                          class="modal-shipments-to-ized__production-task-actions"
                        >
                          <YPopover
                            v-if="!task.parent_production_task_id"
                            v-permission-disabled="
                              PRODUCTION_TASKS_VIEW_PERMISSION
                            "
                            tooltip="Разделить ПЗ"
                            :data-testid="`ModalShipmentsToIzed-ProductionTask-${task.id}-Popover`"
                            :is-show="
                              productionTaskPopoverState.popoverOpen[
                                getProductionTaskPopoverKey(task)
                              ]
                            "
                            :options="getProductionTaskPopoverOptions(task)"
                            @close="
                              closeProductionTaskPopover(
                                getProductionTaskPopoverKey(task)
                              )
                            "
                          />
                        </div>
                      </YTableTd>

                      <YTableTd
                        class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                        data-testid="ModalShipmentsToIzed-TbodyProductionTask-Number"
                      >
                        <div
                          class="modal-shipments-to-ized__production-task-number"
                        >
                          <span
                            v-permission-disabled="
                              PRODUCTION_TASKS_VIEW_PERMISSION
                            "
                            class="link"
                            @click.stop="openProductionTask(task.id)"
                          >
                            <ProductionTaskNumber
                              :production-task-id="task.id"
                            />
                          </span>
                        </div>
                      </YTableTd>

                      <YTableTd
                        class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                        data-testid="ModalShipmentsToIzed-TbodyProductionTask-DateOrder"
                      >
                        {{ getLocalDate(task.due_data) }}
                      </YTableTd>

                      <YTableTd
                        class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                        data-testid="ModalShipmentsToIzed-TbodyProductionTask-DateOrder"
                      >
                        {{
                          getLocalDateAndTime(
                            getProductionTaskPlanReadyDate(task),
                            true
                          )
                        }}
                      </YTableTd>

                      <YTableTd
                        class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                        data-testid="ModalShipmentsToIzed-TbodyProductionTask-CountShipments"
                      >
                        {{ task.quantity }}
                      </YTableTd>

                      <YTableTd
                        class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                        data-testid="ModalShipmentsToIzed-TbodyProductionTask-CountCreate"
                      >
                        {{ task.countCreated }}
                      </YTableTd>
                    </YTableRow>
                  </template>
                </Draggable>
              </template>
            </YTable>

            <span
              v-else
              class="modal-shipments-to-ized__empty"
              data-testid="ModalShipmentsToIzed-ProductionTask-NoOrders"
            >
              {{ $tt('orderList.empty.tasks') }}
            </span>
          </div>
        </Accordion>

        <Accordion
          v-if="!props.onlyByerOrder && type === EntityTypes.material"
          v-permission-disabled="getCatalogEntityViewPermission(props.type)"
          class="modal-shipments-to-ized__accordion_deliveries"
          data-tour-id="ModalShipmentsToIzed-Deliveries-Title"
          :title="$tt('orderList.blockTitle.deliveries')"
          :type="AccordionTypeEnum.minor"
          @unmount-toggle="handleDeliveriesToggle"
        >
          <div
            class="modal-shipments-to-ized__block"
            data-testid="ModalShipmentsToIzed-DeliveryList"
          >
            <span v-if="state.isDeliveriesLoading">
              {{ $tt('orderList.summary.loading') }}
            </span>

            <template
              v-else-if="
                state.deliveriesList.length || state.isDeliveriesFetchError
              "
            >
              <YTable
                data-testid="ModalShipmentsToIzed-DeliveryList-Table"
                :is-error="state.isDeliveriesFetchError"
                @error-handler="handleDeliveriesToggle(true)"
              >
                <template #colspan>
                  <!-- № Заказа -->
                  <col style="width: clamp(100px, 430px, 100%)" />

                  <!-- Дата создания -->
                  <col style="width: 90px" />

                  <!-- Кол-во материалов на заказ -->
                  <col style="width: 80px" />

                  <!-- ЕИ -->
                  <col style="width: 50px" />

                  <!-- Оприходо-вано по заказу -->
                  <col style="width: 140px" />

                  <!-- Поставщик -->
                  <col style="width: 140px" />
                </template>

                <template #head>
                  <YHeadTableRow
                    data-testid="ModalShipmentsToIzed-DeliveryList-Row"
                  >
                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Number"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersNumber-50"
                    >
                      {{ $tt('orderList.table.headers.number') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Date"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersDatecreate-51"
                    >
                      {{ $tt('orderList.table.headers.dateCreate') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Colvo"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersCountdelivery-52"
                    >
                      {{ $tt('orderList.table.headers.countDelivery') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Colvo"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersMeasurementunit-53"
                    >
                      {{ $tt('orderList.table.headers.measurementUnit') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Shipped"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersShippeddelivery-54"
                    >
                      {{ $tt('orderList.table.headers.shippedDelivery') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Company"
                      data-tour-id="ModalShipmentsToIzed-Column-OrderlistTableHeadersProvider-55"
                    >
                      {{ $tt('orderList.table.headers.provider') }}
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <YTableRow
                    v-for="delivery of state.deliveriesList"
                    :key="delivery.id"
                    class="modal-shipments-to-ized__row"
                    :data-testid="`ModalShipmentsToIzed-TbodyDeliveryList-Delivery`"
                  >
                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodyDeliveryList-Number"
                    >
                      {{ delivery.id }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodyDeliveryList-DateOrder"
                    >
                      {{ getLocalDate(delivery.dateCreated, '-') }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodyDeliveryList-CountShipments"
                    >
                      {{ delivery.countEntityInDelivery }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodyDeliveryList-Unit"
                    >
                      {{ delivery.unit || '-' }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                      data-testid="ModalShipmentsToIzed-TbodyDeliveryList-CountShipped"
                    >
                      {{ delivery.shippedEntityInDelivery }}
                    </YTableTd>

                    <YTableTd
                      class="modal-shipments-to-ized__td link"
                      data-testid="ModalShipmentsToIzed-TbodyDeliveryList-Provider"
                      @click="handleClickOnCompany(delivery.company.id)"
                    >
                      {{ delivery.company.name }}
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>

              <div class="modal-shipments-to-ized__results">
                <p
                  class="modal-shipments-to-ized__count"
                  data-testid="ModalShipmentsToIzed-TotalLabel"
                >
                  {{ $tt('orderList.totals.totalPieces') }}:
                  {{ deliveriesCount }}
                </p>

                <p
                  class="modal-shipments-to-ized__count"
                  data-testid="ModalShipmentsToIzed-TotalLabel"
                >
                  {{ $tt('orderList.totals.onTheWayPieces') }}:
                  {{ deliveriesRemainingCount }}
                </p>
              </div>
            </template>

            <span
              v-else
              class="modal-shipments-to-ized__empty"
              data-testid="ModalShipmentsToIzed-DeliveryList-NoOrders"
            >
              {{ $tt('orderList.empty.delivery') }}
            </span>
          </div>
        </Accordion>
      </section>

      <ModalNeedShipmentsToSclad
        :id="props?.id"
        :acess="hasAcess"
        :data-testid="`ModalShipmentsToIzed-ModalNeedShipmentsToSclad${state.shipmentsId}`"
        :open="state.isShowBelongin"
        :type="IzdType[props.type]"
        @unmount-close="unmountCloseModal"
      />

      <ModalOneProductionTaskNew
        :id="state.selectProductionTaskId"
        decomposition-only
        :data-testid="`ModalShipmentsToIzed-ModalOneProductionTask${state.selectProductionTaskId}`"
        :initial-split-entity-id="
          state.selectProductionTaskDecompositionEntityId
        "
        :open="state.isShowProductionModal"
        :parent-highlight-source="state.parentHighlightSource"
        @unmount-close="unmountCloseModal"
        @unmount-updated="refreshProductionTaskData"
      />

      <ModalShipments
        :data-testid="`ModalShipmentsToIzed-ModalShipments${state.shipmentsId}`"
        :id-shipments="state.shipmentsId"
        :open="state.isShowShipmentModal"
        @unmount-close="unmountCloseModal"
      />

      <ModalProductionTaskByParents
        :id="props.id"
        :data-testid="`ModalShipmentsToIzed-ModalProductionTaskByParents${props.id}`"
        :open="state.isShowProductionTaskByParentsModal"
        :type="props.type as IzdType"
        @unmount-close="unmountCloseModal"
      />

      <Teleport to="body">
        <ModalProduct
          :id="state.selectedParentId"
          :open="state.isShowParentProductModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedParentId"
          :open="state.isShowParentDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedParentId"
          :open="state.isShowParentCbedModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>

      <ModalWorker
        data-testid="ModalShipmentsToIzed-ModalWorker"
        :acess="props.acess"
        :open="state.isShowModalScladOrder"
        :stock-order-id="state.selectScladOrderId"
        @unmount-change-stock-order-item="unnmountChangeStockOrderItem"
        @unmount-close="unmountCloseModal"
        @unmount-delete-stock-order="unmountDeleteStockOrder"
        @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
      />

      <ModalCompany
        :id="state.selectCompanyId"
        :open="state.isShowCompanyModal"
        @close="unmountCloseModal"
      />

      <ModalWorkersForIzd
        :izd="state.workersFotIzd"
        :open="state.isShowWorkersForIzd"
        :type="state.workersFotIzd.type"
        @unmount-close="unmountCloseModal"
        @unmount-update="unmountEditWorkersForIzd"
      />

      <Teleport to="body">
        <ParentOrdersModal
          v-if="state.isShowParentOrdersModal"
          :id="state.selectedParentOrdersId"
          :key="`${state.selectedParentOrdersType}-${state.selectedParentOrdersId}`"
          :data-testid="`${props.dataTestid}-ParentOrders-${state.selectedParentOrdersId}`"
          :type="state.selectedParentOrdersType"
          @unmount-change-stock-order-item="unnmountChangeStockOrderItem"
          @unmount-close="closeParentOrdersModal"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
          @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
        />
      </Teleport>
    </template>

    <template #bottom>
      <div class="modal-shipments-to-ized__bottom">
        <YButton
          class="modal-shipments-to-ized__button"
          data-testid="ModalShipmentsToIzed-ButtonClose"
          data-tour-id="ModalShipmentsToIzed-Button-Zakryt-1"
          type="outline"
          @click="destroyModalF"
        >
          Закрыть
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных Единиц => колонка заказы => список заказов
 * [DiscoveryConditions]:
 * Кликнул на "добавить заказ" => "список заказов"
 */

import {
  reactive,
  onMounted,
  computed,
  watch,
  defineAsyncComponent,
  useTemplateRef
} from 'vue';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import type { IResourceQueueOrderChange } from '@/components/ProductionTask/interface/resource-production-queue';
import type {
  IProductionQueueDragGroup,
  IProductionQueueDragMoveEvent
} from '@/components/ProductionTask/interface/production-queue-drag';
import { Table } from '@pksep/yui';
import Draggable from 'vuedraggable';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import useCbed from '@/api/cbed';
import useDetal from '@/api/detal';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import {
  IDeliverieToIzed,
  IStockOrderItemWithRequiredReadinessTime,
  IModalShipmentsToIzedEmit,
  IModalShipmentsToIzedProps
} from '@/components/Sclad/interfaces/interfaces';
import type { IProductionTaskByEntity } from '@/api/interface/production-task-by-entity.interface';
import type { IRelativesProductionTaskResponse } from '@/api/interface/relatives-production-task.interface';
import type {
  TModalShipmentsToIzedLazyTable,
  TOrdersSummaryByEntityRow,
  TOrdersSummaryTableRow,
  TOrdersSummaryTotals,
  TSortableItem
} from '@/components/Sclad/interfaces/modal-shipments-to-ized.types';
import {
  PRODUCTION_TASKS_VIEW_PERMISSION,
  SHIPMENT_ORDERS_VIEW_POLICY,
  WAREHOUSE_CBED_DEFICIT_PERMISSIONS,
  WAREHOUSE_STOCK_ORDERS_VIEW_POLICY
} from '@/utils/permissions/permission-policies';
import { usePermissionsStore } from '@/stores/permissions';
import {
  EntityTypes,
  EnumEntityDeliveryItem,
  IzdType,
  ModelMaterialShipmentsDelivery,
  ModelMaterialShipmentsResponse,
  ModelStockOrder,
  ModelStockOrderItem,
  moreMinusNum,
  Neo4jEntityTypes,
  Neo4jRelativesStairs,
  Neo4jRelativesStairsResponse,
  openInNewTab,
  PlanningOrderAccordionNode,
  PromisePoolService
} from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';
import type { IProductionTaskHighlightEntity } from '@/components/Production/interface/parent-highlight';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalProductionTaskByParents from '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue';
import useMaterials from '@/api/materials';
import { isClientError } from '@pksep/reqi';
import { isAbortError, showMessage } from '@/utils';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import { useTour } from '@/extensions/use-tour';
import { modalShipmentsToIzedTour } from './modal-shipments-to-ized.tour';
import ModalWorkersForIzd from '@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue';
import { $tt } from '@/utils/translate';
import TableThSort from '@/UI/Table/TableThSort.vue';
import useShipments from '@/api/shipments';
import useProductionTask from '@/api/production-task';
import { groupOrdersSummaryByParent } from '@/components/ProductionTask/extensions/group-orders-summary-by-parent';
import useStockOrder from '@/api/stock-order';
import useNeo4j from '@/api/neo4j';
import TableStockOrderParent from '@/components/modals/ModalShipmentToIzed/TableStockOrderParent.vue';
import TableShipmentOrderParent from '@/components/modals/ModalShipmentToIzed/TableShipmentOrderParent.vue';
import TableDemandOrder from '@/components/modals/ModalShipmentToIzed/TableDemandOrder.vue';
import {
  IStockOrderParentMetrics,
  ITableDemandOrderItem,
  ITableShipmentOrderParentItem,
  ITableStockOrderParentItem
} from '@/components/modals/ModalShipmentToIzed/interface';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import TableImage from '@/UI/TableImage.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import usePlanning from '@/api/planning';
import { useRouter } from 'vue-router';
import usePopover from '@/extensions/popover/use-popover';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const permissionsStore = usePermissionsStore();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const router = useRouter();

const {
  fetchMaterialById,
  fetchShipmentAndOrders,
  fetchGetRelativesProductionTask: fetchMaterialRelativesProductionTasks
} = useMaterials();
const { fetchGetRelativesProductionTask: fetchCbedRelativesProductionTasks } =
  useCbed();
const { fetchGetRelativesProductionTask: fetchDetalRelativesProductionTasks } =
  useDetal();
const { fetchGetStockOrderItems } = useStockOrder();
const { fetchGetRelativesStairs } = useNeo4j();
const { fetchGetPlanningOrderDocuments } = usePlanning();

const { fetchGetShipmentItemsByEntity } = useShipments();
const {
  fetchOrdersSummaryByEntity,
  fetchProductionTasksByEntity,
  fetchProductionTasksByFirstLevelParents,
  fetchReorderProductionTasks
} = useProductionTask();

const ordersSummaryLongHeaderLineClamp = 3;
const ordersSummaryCurrentEntityReadinessHeader =
  'Требуемое время готовности текущей сущности';
const ordersSummaryStockOrderReadinessHeader =
  'Требуемое время готовности по ЗС';
const ordersSummaryCurrentEntityRequiredDateHeader =
  'Дата требуемой готовности текущей сущности';

const props = withDefaults(defineProps<IModalShipmentsToIzedProps>(), {
  open: undefined
});
const emit = defineEmits<IModalShipmentsToIzedEmit>();

const ParentOrdersModal = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const {
  closePopover: closeParentProductionTaskPopover,
  state: parentProductionTaskPopoverState,
  togglePopover: toggleParentProductionTaskPopover
} = usePopover();
const {
  closePopover: closeProductionTaskPopover,
  state: productionTaskPopoverState,
  togglePopover: toggleProductionTaskPopover
} = usePopover();

const newState = reactive<{
  shipmentItems: ITableShipmentOrderParentItem[];
  stockOrderParentItems: ITableStockOrderParentItem[];
  neo4jItems: Neo4jRelativesStairsResponse;
  demandItems: ITableDemandOrderItem[];
}>({
  shipmentItems: [],
  stockOrderParentItems: [],
  neo4jItems: { shipments: [], stockOrders: [] },
  demandItems: []
});

const shipmentDeficitByOrderId = new Map<number, number>();

// const countShipment = computed(() => {
//   return newState.shipmentItems.reduce(
//     (acc, item) => acc + item.countOnOrder,
//     0
//   );
// });

const asignType: Record<string, IzdType> = {
  Product: IzdType.product,
  Cbed: IzdType.cbed,
  Detal: IzdType.detal,
  Material: IzdType.material
};

const state = reactive({
  shipmentsId: null as number | null,
  stockOrders: [] as IStockOrderItemWithRequiredReadinessTime[],
  allKolvo: 0,
  allKolvoSclad: 0,
  allKolvoParentSclad: 0,
  openModal: false,
  allKolvoLeftToDo: 0,
  allKolvoLeftToDoParentSclad: 0,

  selectScladOrderId: null,
  selectCompanyId: null,
  isShowModalScladOrder: false,
  isShowProductionModal: false,
  parentHighlightSource: null as IProductionTaskHighlightEntity | null,
  isShowShipmentModal: false,
  isShowProductionTaskByParentsModal: false,
  isShowCompanyModal: false,
  isShowWorkersForIzd: false,
  selectedParentId: null as number | null,
  isShowParentProductModal: false,
  isShowParentDetalModal: false,
  isShowParentCbedModal: false,
  selectedParentOrdersId: null as number | null,
  selectedParentOrdersType: null as EntityTypes | null,
  isShowParentOrdersModal: false,
  loader: true,
  isMainFetchError: false,
  isShipmentItemsLoading: false,
  isShipmentItemsFetchError: false,
  isDemandItemsLoading: false,
  isDemandItemsFetchError: false,
  isStockOrdersLoading: false,
  isStockOrdersFetchError: false,
  isParentProductionTasksLoading: false,
  isParentProductionTasksFetchError: false,
  isProductionTasksLoading: false,
  isProductionTasksFetchError: false,
  isDeliveriesLoading: false,
  isDeliveriesFetchError: false,
  isShipmentItemsLoaded: false,
  isDemandItemsLoaded: false,
  isStockOrderParentItemsLoaded: false,
  isStockOrdersLoaded: false,
  isParentProductionTasksLoaded: false,
  isProductionTasksLoaded: false,
  isDeliveriesLoaded: false,
  isRelativesStairsLoaded: false,
  loadingShipmentChildrenIds: [] as Array<string | number>,
  isStockOrderParentItemsLoading: false,
  isStockOrderParentItemsFetchError: false,
  loadingStockOrderChildrenIds: [] as Array<string | number>,

  izdels: null,
  isShowBelongin: false,
  parentProductionTasks: [] as IProductionTaskByEntity[],
  productionTasks: [] as IProductionTaskByEntity[],
  draggedProductionTaskId: null as number | null,
  isProductionTaskReordering: false,
  ordersSummaryByProductionTask: [] as TOrdersSummaryByEntityRow[],
  ordersSummaryTotals: getEmptyOrdersSummaryTotals(),
  selectProductionTaskId: null,
  selectProductionTaskDecompositionEntityId: null as number | null,
  workersFotIzd: {
    id: null,
    type: null,
    name: '',
    designation: ''
  },
  deliveriesList: [] as IDeliverieToIzed[],
  sortDescStock: false,
  sortDescParentProductionTasks: false as boolean | undefined,
  isOrdersSummaryLoading: false
});

let relativesStairsPromise: Promise<Neo4jRelativesStairsResponse> | null = null;

const { sortedShipmentsAndWorkings } = useShipmentsForIzd(state);

const hasAcess = computed(() =>
  permissionsStore.canRequirement(WAREHOUSE_CBED_DEFICIT_PERMISSIONS.update)
);

const isParentProductionTasksAvailable = computed(() =>
  [EntityTypes.cbed, EntityTypes.detal, EntityTypes.material].includes(
    props.type as EntityTypes
  )
);

/**
 * Загружает и кеширует дерево родителей для ленивых таблиц заказов.
 */
const getRelativesStairs = async (): Promise<Neo4jRelativesStairsResponse> => {
  if (!relativesStairsPromise) {
    relativesStairsPromise = fetchGetRelativesStairs(
      props.type as IzdType,
      props.id
    )
      .then(result => {
        newState.neo4jItems = result;
        state.isRelativesStairsLoaded = true;
        return result;
      })
      .catch(error => {
        relativesStairsPromise = null;
        throw error;
      });
  }

  return relativesStairsPromise;
};

const { startThisTour } = useTour(
  'modal-shipments-to-ized',
  modalShipmentsToIzedTour
);

/**
 * Считает общее количество материала по активным поставкам в штуках.
 */
const deliveriesCount = computed(() => {
  return state.deliveriesList.reduce((sum, delivery) => {
    return sum + Number(delivery.totalQty || 0);
  }, 0);
});

/**
 * Считает остаток материала в пути по активным поставкам в штуках.
 */
const deliveriesRemainingCount = computed(() => {
  return state.deliveriesList.reduce((sum, delivery) => {
    return sum + Number(delivery.remainingQty || 0);
  }, 0);
});

function getEmptyOrdersSummaryTotals(): TOrdersSummaryTotals {
  return {
    totalOrderNeed: 0,
    totalQuantityByStockOrder: 0,
    totalStockOrderNeed: 0,
    totalDeficitWithPlannedIncoming: 0,
    totalDeficit: 0
  };
}

const normalizeOrdersSummaryRows = (
  rows: TOrdersSummaryByEntityRow[]
): TOrdersSummaryByEntityRow[] => {
  return rows.map(item => ({
    ...item,
    planReadyDate: item.planReadyDate || null,
    warehouseReadinessDate: item.warehouseReadinessDate || null,
    stockReadinessDate: item.stockReadinessDate || null,
    shipmentWarehouseReadinessDate: item.shipmentWarehouseReadinessDate || null
  }));
};

/**
 * Загружает актуальные строки и итоги сводной таблицы для текущей сущности.
 */
const loadOrdersSummary = async (): Promise<void> => {
  // Сводка ПЗ не запрашивается при доступе только к другим разделам заказов.
  if (!permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION))
    return;
  // Материалы не имеют сводной таблицы по производственным заданиям.
  if (props.type === EntityTypes.material) return;

  // Один пакетный запрос возвращает как строки, так и рассчитанные итоги.
  const result = await fetchOrdersSummaryByEntity(
    props.type as IzdType,
    props.id
  );

  // Подменяем готовый набор целиком, чтобы объединённые ячейки пересчитались синхронно.
  state.ordersSummaryByProductionTask = normalizeOrdersSummaryRows(
    result?.rows || []
  );
  state.ordersSummaryTotals = {
    totalOrderNeed: Number(result?.totalOrderNeed || 0),
    totalQuantityByStockOrder: Number(result?.totalQuantityByStockOrder || 0),
    totalStockOrderNeed: Number(result?.totalStockOrderNeed || 0),
    totalDeficitWithPlannedIncoming: Number(
      result?.totalDeficitWithPlannedIncoming || 0
    ),
    totalDeficit: Number(result?.totalDeficit || 0)
  };
};

const sortByDate = <T extends TSortableItem>(
  items: T[],
  isDesc: boolean | undefined,
  getDate: (item: T) => string | null | undefined
): T[] => {
  if (isDesc === undefined) return items;

  const copyArr = JSON.parse(JSON.stringify(items));

  return copyArr.sort((a: T, b: T) => {
    const aDate = getDate(a);
    const bDate = getDate(b);

    if (bDate && aDate) {
      const aTime = new Date(aDate).getTime();
      const bTime = new Date(bDate).getTime();

      return isDesc ? bTime - aTime : aTime - bTime;
    }

    if (bDate && !aDate) {
      return isDesc ? -1 : 1;
    }

    if (!bDate && aDate) {
      return isDesc ? 1 : -1;
    }

    return 0;
  });
};

const sortedStockOrders = computed(() =>
  sortByDate(
    state.stockOrders,
    state.sortDescStock,
    item => item.warehouse_readiness_date
  )
);

const hasOrdersSummaryTable = computed(() =>
  [EntityTypes.product, EntityTypes.cbed, EntityTypes.detal].includes(
    props.type as EntityTypes
  )
);

const showOrdersSummaryParentPTColumns = computed(() =>
  [EntityTypes.cbed, EntityTypes.detal].includes(props.type as EntityTypes)
);

/**
 * Собирает данные сводной таблицы по номеру родительского ПЗ.
 */
const ordersSummaryDataByParentProductionTask = computed(() =>
  groupOrdersSummaryByParent(state.ordersSummaryByProductionTask)
);

/**
 * Возвращает потребность родительского ПЗ из сводной таблицы.
 */
const getParentProductionTaskNeed = (task: IProductionTaskByEntity): number => {
  // Для материалов сводная таблица недоступна, поэтому сохраняем прежнее значение.
  if (!showOrdersSummaryParentPTColumns.value) {
    return Number(task.needsByProductionTask || 0);
  }

  // Потребность является общей для всех родителей внутри одного ПЗ.
  return (
    ordersSummaryDataByParentProductionTask.value.needByProductionTask.get(
      task.id
    ) ?? 0
  );
};

/**
 * Возвращает дефицит родительского ПЗ из сводной таблицы.
 */
const getParentProductionTaskDeficit = (
  task: IProductionTaskByEntity
): number => {
  // Для материалов сводная таблица недоступна, поэтому сохраняем прежнее значение.
  if (!showOrdersSummaryParentPTColumns.value) {
    return Number(task.deficitByTask || 0);
  }

  // Для сборок и деталей единственным источником является колонка сводной таблицы.
  return (
    ordersSummaryDataByParentProductionTask.value.deficitByProductionTask.get(
      task.id
    ) ?? 0
  );
};

/**
 * Сортирует родительские ПЗ и сохраняет всех родителей одного ПЗ рядом.
 */
const sortedParentProductionTasks = computed(() => {
  // Сначала применяем выбранное пользователем направление сортировки по дате.
  const sortedTasks = sortByDate(
    state.parentProductionTasks,
    state.sortDescParentProductionTasks,
    item => item.plan_ready_time
  );
  // Map сохраняет порядок первого появления ПЗ после сортировки.
  const tasksByProductionTaskId = new Map<number, IProductionTaskByEntity[]>();

  sortedTasks.forEach(task => {
    // Все родительские строки одного ПЗ складываем в одну визуальную группу.
    const productionTaskGroup = tasksByProductionTaskId.get(task.id);

    if (productionTaskGroup) {
      productionTaskGroup.push(task);
      return;
    }

    tasksByProductionTaskId.set(task.id, [task]);
  });

  // Разворачиваем группы обратно в плоский массив для существующего YTable.
  return Array.from(tasksByProductionTaskId.values()).flat();
});

/**
 * Считает количество родительских строк, занимаемых общими ячейками каждого ПЗ.
 */
const parentProductionTaskRowspanById = computed(() => {
  // Ключом остается номер ПЗ, потому что потребность и дефицит общие для родителей.
  const rowspanByProductionTaskId = new Map<number, number>();

  sortedParentProductionTasks.value.forEach(task => {
    // Увеличиваем rowspan на каждую уникальную строку родителя этого ПЗ.
    rowspanByProductionTaskId.set(
      task.id,
      Number(rowspanByProductionTaskId.get(task.id) || 0) + 1
    );
  });

  return rowspanByProductionTaskId;
});

/**
 * Проверяет, является ли строка первой строкой визуальной группы ПЗ.
 */
const isParentProductionTaskCommonFieldsGroupStart = (
  taskIndex: number
): boolean => {
  // Первая строка таблицы всегда начинает группу.
  if (taskIndex === 0) return true;

  // После группировки новая группа начинается при смене номера ПЗ.
  return (
    sortedParentProductionTasks.value[taskIndex - 1]?.id !==
    sortedParentProductionTasks.value[taskIndex]?.id
  );
};

/**
 * Возвращает rowspan общих ячеек потребности и дефицита родительского ПЗ.
 */
const getParentProductionTaskCommonFieldsRowspan = (
  task: IProductionTaskByEntity
): number => {
  // Для одиночной строки используем стандартный rowspan, равный единице.
  return parentProductionTaskRowspanById.value.get(task.id) ?? 1;
};

const getOrdersSummaryGroupId = (
  row: TOrdersSummaryByEntityRow
): number | null => {
  return showOrdersSummaryParentPTColumns.value
    ? row.parentPTNumber
    : row.shipmentId;
};

/**
 * Возвращает номер ПЗ как единый ключ его визуальной группы.
 */
const getOrdersSummaryProductionTaskGroupId = (
  row: TOrdersSummaryByEntityRow
): number | null => {
  // Строка без явной ПЗ получает визуальную группу отдельным правилом ниже.
  if (!row.productionTaskId) return null;

  // Дата и связанный заказ не разделяют строки одного и того же ПЗ.
  return row.productionTaskId;
};

/**
 * Возвращает визуальную группу дочерней ПЗ для строки сводной таблицы.
 */
const getOrdersSummaryVisualProductionTaskGroupId = (
  rows: TOrdersSummaryByEntityRow[],
  index: number
): number | null => {
  // productionTaskId=null означает непокрытый ПЗ остаток и всегда образует
  // самостоятельную строку «-», даже внутри той же родительской потребности.
  return getOrdersSummaryProductionTaskGroupId(rows[index]);
};

/**
 * Находит самую раннюю корректную дату требуемой готовности.
 */
const getEarliestOrdersSummaryPlanReadyDate = (
  dates: Array<string | Date | null>
): TOrdersSummaryByEntityRow['planReadyDate'] => {
  // Храним исходное значение, чтобы не менять формат данных из API.
  let earliestDate: string | Date | null = null;
  let earliestTimestamp = Number.POSITIVE_INFINITY;

  dates.forEach(date => {
    // Пустая дата не участвует в выборе минимального значения.
    if (!date) return;

    const currentTimestamp = new Date(date).getTime();

    // Некорректную дату пропускаем, а более позднюю не подменяем.
    if (
      Number.isNaN(currentTimestamp) ||
      currentTimestamp >= earliestTimestamp
    ) {
      return;
    }

    // Запоминаем самое раннее найденное значение и его timestamp.
    earliestDate = date;
    earliestTimestamp = currentTimestamp;
  });

  return earliestDate as TOrdersSummaryByEntityRow['planReadyDate'];
};

const getOrdersSummaryGroupRangeByIndex = <T,>(
  rows: T[],
  index: number,
  getGroupId: (row: T) => string | number | null
): { start: number; end: number } | null => {
  const groupId = getGroupId(rows[index]);

  if (!groupId) return null;

  let start = index;
  let end = index;

  while (start - 1 >= 0 && getGroupId(rows[start - 1]) === groupId) {
    start -= 1;
  }

  while (end + 1 < rows.length && getGroupId(rows[end + 1]) === groupId) {
    end += 1;
  }

  return { start, end };
};

/**
 * Добавляет даты всех строк затронутой сущности в список дат ПЗ.
 */
const addOrdersSummaryTouchedRangeDates = (
  dates: Array<string | Date | null>,
  rows: TOrdersSummaryByEntityRow[],
  range: { start: number; end: number } | null,
  getDate: (row: TOrdersSummaryByEntityRow) => string | Date | null
): void => {
  // Пустой диапазон не содержит источников даты.
  if (!range) return;

  rows.slice(range.start, range.end + 1).forEach(row => {
    // Берём даты всей объединённой сущности, включая строки вне диапазона ПЗ.
    dates.push(getDate(row));
  });
};

/**
 * Дата ПЗ берется из видимых источников внутри этой ПЗ: родителя/заказа или ЗС.
 */
const getVisibleOrdersSummaryPlanReadyDate = (
  rows: TOrdersSummaryByEntityRow[],
  productionTaskRowIndexes: number[]
): TOrdersSummaryByEntityRow['planReadyDate'] => {
  const visibleDates: Array<string | Date | null> = [];

  productionTaskRowIndexes.forEach(sourceRowIndex => {
    const demandGroupRange = getOrdersSummaryGroupRangeByIndex(
      rows,
      sourceRowIndex,
      getOrdersSummaryVisualDemandGroupId
    );
    const stockOrderGroupRange = getOrdersSummaryGroupRangeByIndex(
      rows,
      sourceRowIndex,
      getOrdersSummaryStockOrderGroupId
    );

    // Учитываем самую раннюю дату всей затронутой потребности.
    addOrdersSummaryTouchedRangeDates(
      visibleDates,
      rows,
      demandGroupRange,
      getOrdersSummaryDemandRequiredReadyDate
    );

    // Учитываем самую раннюю дату всего затронутого заказа склада.
    addOrdersSummaryTouchedRangeDates(
      visibleDates,
      rows,
      stockOrderGroupRange,
      getOrdersSummaryStockReadinessDate
    );
  });

  return getEarliestOrdersSummaryPlanReadyDate(visibleDates);
};

const getOrdersSummaryGroupQuantity = (
  row: TOrdersSummaryByEntityRow
): number => {
  return Number(
    (showOrdersSummaryParentPTColumns.value
      ? row.parentPTQuantity
      : row.quantityByShipment) || 0
  );
};

const getOrdersSummaryGroupNeed = (row: TOrdersSummaryByEntityRow): number => {
  return Number(
    (showOrdersSummaryParentPTColumns.value
      ? row.parentPTNeed
      : row.shipmentNeed) || 0
  );
};

const getOrdersSummaryStockOrderGroupId = (
  row: TOrdersSummaryByEntityRow
): string | null => {
  if (!row.stockOrderId) return null;

  const orderGroupId = getOrdersSummaryGroupId(row);

  return `stock-order-${row.stockOrderId}-${orderGroupId || 'without-order'}`;
};

const getOrdersSummaryDeficitGroupId = (
  row: TOrdersSummaryTableRow
): string | null => {
  const stockOrderGroupId = getOrdersSummaryStockOrderGroupId(row);

  if (stockOrderGroupId) return stockOrderGroupId;

  const orderGroupId = getOrdersSummaryGroupId(row);

  if (orderGroupId) return `order-${orderGroupId}`;

  return null;
};

const isZeroDeficitOrdersSummaryRow = (
  row: TOrdersSummaryByEntityRow
): boolean => {
  return Number(row.deficit || 0) === 0;
};

/**
 * Находит визуальный диапазон ПЗ в первых трёх колонках. Серые строки без ПЗ
 * могут находиться внутри диапазона: их правые колонки остаются отдельными,
 * а общая ячейка ПЗ проходит через них единым rowspan.
 */
const getOrdersSummaryProductionTaskVisualRange = (
  rows: TOrdersSummaryByEntityRow[],
  startIndex: number
): { endIndex: number; productionTaskRowIndexes: number[] } | null => {
  const productionTaskId = getOrdersSummaryVisualProductionTaskGroupId(
    rows,
    startIndex
  );

  if (!productionTaskId) return null;

  const productionTaskRowIndexes = [startIndex];
  let endIndex = startIndex;
  let searchIndex = startIndex + 1;

  while (searchIndex < rows.length) {
    let nextProductionTaskIndex = searchIndex;

    while (
      nextProductionTaskIndex < rows.length &&
      !getOrdersSummaryVisualProductionTaskGroupId(
        rows,
        nextProductionTaskIndex
      ) &&
      isZeroDeficitOrdersSummaryRow(rows[nextProductionTaskIndex])
    ) {
      nextProductionTaskIndex += 1;
    }

    if (
      nextProductionTaskIndex >= rows.length ||
      getOrdersSummaryVisualProductionTaskGroupId(
        rows,
        nextProductionTaskIndex
      ) !== productionTaskId
    ) {
      break;
    }

    productionTaskRowIndexes.push(nextProductionTaskIndex);
    endIndex = nextProductionTaskIndex;
    searchIndex = nextProductionTaskIndex + 1;
  }

  return { endIndex, productionTaskRowIndexes };
};

const getOrdersSummaryDisplayValue = (
  value: string | number | null | undefined,
  options?: {
    zeroAsDash?: boolean;
  }
): string | number => {
  const zeroAsDash = options?.zeroAsDash !== false;

  if (value === null || value === undefined || value === '') return '-';
  if (zeroAsDash && Number(value) === 0) return '-';

  return value;
};

const getOrdersSummaryDisplayDate = (
  value: string | Date | null | undefined,
  withTime = false
): string => {
  if (!value) return '-';

  return withTime ? getLocalDateAndTime(value, true) : getLocalDate(value, '-');
};

const getOrdersSummaryDemandRequiredReadyDate = (
  row: TOrdersSummaryByEntityRow
): string | Date | null => {
  return showOrdersSummaryParentPTColumns.value
    ? row.parentReadinessDate || null
    : row.shipmentReadinessDate || null;
};

const isEmptyOrdersSummaryDemandGroup = (
  row: TOrdersSummaryByEntityRow
): boolean => {
  return (
    !getOrdersSummaryGroupId(row) &&
    !getOrdersSummaryGroupQuantity(row) &&
    !getOrdersSummaryGroupNeed(row) &&
    !getOrdersSummaryDemandRequiredReadyDate(row)
  );
};

const getOrdersSummaryVisualDemandGroupId = (
  row: TOrdersSummaryByEntityRow
): string | null => {
  const demandGroupId = getOrdersSummaryGroupId(row);

  if (demandGroupId) return `demand-${demandGroupId}`;
  if (!isEmptyOrdersSummaryDemandGroup(row)) return null;

  const stockOrderGroupId = getOrdersSummaryStockOrderGroupId(row);

  return stockOrderGroupId ? `empty-demand-${stockOrderGroupId}` : null;
};

const getOrdersSummaryStockReadinessDate = (
  row: TOrdersSummaryByEntityRow
): string | Date | null => row.stockReadinessDate || null;

const isOrdersSummaryRequiredReadyDateClickable = (
  row: TOrdersSummaryByEntityRow,
  date: string | Date | null | undefined
): boolean => {
  if (!date) return false;

  if (showOrdersSummaryParentPTColumns.value) {
    return Boolean(row.parentPTNumber);
  }

  return Boolean(row.shipmentId);
};

const handleOrdersSummaryRequiredReadyDateClick = (
  row: TOrdersSummaryByEntityRow
): void => {
  if (showOrdersSummaryParentPTColumns.value) {
    if (
      !row.parentPTNumber ||
      !permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION)
    )
      return;

    state.isShowProductionTaskByParentsModal = true;
    return;
  }

  if (
    !row.shipmentId ||
    !permissionsStore.canRequirement(SHIPMENT_ORDERS_VIEW_POLICY)
  )
    return;

  state.shipmentsId = row.shipmentId;
  state.isShowShipmentModal = true;
};

/**
 * Формирует строки сводной таблицы и метаданные объединённых ячеек.
 */
const ordersSummaryTableRows = computed<TOrdersSummaryTableRow[]>(() => {
  const result: TOrdersSummaryTableRow[] = [];
  const rows = state.ordersSummaryByProductionTask || [];

  for (let index = 0; index < rows.length; ) {
    const currentRow = rows[index];

    const productionTaskVisualRange = getOrdersSummaryProductionTaskVisualRange(
      rows,
      index
    );

    if (!productionTaskVisualRange) {
      result.push({
        ...currentRow,
        productionTaskRowspan: 1,
        isProductionTaskGroupStart: true,
        isProductionTaskZeroDeficitGroup:
          isZeroDeficitOrdersSummaryRow(currentRow),
        totalQuantityByProductionTask: currentRow.quantityByProductionTask,
        firstPlanReadyDate: currentRow.planReadyDate,
        positionRowspan: 1,
        isPositionGroupStart: true,
        isPositionZeroDeficitGroup: isZeroDeficitOrdersSummaryRow(currentRow),
        shipmentRowspan: 1,
        isShipmentGroupStart: true,
        isShipmentZeroDeficitGroup: isZeroDeficitOrdersSummaryRow(currentRow),
        totalQuantityByShipment: getOrdersSummaryGroupQuantity(currentRow),
        totalShipmentNeed: getOrdersSummaryGroupNeed(currentRow),
        stockOrderRowspan: 1,
        isStockOrderGroupStart: true,
        isStockOrderZeroDeficitGroup: isZeroDeficitOrdersSummaryRow(currentRow),
        totalQuantityByStockOrder: currentRow.quantityByStockOrder,
        totalStockOrderNeed: currentRow.stockOrderNeed,
        deficitRowspan: 1,
        isDeficitGroupStart: true,
        isDeficitZeroDeficitGroup: isZeroDeficitOrdersSummaryRow(currentRow),
        totalDeficitWithPlannedIncoming: currentRow.deficitWithPlannedIncoming,
        totalDeficit: currentRow.deficit,
        totalPlannedIncomingFinal: currentRow.plannedIncomingFinal,
        plannedIncomingRowspan: 1,
        isPlannedIncomingGroupStart: true
      });
      index += 1;
      continue;
    }

    const groupRows = rows.slice(index, productionTaskVisualRange.endIndex + 1);
    const productionTaskRows =
      productionTaskVisualRange.productionTaskRowIndexes.map(
        rowIndex => rows[rowIndex]
      );

    const totalQuantityByProductionTask = productionTaskRows.reduce(
      (sum, row) => sum + Number(row.quantityByProductionTask || 0),
      0
    );
    const firstPlanReadyDate = getVisibleOrdersSummaryPlanReadyDate(
      rows,
      productionTaskVisualRange.productionTaskRowIndexes
    );

    groupRows.forEach((row, groupIndex) => {
      result.push({
        ...row,
        productionTaskRowspan: groupIndex === 0 ? groupRows.length : 0,
        isProductionTaskGroupStart: groupIndex === 0,
        isProductionTaskZeroDeficitGroup: productionTaskRows.every(
          isZeroDeficitOrdersSummaryRow
        ),
        totalQuantityByProductionTask,
        firstPlanReadyDate,
        positionRowspan: 1,
        isPositionGroupStart: true,
        isPositionZeroDeficitGroup: isZeroDeficitOrdersSummaryRow(row),
        shipmentRowspan: 1,
        isShipmentGroupStart: true,
        isShipmentZeroDeficitGroup: isZeroDeficitOrdersSummaryRow(row),
        totalQuantityByShipment: getOrdersSummaryGroupQuantity(row),
        totalShipmentNeed: getOrdersSummaryGroupNeed(row),
        stockOrderRowspan: 1,
        isStockOrderGroupStart: true,
        isStockOrderZeroDeficitGroup: isZeroDeficitOrdersSummaryRow(row),
        totalQuantityByStockOrder: row.quantityByStockOrder,
        totalStockOrderNeed: row.stockOrderNeed,
        deficitRowspan: 1,
        isDeficitGroupStart: true,
        isDeficitZeroDeficitGroup: isZeroDeficitOrdersSummaryRow(row),
        totalDeficitWithPlannedIncoming: row.deficitWithPlannedIncoming,
        totalDeficit: row.deficit,
        totalPlannedIncomingFinal: row.plannedIncomingFinal,
        plannedIncomingRowspan: 1,
        isPlannedIncomingGroupStart: true
      });
    });

    index = productionTaskVisualRange.endIndex + 1;
  }

  for (let index = 0; index < result.length; ) {
    const currentRow = result[index];
    const currentGroupId = getOrdersSummaryVisualDemandGroupId(currentRow);

    if (!currentGroupId) {
      currentRow.shipmentRowspan = 1;
      currentRow.isShipmentGroupStart = true;
      currentRow.isShipmentZeroDeficitGroup =
        isZeroDeficitOrdersSummaryRow(currentRow);
      currentRow.totalQuantityByShipment =
        getOrdersSummaryGroupQuantity(currentRow);
      currentRow.totalShipmentNeed = getOrdersSummaryGroupNeed(currentRow);
      index += 1;
      continue;
    }

    const shipmentRows: TOrdersSummaryTableRow[] = [currentRow];
    let nextIndex = index + 1;

    while (
      nextIndex < result.length &&
      getOrdersSummaryVisualDemandGroupId(result[nextIndex]) === currentGroupId
    ) {
      shipmentRows.push(result[nextIndex]);
      nextIndex += 1;
    }

    const totalQuantityByShipment = Math.max(
      ...shipmentRows.map(getOrdersSummaryGroupQuantity)
    );
    const totalShipmentNeed = shipmentRows.reduce(
      (sum, row) => sum + getOrdersSummaryGroupNeed(row),
      0
    );

    shipmentRows.forEach((row, groupIndex) => {
      row.shipmentRowspan = groupIndex === 0 ? shipmentRows.length : 0;
      row.isShipmentGroupStart = groupIndex === 0;
      row.isShipmentZeroDeficitGroup = shipmentRows.every(
        isZeroDeficitOrdersSummaryRow
      );
      row.totalQuantityByShipment = totalQuantityByShipment;
      row.totalShipmentNeed = totalShipmentNeed;
    });

    index = nextIndex;
  }

  for (let index = 0; index < result.length; ) {
    const currentRow = result[index];
    const currentStockOrderGroupId =
      getOrdersSummaryStockOrderGroupId(currentRow);

    if (!currentStockOrderGroupId) {
      currentRow.stockOrderRowspan = 1;
      currentRow.isStockOrderGroupStart = true;
      currentRow.isStockOrderZeroDeficitGroup =
        isZeroDeficitOrdersSummaryRow(currentRow);
      currentRow.totalQuantityByStockOrder = currentRow.quantityByStockOrder;
      currentRow.totalStockOrderNeed = currentRow.stockOrderNeed;
      index += 1;
      continue;
    }

    const stockOrderRows: TOrdersSummaryTableRow[] = [currentRow];
    let nextIndex = index + 1;

    while (
      nextIndex < result.length &&
      getOrdersSummaryStockOrderGroupId(result[nextIndex]) ===
        currentStockOrderGroupId
    ) {
      stockOrderRows.push(result[nextIndex]);
      nextIndex += 1;
    }

    const totalStockOrderNeed = stockOrderRows.reduce(
      (sum, row) => sum + Number(row.stockOrderNeed || 0),
      0
    );

    stockOrderRows.forEach((row, groupIndex) => {
      row.stockOrderRowspan = groupIndex === 0 ? stockOrderRows.length : 0;
      row.isStockOrderGroupStart = groupIndex === 0;
      row.isStockOrderZeroDeficitGroup = stockOrderRows.every(
        isZeroDeficitOrdersSummaryRow
      );
      row.totalQuantityByStockOrder = currentRow.quantityByStockOrder;
      row.totalStockOrderNeed = totalStockOrderNeed;
    });

    index = nextIndex;
  }

  for (let index = 0; index < result.length; ) {
    const currentRow = result[index];
    const currentDeficitGroupId = getOrdersSummaryDeficitGroupId(currentRow);

    if (!currentDeficitGroupId) {
      currentRow.deficitRowspan = 1;
      currentRow.isDeficitGroupStart = true;
      currentRow.isDeficitZeroDeficitGroup =
        isZeroDeficitOrdersSummaryRow(currentRow);
      currentRow.totalDeficitWithPlannedIncoming =
        currentRow.deficitWithPlannedIncoming;
      currentRow.totalDeficit = currentRow.deficit;
      index += 1;
      continue;
    }

    const deficitRows: TOrdersSummaryTableRow[] = [currentRow];
    let nextIndex = index + 1;

    while (
      nextIndex < result.length &&
      getOrdersSummaryDeficitGroupId(result[nextIndex]) ===
        currentDeficitGroupId
    ) {
      deficitRows.push(result[nextIndex]);
      nextIndex += 1;
    }

    const totalDeficitWithPlannedIncoming = deficitRows.reduce(
      (sum, row) => sum + Number(row.deficitWithPlannedIncoming || 0),
      0
    );
    const totalDeficit = deficitRows.reduce(
      (sum, row) => sum + Number(row.deficit || 0),
      0
    );

    deficitRows.forEach((row, groupIndex) => {
      row.deficitRowspan = groupIndex === 0 ? deficitRows.length : 0;
      row.isDeficitGroupStart = groupIndex === 0;
      row.isDeficitZeroDeficitGroup = deficitRows.every(
        isZeroDeficitOrdersSummaryRow
      );
      row.totalDeficitWithPlannedIncoming = totalDeficitWithPlannedIncoming;
      row.totalDeficit = totalDeficit;
    });

    index = nextIndex;
  }

  // Плановый приход отображается одним значением на визуальную группу. Для
  // группы используем баланс после ее последней API-строки.
  for (let index = 0; index < result.length; ) {
    const currentRow = result[index];
    const currentDeficitGroupId = getOrdersSummaryDeficitGroupId(currentRow);

    if (!currentDeficitGroupId) {
      currentRow.plannedIncomingRowspan = 1;
      currentRow.isPlannedIncomingGroupStart = true;
      currentRow.totalPlannedIncomingFinal = currentRow.plannedIncomingFinal;
      index += 1;
      continue;
    }

    const plannedIncomingRows: TOrdersSummaryTableRow[] = [currentRow];
    let nextIndex = index + 1;

    while (
      nextIndex < result.length &&
      getOrdersSummaryDeficitGroupId(result[nextIndex]) ===
        currentDeficitGroupId
    ) {
      plannedIncomingRows.push(result[nextIndex]);
      nextIndex += 1;
    }

    const totalPlannedIncomingFinal = Number(
      plannedIncomingRows.at(-1)?.plannedIncomingFinal || 0
    );

    plannedIncomingRows.forEach((row, groupIndex) => {
      row.plannedIncomingRowspan =
        groupIndex === 0 ? plannedIncomingRows.length : 0;
      row.isPlannedIncomingGroupStart = groupIndex === 0;
      row.totalPlannedIncomingFinal = totalPlannedIncomingFinal;
    });

    index = nextIndex;
  }

  // Срощенная ячейка подсвечивается только по своему вертикальному диапазону:
  // если каждая строка внутри rowspan без дефицита, значит прилегающие
  // строки слева/справа тоже визуально серые и сам merged-блок можно красить.
  const isZeroDeficitOrdersSummaryRowRange = (
    startIndex: number,
    rowspan: number
  ): boolean => {
    if (rowspan <= 1) return isZeroDeficitOrdersSummaryRow(result[startIndex]);

    return result
      .slice(startIndex, startIndex + rowspan)
      .every(isZeroDeficitOrdersSummaryRow);
  };

  result.forEach(row => {
    const hasDemandGroup = Boolean(getOrdersSummaryGroupId(row));
    const hasStockOrderGroup = Boolean(getOrdersSummaryStockOrderGroupId(row));

    if (hasDemandGroup) {
      row.positionRowspan = row.shipmentRowspan;
      row.isPositionGroupStart = row.isShipmentGroupStart;
      return;
    }

    if (hasStockOrderGroup) {
      row.positionRowspan = row.stockOrderRowspan;
      row.isPositionGroupStart = row.isStockOrderGroupStart;
      return;
    }

    row.positionRowspan = 1;
    row.isPositionGroupStart = true;
  });

  result.forEach((row, index) => {
    row.isPositionZeroDeficitGroup = isZeroDeficitOrdersSummaryRowRange(
      index,
      row.positionRowspan
    );
    row.isProductionTaskZeroDeficitGroup = isZeroDeficitOrdersSummaryRowRange(
      index,
      row.productionTaskRowspan
    );
    row.isShipmentZeroDeficitGroup = isZeroDeficitOrdersSummaryRowRange(
      index,
      row.shipmentRowspan
    );
    row.isStockOrderZeroDeficitGroup = isZeroDeficitOrdersSummaryRowRange(
      index,
      row.stockOrderRowspan
    );
    row.isDeficitZeroDeficitGroup = isZeroDeficitOrdersSummaryRowRange(
      index,
      row.deficitRowspan
    );
  });
  let visiblePositionNumber = 0;

  return result.map(row => {
    if (row.isPositionGroupStart) visiblePositionNumber += 1;

    return {
      ...row,
      positionNumber: row.isPositionGroupStart ? visiblePositionNumber : null
    };
  });
});

const ordersSummaryTotals = computed(() => state.ordersSummaryTotals);

/**
 * Собирает даты готовности ПЗ из уже рассчитанных строк сводной таблицы.
 */
const ordersSummaryPlanReadyDateByProductionTask = computed(() => {
  // Map позволяет получить дату каждой ПЗ без повторного обхода таблицы в шаблоне.
  const planReadyDateByProductionTask = new Map<
    number,
    TOrdersSummaryByEntityRow['planReadyDate']
  >();

  ordersSummaryTableRows.value.forEach(row => {
    // Дата объединённой ячейки хранится в первой строке визуальной группы ПЗ.
    if (!row.isProductionTaskGroupStart || !row.productionTaskId) return;

    planReadyDateByProductionTask.set(
      row.productionTaskId,
      row.firstPlanReadyDate
    );
  });

  return planReadyDateByProductionTask;
});

/**
 * Возвращает для таблицы ПЗ ту же дату, которая показана в сводной таблице.
 */
const getProductionTaskPlanReadyDate = (
  task: IProductionTaskByEntity
): Date | string | null => {
  // Материалы не имеют сводной таблицы, поэтому сохраняют прежний источник даты.
  if (!hasOrdersSummaryTable.value) return task.plan_ready_time;

  // Наличие ключа важно: null из сводной должен отображаться прочерком без fallback.
  if (ordersSummaryPlanReadyDateByProductionTask.value.has(task.id)) {
    return (
      ordersSummaryPlanReadyDateByProductionTask.value.get(task.id) || null
    );
  }

  // ПЗ без строки сводной сохраняет доступную дату серверного списка.
  return task.plan_ready_time;
};

const destroyModalF = (): void => {
  state.openModal = false;
  emit('unmount-close');
};

const unmountDeleteStockOrderParent = (stockOrder: ModelStockOrder): void => {
  newState.stockOrderParentItems = newState.stockOrderParentItems.filter(
    item => item.stockOrderId !== stockOrder.id
  );

  emit('unmount-delete-stock-order', stockOrder);
};

const unmountDeleteStockOrderItemParent = (
  stockOrderItem: ModelStockOrderItem
): void => {
  emit('unmount-delete-stock-order-item', stockOrderItem);
};

const unnmountChangeStockOrderItem = (
  newItem: ModelStockOrderItem,
  oldItem: ModelStockOrderItem
): void => {
  emit('unmount-change-stock-order-item', newItem, oldItem);
};

const unmountDeleteStockOrder = (stockOrder: ModelStockOrder): void => {
  state.stockOrders = state.stockOrders.filter(
    item => item.stock_order_id !== stockOrder.id
  );

  emit('unmount-delete-stock-order', stockOrder);
};

const unmountDeleteStockOrderItem = (
  stockOrderItem: ModelStockOrderItem
): void => {
  emit('unmount-delete-stock-order-item', stockOrderItem);
};

const unnmountChangeStockOrderItemParent = (
  newItem: ModelStockOrderItem,
  oldItem: ModelStockOrderItem
): void => {
  emit('unmount-change-stock-order-item', newItem, oldItem);
};

const unmountCloseModal = (): void => {
  state.selectCompanyId = null;
  state.selectedParentId = null;
  state.isShowBelongin = false;
  state.isShowProductionModal = false;
  state.selectProductionTaskDecompositionEntityId = null;
  state.isShowShipmentModal = false;
  state.isShowProductionTaskByParentsModal = false;
  state.isShowCompanyModal = false;
  state.isShowWorkersForIzd = false;
  state.isShowModalScladOrder = false;
  state.isShowParentProductModal = false;
  state.isShowParentDetalModal = false;
  state.isShowParentCbedModal = false;
  state.shipmentsId = null;
};

const unmountEditWorkersForIzd = async (): Promise<void> => {
  reset();
  computedShipments();
};

/**
 * Обрабатывает клик на компанию
 *
 * Открывает модальное окно компании
 * @param id
 */
const handleClickOnCompany = (id: number): void => {
  state.selectCompanyId = id;
  state.isShowCompanyModal = true;
};

const handleClickWarehouseReadinessDate = (
  stockOrderItem: ModelStockOrderItem
): void => {
  const id =
    stockOrderItem.product_id ||
    stockOrderItem.cbed_id ||
    stockOrderItem.detal_id;

  state.workersFotIzd = {
    id,
    type: stockOrderItem.type,
    name: state.izdels?.name,
    designation: state.izdels?.designation
  };

  state.isShowWorkersForIzd = true;
};

const openNeedsShipmentsToSclad = (): void => {
  state.isShowBelongin = true;
};

const openComplectKits = (): void => {
  if (!props.id || !props.type) return;

  let childType: Neo4jEntityTypes;

  switch (props.type) {
    case IzdType.product:
      childType = Neo4jEntityTypes.product;
      break;
    case IzdType.cbed:
      childType = Neo4jEntityTypes.cbed;
      break;
    case IzdType.detal:
      childType = Neo4jEntityTypes.detal;
      break;
    case IzdType.material:
      childType = Neo4jEntityTypes.material;
      break;
    default:
      return;
  }

  const route = router.resolve({
    name: 'complect-kit',
    params: {
      childId: props.id,
      childType
    }
  });

  openInNewTab(route.fullPath);
};

const openScladOrderById = (stockOrderId: number | null): void => {
  if (
    !stockOrderId ||
    !permissionsStore.canRequirement(WAREHOUSE_STOCK_ORDERS_VIEW_POLICY)
  )
    return;

  state.selectScladOrderId = stockOrderId;
  state.isShowModalScladOrder = true;
};

const openScladShipments = (work: any): void => {
  if (!work?.stock_order?.id) return;

  openScladOrderById(work.stock_order.id);
};

const getDeliveriesList = (
  deliveries: ModelMaterialShipmentsDelivery[],
  idEntity: number,
  type: EnumEntityDeliveryItem = EnumEntityDeliveryItem.material
): IDeliverieToIzed[] => {
  const result: IDeliverieToIzed[] = [];

  deliveries.forEach(delivery => {
    const item = delivery.delivery_position_list.find(
      item => item.entityId === idEntity && item.type === type
    );

    if (!item) return;

    result.push({
      id: delivery.id,
      company: delivery.company,
      countEntityInDelivery: item.quantity,
      dateCreated: delivery.createdAt,
      numberOrder: delivery.number_order,
      totalQty: Number(delivery.totalQty) || 0,
      remainingQty: Number(delivery.remainingQty) || 0,
      unit: item.unit,
      shippedEntityInDelivery: item.shipped
    });
  });

  return result;
};

/** Преобразует заказ покупателя в строку с общим дефицитом текущей сущности. */
const getShipmentParentItem = (
  item: any,
  isRelative: boolean,
  neo4jChildrens?: Neo4jRelativesStairs[],
  parentLoadedId?: string | number
): ITableShipmentOrderParentItem => {
  // Для текущей сущности показываем дефицит с учетом всех ее заказов.
  const globalDeficit = shipmentDeficitByOrderId.get(item.id);

  return {
    id: item.id,
    loadedId: `${parentLoadedId ? `${parentLoadedId}-` : ''}${item.id}-${item.entityId}`,
    calculatedCreateTime: item.calculatedCreateTime,
    countOnOrder: item.countPerShipment,
    dateOrderd: item.shipmentOrderDate,
    deficitOnOrder: globalDeficit ?? item.deficitForOrder,
    demand: item.needForOrder,
    designation: item.designation,
    image: item.avatar,
    name: item.name,
    numberCustomerOrder: item.shipmentNumber,
    entityCalculatedCreateTime: item.entityCalculatedCreateTime,
    plannedShipmentDate: item.plannedShipmentDate,
    warehouseReadinessDate: item.warehouseReadinessDate,
    description: item.description,
    attention: item.attention,
    discontinued: item.discontinued,
    childrens: [],
    neo4jChildrens: neo4jChildrens || [],
    entityId: item.entityId,
    type: item.entityType,
    isRelative
  };
};

/** Возвращает три показателя складского заказа для относительной ветки. */
const getStockOrderParentMetrics = (item: any): IStockOrderParentMetrics => {
  // Приводим каждое значение к числу, чтобы сохранить нули и избежать NaN.
  return {
    demand: Number(item.needForOrder || 0),
    comingOrder: Number(item.count_create || 0),
    deficitOnOrder: Number(item.deficitForOrder || 0)
  };
};

/** Суммирует показатели всех заказов, найденных в относительной ветке. */
const sumStockOrderParentMetrics = (items: any[]): IStockOrderParentMetrics => {
  // Складываем только три колонки, которые объединяются на первом уровне.
  return items.reduce<IStockOrderParentMetrics>(
    (total, item) => {
      const metrics = getStockOrderParentMetrics(item);

      // Добавляем показатели очередной строки к общему значению ветки.
      return {
        demand: total.demand + metrics.demand,
        comingOrder: total.comingOrder + metrics.comingOrder,
        deficitOnOrder: total.deficitOnOrder + metrics.deficitOnOrder
      };
    },
    { demand: 0, comingOrder: 0, deficitOnOrder: 0 }
  );
};

/** Находит все узлы дерева, непосредственно связанные с текущей сущностью. */
const getRelativeStockOrderNodes = (
  node: Neo4jRelativesStairs
): Neo4jRelativesStairs[] => {
  // Узел с isRelative завершает нужную часть своей ветки.
  if (node.isRelative) return [node];

  // Продолжаем поиск по всем дочерним направлениям дерева.
  return node.childrens.flatMap(getRelativeStockOrderNodes);
};

/** Проверяет, что узел дерева является текущей открытой сущностью, а не ее родителем. */
const isCurrentEntityStockOrderNode = (node: Neo4jRelativesStairs): boolean => {
  return asignType[node.itemType] === props.type && node.itemId === props.id;
};

/**
 * Возвращает только реальные родительские узлы для таблицы ЗСР.
 */
const getTopLevelStockOrderParentNodes = (): Neo4jRelativesStairs[] => {
  return newState.neo4jItems.stockOrders.flatMap(node =>
    isCurrentEntityStockOrderNode(node) ? node.childrens : [node]
  );
};

/**
 * Преобразует складской заказ родителя в строку древовидной таблицы.
 */
const getStockOrderParentItem = (
  item: any,
  isRelative: boolean,
  neo4jChildrens?: Neo4jRelativesStairs[],
  parentLoadedId?: string | number,
  relativeOrderMetrics?: IStockOrderParentMetrics | null
): ITableStockOrderParentItem => {
  // Сохраняем данные заказа и заранее рассчитанные показатели ветки.
  return {
    id: item.id,
    loadedId: `${parentLoadedId ? `${parentLoadedId}-` : ''}${item.id}-${item.entityId}-${item.stock_order_id}`,
    calculatedCreateTime: item.calculatedCreateTime,
    comingOrder: item.count_create,
    countOnOrder: item.countForOrder,
    dateOrderd: item.stockOrderDate,
    deficitOnOrder: item.deficitForOrder,
    demand: item.needForOrder,
    designation: item.designation,
    image: item.avatar,
    name: item.name,
    numberStorageOrder: item.stockOrderNumber,
    type: item.type,
    warehouseReadinessDate: item.warehouseReadinessDate,
    attention: item.attention,
    description: item.description,
    discontinued: item.discontinued,
    childrens: [],
    neo4jChildrens: neo4jChildrens || [],
    stockOrderId: item.stock_order_id,
    entityId: item.entityId,
    isRelative,
    relativeOrderMetrics:
      relativeOrderMetrics ??
      (isRelative ? getStockOrderParentMetrics(item) : null)
  };
};

/**
 * Преобразует узел планирования в клиентскую строку таблицы потребности.
 */
const getDemandOrderItem = (
  item: PlanningOrderAccordionNode,
  parentLoadedId?: string,
  idx = 0
): ITableDemandOrderItem => {
  // Формируем стабильный id строки из типа, сущности и родительского пути.
  const id = `${parentLoadedId ? `${parentLoadedId}-` : ''}${item.entityType}-${item.entityId}-${idx}`;

  // Возвращаем исходные данные планирования с клиентским id и типизированными дочерними строками.
  return {
    ...item,
    id,
    children: item.children.map((child, childIdx) =>
      getDemandOrderItem(child, id, childIdx)
    )
  };
};

/**
 * Добавляет идентификатор строки в список загружаемых дочерних заказов покупателя.
 */
const addLoadingShipmentChildrenId = (id: string | number): void => {
  // Не добавляем один и тот же идентификатор повторно.
  if (state.loadingShipmentChildrenIds.includes(id)) return;

  // Фиксируем, что дочерние строки для текущего id находятся в загрузке.
  state.loadingShipmentChildrenIds.push(id);
};

/**
 * Удаляет идентификатор строки из списка загружаемых дочерних заказов покупателя.
 */
const removeLoadingShipmentChildrenId = (id: string | number): void => {
  // Оставляем в списке только идентификаторы других загружаемых строк.
  state.loadingShipmentChildrenIds = state.loadingShipmentChildrenIds.filter(
    loadingId => loadingId !== id
  );
};

/**
 * Добавляет идентификатор строки в список загружаемых дочерних заказов склада.
 */
const addLoadingStockOrderChildrenId = (id: number | string): void => {
  // Не добавляем один и тот же идентификатор повторно.
  if (state.loadingStockOrderChildrenIds.includes(id)) return;

  // Фиксируем, что дочерние складские строки для текущего id находятся в загрузке.
  state.loadingStockOrderChildrenIds.push(id);
};

/**
 * Удаляет идентификатор строки из списка загружаемых дочерних заказов склада.
 */
const removeLoadingStockOrderChildrenId = (id: number | string): void => {
  // Оставляем в списке только идентификаторы других загружаемых складских строк.
  state.loadingStockOrderChildrenIds =
    state.loadingStockOrderChildrenIds.filter(loadingId => loadingId !== id);
};

/**
 * Загружает базовую информацию сущности и возвращает связанные складские заказы.
 */
const loadEntityInfo = async (): Promise<void> => {
  // Шапка с данными базы необязательна для просмотра разрешённых заказов.
  if (!canViewCatalogEntity(props.type)) {
    state.izdels = null;
    return;
  }
  // Выбираем API загрузки базовой сущности по ее типу.
  switch (props.type) {
    case EntityTypes.detal:
      {
        // Загружаем базовую информацию детали для шапки модального окна.
        state.izdels = await detalStore.getOneDetal({
          id: props.id,
          modelsInclude: []
        });
      }
      break;

    case EntityTypes.cbed:
      {
        // Загружаем базовую информацию сборочной единицы для шапки модального окна.
        state.izdels = await cbedStore.getOneCbEdById({
          id: props.id,
          modelsInclude: [],
          isExtension: false
        });
      }
      break;

    case EntityTypes.product:
      {
        // Загружаем только базовую информацию изделия для шапки окна.
        state.izdels = await productStore.getAllProductById({
          id: props.id,
          modelsInclude: []
        });
      }
      break;

    case EntityTypes.material:
      {
        // Поставки будут запрошены отдельно после открытия их таблицы.
        state.izdels = await fetchMaterialById(props.id);
      }
      break;
  }
};

/**
 * Загружает родительские заказы покупателя и склада для текущей сущности.
 */
const loadParentOrderItems = async (
  table: TModalShipmentsToIzedLazyTable
): Promise<void> => {
  if (
    table === 'shipments' &&
    !permissionsStore.canRequirement(SHIPMENT_ORDERS_VIEW_POLICY)
  )
    return;

  if (
    table === 'stockOrders' &&
    !permissionsStore.canRequirement(WAREHOUSE_STOCK_ORDERS_VIEW_POLICY)
  )
    return;

  if (table === 'shipments') state.isShipmentItemsLoading = true;
  if (table === 'stockOrders') state.isStockOrderParentItemsLoading = true;
  if (table === 'demand') state.isDemandItemsLoading = true;

  let isLoaded = false;

  try {
    if (table !== 'demand' && !state.isRelativesStairsLoaded) {
      // Дерево родителей запрашивается только при первом открытии одной из таблиц заказов.
      await getRelativesStairs();
    }

    if (table === 'shipments') {
      shipmentDeficitByOrderId.clear();

      if (
        props.type !== IzdType.product &&
        newState.neo4jItems.shipments.length
      ) {
        // Один общий расчет сохраняет расход остатков между заказами разных родителей.
        const shipments = await fetchGetShipmentItemsByEntity({
          entityType: props.type as IzdType,
          entityId: props.id,
          childId: props.id,
          childType: props.type as IzdType
        });

        for (const shipment of shipments) {
          shipmentDeficitByOrderId.set(shipment.id, shipment.deficitForOrder);
        }
      }
    }

    if (table === 'demand') {
      const demandItems = await fetchGetPlanningOrderDocuments({
        itemId: props.id,
        itemType: props.type as IzdType
      });

      // Приводим серверные узлы планирования к строкам таблицы потребности.
      newState.demandItems = demandItems.map((item, idx) =>
        getDemandOrderItem(item, undefined, idx)
      );
    }

    // Создаем список задач для параллельной загрузки заказов.
    const promises = [];

    // Ограничиваем количество параллельных запросов.
    const pool = new PromisePoolService(5);

    // Формируем задачи загрузки для каждого родственного элемента.

    for (const shipmentItem of table === 'shipments'
      ? newState.neo4jItems.shipments
      : []) {
      const shipmentFunc = async () => {
        // Загружаем заказы покупателя для текущего родственного элемента.
        const result = await fetchGetShipmentItemsByEntity({
          entityType: asignType[shipmentItem.itemType],
          entityId: shipmentItem.itemId,
          childId: props.id,
          childType: props.type as IzdType
        });

        // Преобразуем каждый заказ покупателя в строку таблицы.
        for (const shipment of result) {
          const transformShipment = getShipmentParentItem(
            shipment,

            shipmentItem.isRelative,
            shipmentItem.childrens
          );

          // Добавляем строку заказа покупателя в таблицу.
          newState.shipmentItems.push(transformShipment);
        }
      };

      // Добавляем задачу загрузки заказов покупателя.
      promises.push(shipmentFunc);
    }

    if (table === 'stockOrders' && props.type !== IzdType.product)
      for (const stockOrderElement of getTopLevelStockOrderParentNodes()) {
        const storageFunc = async () => {
          // Находим непосредственных родителей текущей сущности в этой ветке.
          const relativeNodes = getRelativeStockOrderNodes(stockOrderElement);
          const relativeDescendants = relativeNodes.filter(
            node =>
              node.itemId !== stockOrderElement.itemId ||
              node.itemType !== stockOrderElement.itemType
          );

          // Загружаем первый уровень и показатели относительной ветки параллельно.
          const [result, ...relativeOrdersByNode] = await Promise.all([
            fetchGetStockOrderItems(
              asignType[stockOrderElement.itemType],
              stockOrderElement.itemId
            ),
            ...relativeDescendants.map(node =>
              fetchGetStockOrderItems(asignType[node.itemType], node.itemId)
            )
          ]);
          const relativeOrders = relativeOrdersByNode.flat();
          const relativeOrderMetrics = relativeOrders.length
            ? sumStockOrderParentMetrics(relativeOrders)
            : null;

          // Преобразуем каждый заказ склада в строку таблицы.
          for (const order of result) {
            const transformOrder = getStockOrderParentItem(
              order,
              stockOrderElement.isRelative,
              stockOrderElement.childrens,
              undefined,
              relativeOrderMetrics
            );

            // Добавляем строку заказа склада в таблицу.
            newState.stockOrderParentItems.push(transformOrder);
          }
        };

        // Добавляем задачу загрузки заказов склада.
        promises.push(storageFunc);
      }

    // Запускаем все задачи загрузки с ограничением параллельности.
    await pool.runTasks(promises);
    isLoaded = true;
  } finally {
    if (table === 'shipments') {
      state.isShipmentItemsLoading = false;
      if (isLoaded) state.isShipmentItemsLoaded = true;
    }
    if (table === 'stockOrders') {
      state.isStockOrderParentItemsLoading = false;
      if (isLoaded) state.isStockOrderParentItemsLoaded = true;
    }
    if (table === 'demand') {
      state.isDemandItemsLoading = false;
      if (isLoaded) state.isDemandItemsLoaded = true;
    }
  }
};

/**
 * Загружает дочерние заказы покупателя для раскрытой строки таблицы.
 */
const handleLoadShipmentsChildren = async (
  item: ITableShipmentOrderParentItem
): Promise<void> => {
  if (!permissionsStore.canRequirement(SHIPMENT_ORDERS_VIEW_POLICY)) return;

  // Показываем skeleton дочерних строк для раскрытого элемента.
  addLoadingShipmentChildrenId(item.loadedId);

  try {
    // Ограничиваем количество параллельных запросов дочерних заказов.
    const pool = new PromisePoolService(3);

    // Создаем список задач загрузки дочерних заказов.
    const promises = [];

    // Формируем задачу загрузки для каждого дочернего neo4j-элемента.
    for (const element of item.neo4jChildrens) {
      const shipmentFunc = async () => {
        // Загружаем дочерние заказы покупателя для текущего элемента.
        const result = await fetchGetShipmentItemsByEntity({
          entityType: asignType[element.itemType],
          entityId: element.itemId,
          childId: props.id,
          childType: props.type as IzdType,
          shipmentId: item.id
        });

        // Преобразуем каждый дочерний заказ в строку таблицы.
        for (const order of result) {
          const transformOrder = getShipmentParentItem(
            order,
            element.isRelative,
            element.childrens,
            item.loadedId
          );

          // Добавляем дочернюю строку в раскрытый элемент.
          item.childrens.push(transformOrder);
        }
      };

      // Добавляем задачу загрузки дочерних строк.
      promises.push(shipmentFunc);
    }

    // Запускаем загрузку дочерних строк с ограничением параллельности.
    await pool.runTasks(promises);
  } finally {
    // Скрываем skeleton дочерних строк после завершения загрузки.
    removeLoadingShipmentChildrenId(item.loadedId);
  }
};

/**
 * Загружает дочерние заказы склада для раскрытой строки таблицы.
 */
const handleLoadStockOrderChildren = async (
  item: ITableStockOrderParentItem
): Promise<void> => {
  if (!permissionsStore.canRequirement(WAREHOUSE_STOCK_ORDERS_VIEW_POLICY))
    return;

  // Показываем skeleton дочерних строк склада для раскрытого элемента.
  addLoadingStockOrderChildrenId(item.loadedId);

  try {
    // Ограничиваем количество параллельных запросов дочерних заказов склада.
    const pool = new PromisePoolService(3);

    // Создаем список задач загрузки дочерних заказов склада.
    const promises = [];

    // Формируем задачу загрузки для каждого дочернего neo4j-элемента.
    for (const element of item.neo4jChildrens) {
      const storageFunc = async () => {
        // Загружаем дочерние заказы склада для текущего элемента.
        const result = await fetchGetStockOrderItems(
          asignType[element.itemType],
          element.itemId
        );

        // Преобразуем каждый дочерний заказ склада в строку таблицы.
        for (const order of result) {
          const transformOrder = getStockOrderParentItem(
            order,
            element.isRelative,
            element.childrens,
            item.loadedId
          );

          // Добавляем дочернюю строку в раскрытый элемент.
          item.childrens.push(transformOrder);
        }
      };

      // Добавляем задачу загрузки дочерних строк склада.
      promises.push(storageFunc);
    }

    // Запускаем загрузку дочерних строк с ограничением параллельности.
    await pool.runTasks(promises);
  } finally {
    // Скрываем skeleton дочерних складских строк после завершения загрузки.
    removeLoadingStockOrderChildrenId(item.loadedId);
  }
};

/**
 * Показывает ошибку ленивой загрузки таблицы тем же способом, что и начальная загрузка окна.
 */
const showLazyTableLoadError = (error: unknown): void => {
  if (isClientError(error)) {
    showMessage('', error.message, 'e');
    return;
  }

  console.error(error);
};

/** Загружает складские заказы текущей сущности при первом открытии таблицы. */
const loadStockOrders = async (): Promise<void> => {
  if (!permissionsStore.canRequirement(WAREHOUSE_STOCK_ORDERS_VIEW_POLICY))
    return;

  state.isStockOrdersLoading = true;

  try {
    const stockOrdersItems =
      props.type === EntityTypes.material
        ? []
        : await fetchGetStockOrderItems(props.type as IzdType, props.id);

    sortedShipmentsAndWorkings(
      { izd: state.izdels, type: props.type },
      stockOrdersItems || []
    );
    state.isStockOrdersLoaded = true;
  } finally {
    state.isStockOrdersLoading = false;
  }
};

/**
 * Загружает рассчитанные потребность и дефицит родительских ПЗ для сущности.
 */
const fetchRelativesProductionTasks =
  async (): Promise<IRelativesProductionTaskResponse> => {
    switch (props.type) {
      case EntityTypes.cbed:
        return fetchCbedRelativesProductionTasks(props.id);
      case EntityTypes.detal:
        return fetchDetalRelativesProductionTasks(props.id);
      case EntityTypes.material:
        return fetchMaterialRelativesProductionTasks(props.id);
      default:
        return {
          relativeEntity: {
            totalNeedsByRelatives: 0,
            totalDeficitByRelatives: 0
          },
          productionOperationPoses: []
        };
    }
  };

/** Загружает ПЗ непосредственных родителей при первом открытии таблицы. */
const loadParentProductionTasks = async (): Promise<void> => {
  if (!permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION))
    return;

  state.isParentProductionTasksLoading = true;

  try {
    // Оба запроса выполняются только при первом раскрытии таблицы.
    const [parentProductionTasks, relativesProductionTasks] = await Promise.all(
      [
        fetchProductionTasksByFirstLevelParents({
          entityId: props.id,
          entityType: props.type as EntityTypes
        }),
        fetchRelativesProductionTasks()
      ]
    );
    const distributionByProductionTaskAndParent = new Map(
      relativesProductionTasks.productionOperationPoses.map(
        item =>
          [
            `${item.productionTaskId}:${item.relativeType}:${item.relativeId}`,
            item
          ] as const
      )
    );

    // Берем значения после последовательного расходования свободного остатка.
    state.parentProductionTasks = (parentProductionTasks || []).map(task => {
      const distribution = distributionByProductionTaskAndParent.get(
        `${task.id}:${task.parentEntityType}:${task.parentEntityId}`
      );

      return {
        ...task,
        deficitByTask: distribution?.deficitByTask ?? 0,
        needsByProductionTask: distribution?.needsByProductionTask ?? 0
      };
    });
    state.isParentProductionTasksLoaded = true;
  } finally {
    state.isParentProductionTasksLoading = false;
  }
};

/** Загружает ПЗ текущей сущности при первом открытии таблицы. */
const loadProductionTasks = async (): Promise<void> => {
  if (!permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION))
    return;

  state.isProductionTasksLoading = true;

  try {
    state.productionTasks =
      props.type === EntityTypes.material
        ? []
        : (await fetchProductionTasksByEntity({
            entityId: props.id,
            entityType: props.type as EntityTypes
          })) || [];
    state.isProductionTasksLoaded = true;
  } finally {
    state.isProductionTasksLoading = false;
  }
};

/**
 * Обновляет загруженные таблицы, зависящие от состава и количества ПЗ.
 */
const refreshProductionTaskData = async (): Promise<void> => {
  // Сводная таблица открыта постоянно, поэтому обновляем ее при каждой мутации ПЗ.
  state.isOrdersSummaryLoading = props.type !== EntityTypes.material;

  try {
    // Ленивые таблицы перечитываем только если пользователь уже открывал их.
    const requests: Promise<void>[] = [loadOrdersSummary()];

    if (state.isProductionTasksLoaded) requests.push(loadProductionTasks());
    if (state.isParentProductionTasksLoaded)
      requests.push(loadParentProductionTasks());

    // Независимые таблицы обновляются параллельно без построчных запросов.
    await Promise.all(requests);
  } catch (error) {
    // Используем штатное отображение ошибки ленивых таблиц модального окна.
    if (!isAbortError(error)) showLazyTableLoadError(error);
  } finally {
    // Loader сводной таблицы завершается независимо от результата запроса.
    state.isOrdersSummaryLoading = false;
  }
};

/** Загружает поставки материала при первом открытии таблицы. */
const loadDeliveries = async (): Promise<void> => {
  // Текущий запрос поставок материала защищён просмотром базы материалов.
  if (!canViewCatalogEntity(props.type)) return;
  state.isDeliveriesLoading = true;

  try {
    const material: ModelMaterialShipmentsResponse =
      await fetchShipmentAndOrders(props.id);

    state.deliveriesList = getDeliveriesList(
      material.deliveries || [],
      material.id,
      EnumEntityDeliveryItem.material
    );
    state.isDeliveriesLoaded = true;
  } finally {
    state.isDeliveriesLoading = false;
  }
};

/** Запускает загрузку заказов покупателей только при первом открытии. */
const handleCustomerOrdersToggle = async (isOpen: boolean): Promise<void> => {
  if (
    !isOpen ||
    !permissionsStore.canRequirement(SHIPMENT_ORDERS_VIEW_POLICY) ||
    state.isShipmentItemsLoaded ||
    state.isShipmentItemsLoading
  )
    return;

  // Сбрасываем предыдущую ошибку перед новой попыткой загрузки таблицы.
  state.isShipmentItemsFetchError = false;

  try {
    // Загружаем заказы покупателей для раскрытого аккордеона.
    await loadParentOrderItems('shipments');
  } catch (error) {
    // Отменённый запрос не переводит таблицу в состояние ошибки.
    if (isAbortError(error)) return;
    // Показываем состояние ошибки непосредственно в таблице.
    state.isShipmentItemsFetchError = true;
    // Сохраняем существующую обработку текста клиентской ошибки.
    showLazyTableLoadError(error);
  }
};

/** Запускает загрузку потребности только при первом открытии таблицы. */
const handleDemandToggle = async (isOpen: boolean): Promise<void> => {
  // Повторно не запрашиваем уже загруженные или загружаемые данные.
  if (!isOpen || state.isDemandItemsLoaded || state.isDemandItemsLoading)
    return;

  // Сбрасываем предыдущую ошибку перед новой попыткой загрузки таблицы.
  state.isDemandItemsFetchError = false;

  try {
    // Загружаем потребность после явного раскрытия аккордеона пользователем.
    await loadParentOrderItems('demand');
  } catch (error) {
    // Отменённый запрос не переводит таблицу в состояние ошибки.
    if (isAbortError(error)) return;
    // Показываем состояние ошибки непосредственно в таблице.
    state.isDemandItemsFetchError = true;
    // Сохраняем существующую обработку текста клиентской ошибки.
    showLazyTableLoadError(error);
  }
};

/** Запускает загрузку родительских складских заказов только при первом открытии. */
const handleParentStockOrdersToggle = async (
  isOpen: boolean
): Promise<void> => {
  if (
    !isOpen ||
    !permissionsStore.canRequirement(WAREHOUSE_STOCK_ORDERS_VIEW_POLICY) ||
    state.isStockOrderParentItemsLoaded ||
    state.isStockOrderParentItemsLoading
  )
    return;

  // Сбрасываем предыдущую ошибку перед новой попыткой загрузки таблицы.
  state.isStockOrderParentItemsFetchError = false;

  try {
    // Загружаем родительские заказы склада для раскрытого аккордеона.
    await loadParentOrderItems('stockOrders');
  } catch (error) {
    // Отменённый запрос не переводит таблицу в состояние ошибки.
    if (isAbortError(error)) return;
    // Показываем состояние ошибки непосредственно в таблице.
    state.isStockOrderParentItemsFetchError = true;
    // Сохраняем существующую обработку текста клиентской ошибки.
    showLazyTableLoadError(error);
  }
};

/** Запускает загрузку складских заказов только при первом открытии. */
const handleStockOrdersToggle = async (isOpen: boolean): Promise<void> => {
  if (
    !isOpen ||
    !permissionsStore.canRequirement(WAREHOUSE_STOCK_ORDERS_VIEW_POLICY) ||
    state.isStockOrdersLoaded ||
    state.isStockOrdersLoading
  )
    return;

  // Сбрасываем предыдущую ошибку перед новой попыткой загрузки таблицы.
  state.isStockOrdersFetchError = false;

  try {
    // Загружаем складские заказы для раскрытого аккордеона.
    await loadStockOrders();
  } catch (error) {
    // Отменённый запрос не переводит таблицу в состояние ошибки.
    if (isAbortError(error)) return;
    // Показываем состояние ошибки непосредственно в таблице.
    state.isStockOrdersFetchError = true;
    // Сохраняем существующую обработку текста клиентской ошибки.
    showLazyTableLoadError(error);
  }
};

/** Запускает загрузку родительских ПЗ только при первом открытии. */
const handleParentProductionTasksToggle = async (
  isOpen: boolean
): Promise<void> => {
  if (
    !isOpen ||
    !permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION) ||
    state.isParentProductionTasksLoaded ||
    state.isParentProductionTasksLoading
  )
    return;

  // Сбрасываем предыдущую ошибку перед новой попыткой загрузки таблицы.
  state.isParentProductionTasksFetchError = false;

  try {
    // Загружаем родительские ПЗ для раскрытого аккордеона.
    await loadParentProductionTasks();
  } catch (error) {
    // Отменённый запрос не переводит таблицу в состояние ошибки.
    if (isAbortError(error)) return;
    // Показываем состояние ошибки непосредственно в таблице.
    state.isParentProductionTasksFetchError = true;
    // Сохраняем существующую обработку текста клиентской ошибки.
    showLazyTableLoadError(error);
  }
};

/** Запускает загрузку ПЗ текущей сущности только при первом открытии. */
const handleProductionTasksToggle = async (isOpen: boolean): Promise<void> => {
  if (
    !isOpen ||
    !permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION) ||
    state.isProductionTasksLoaded ||
    state.isProductionTasksLoading
  )
    return;

  // Сбрасываем предыдущую ошибку перед новой попыткой загрузки таблицы.
  state.isProductionTasksFetchError = false;

  try {
    // Загружаем ПЗ текущей сущности для раскрытого аккордеона.
    await loadProductionTasks();
  } catch (error) {
    // Отменённый запрос не переводит таблицу в состояние ошибки.
    if (isAbortError(error)) return;
    // Показываем состояние ошибки непосредственно в таблице.
    state.isProductionTasksFetchError = true;
    // Сохраняем существующую обработку текста клиентской ошибки.
    showLazyTableLoadError(error);
  }
};

/** Запускает загрузку поставок только при первом открытии. */
const handleDeliveriesToggle = async (isOpen: boolean): Promise<void> => {
  if (!isOpen || state.isDeliveriesLoaded || state.isDeliveriesLoading) return;

  // Сбрасываем предыдущую ошибку перед новой попыткой загрузки таблицы.
  state.isDeliveriesFetchError = false;

  try {
    // Загружаем поставки для раскрытого аккордеона.
    await loadDeliveries();
  } catch (error) {
    // Отменённый запрос не переводит таблицу в состояние ошибки.
    if (isAbortError(error)) return;
    // Показываем состояние ошибки непосредственно в таблице.
    state.isDeliveriesFetchError = true;
    // Сохраняем существующую обработку текста клиентской ошибки.
    showLazyTableLoadError(error);
  }
};

/**
 * Загружает данные модального окна и управляет общим и табличным loader-состоянием.
 */
const computedShipments = async (): Promise<void> => {
  // Запрещаем также программные и вложенные открытия списка без прав.
  if (!permissionsStore.canRequirement(ORDERS_LIST_VIEW_POLICY)) {
    destroyModalF();
    return;
  }
  // Сохраняем текущую сущность для восстановления после ошибки обновления.
  const previousEntity = state.izdels;
  // Сбрасываем только ошибку основного запроса модального окна.
  state.isMainFetchError = false;
  // Показываем общий loader, пока не загрузится базовая информация сущности.
  state.loader = true;

  try {
    // Загружаем только базовую сущность, необходимую для шапки окна.
    await loadEntityInfo();
    if (canViewCatalogEntity(props.type) && !state.izdels) {
      // Пустой ответ основного запроса отображаем на все модальное окно.
      state.izdels = previousEntity;
      state.isMainFetchError = true;
      return;
    }
  } catch (error) {
    // Восстанавливаем последнюю успешно загруженную сущность.
    state.izdels = previousEntity;
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return;
    state.loader = false;
    state.isMainFetchError = true;
    // Сообщение показываем только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Пустой ответ или ошибка шапки также должны завершать общий loader.
    state.loader = false;
  }

  try {
    // Скрываем общий loader и оставляем локальные skeleton в таблицах.
    state.loader = false;

    // Сводная таблица по ПЗ также остается открытой и загружается сразу.
    let loadOrdersSummaryPromise = Promise.resolve();

    if (props.type !== EntityTypes.material) {
      state.isOrdersSummaryLoading = true;
      state.ordersSummaryByProductionTask = [];
      state.ordersSummaryTotals = getEmptyOrdersSummaryTotals();

      loadOrdersSummaryPromise = loadOrdersSummary().finally(() => {
        state.isOrdersSummaryLoading = false;
      });
    }

    await loadOrdersSummaryPromise;
  } catch (error) {
    // Ошибка отдельной сводной таблицы не переключает все модальное окно.
    if (isAbortError(error)) return;
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Гарантированно скрываем общий loader после завершения процесса.
    state.loader = false;

    // Гарантированно скрываем skeleton таблицы заказов покупателя.
    state.isShipmentItemsLoading = false;

    // Гарантированно скрываем skeleton таблицы родительских заказов склада.
    state.isStockOrderParentItemsLoading = false;

    // Гарантированно скрываем skeleton таблицы потребности.
    state.isDemandItemsLoading = false;
  }
};

/** Открывает ПЗ и сохраняет ребёнка только для перехода к его родителям. */
const openProductionTask = (taskId: number, highlightParents = false): void => {
  if (!permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION))
    return;

  // Обычный переход по собственному ПЗ очищает выделение предыдущего родителя.
  state.parentHighlightSource =
    highlightParents && props.id && props.type
      ? { entityId: props.id, entityType: props.type }
      : null;
  state.selectProductionTaskId = taskId;
  state.selectProductionTaskDecompositionEntityId = null;
  state.isShowProductionModal = true;
};

/** Возвращает стабильный ключ меню действий производственного задания. */
const getProductionTaskPopoverKey = (task: IProductionTaskByEntity): string =>
  String(task.id);

/**
 * Открывает штатный мастер разделения для сущности текущего модального окна.
 * @param task ПЗ, выбранное в таблице текущей сущности.
 */
const openProductionTaskDecomposition = (
  task: IProductionTaskByEntity
): void => {
  state.parentHighlightSource = null;
  // Закрываем меню до открытия вложенного модального сценария.
  closeProductionTaskPopover(getProductionTaskPopoverKey(task));

  // Серверный список использует то же правило: у источника остаётся одна штука.
  if (!task.entityPositionId || task.transferableQuantity <= 0) {
    showMessage('', 'Нет доступного количества для разделения', 'w');
    return;
  }

  // ModalOneProductionTask повторно проверит остаток и откроет общий мастер.
  state.selectProductionTaskId = task.id;
  state.selectProductionTaskDecompositionEntityId = task.entityPositionId;
  state.isShowProductionModal = true;
};

/** Формирует единый пункт разделения для корневой строки ПЗ. */
const getProductionTaskPopoverOptions = (task: IProductionTaskByEntity) => [
  {
    value: 'Разделить ПЗ',
    disabled: !task.entityPositionId || task.transferableQuantity <= 0,
    disabledReason: 'Нет доступного количества для разделения',
    function: () => openProductionTaskDecomposition(task)
  }
];

const productionTasksDragTable = useTemplateRef<InstanceType<typeof Table>>(
  'productionTasksDragTable'
);

// Обновления модалки не должны заменять группу уже активного переноса.
const productionQueueDragGroup: IProductionQueueDragGroup = {
  name: 'shipment-production-tasks',
  pull: false,
  put: false
};

const { productionQueueDragOptions, startQueueDrag, stopQueueDrag } =
  useProductionQueueDrag(
    () => productionTasksDragTable.value?.scrollWrapperRef?.slotRef,
    () =>
      state.openModal &&
      !state.loader &&
      !state.isProductionTasksLoading &&
      !state.isProductionTaskReordering
  );

/** Повторяет ограничения прежнего переноса для источника и цели. */
const canMoveProductionTaskRow = (
  event: IProductionQueueDragMoveEvent<IProductionTaskByEntity>
): boolean => {
  // Источник и цель должны оставаться активными до завершения переноса.
  return (
    !state.isProductionTaskReordering &&
    !event.draggedContext.element.ban &&
    Boolean(event.relatedContext.element && !event.relatedContext.element.ban)
  );
};

/** Передаёт перенос существующему обработчику сохранения общего порядка. */
const handleProductionTaskOrderChange = async (
  change: IResourceQueueOrderChange<IProductionTaskByEntity>
): Promise<void> => {
  const target = state.productionTasks[change.moved.newIndex];

  if (!target) return;

  handleProductionTaskDragStart(change.moved.element);
  await handleProductionTaskDrop(target);
};

/** Запоминает любое переносимое ПЗ из видимой части глобальной очереди. */
const handleProductionTaskDragStart = (task: IProductionTaskByEntity): void => {
  // Endpoint таблицы возвращает активные ПЗ, но проверка защищает UI от устаревших данных.
  if (task.ban || state.isProductionTaskReordering) return;

  state.draggedProductionTaskId = task.id;
};

/** Сохраняет глобальную перестановку и сразу перечитывает таблицы модалки. */
const handleProductionTaskDrop = async (
  target: IProductionTaskByEntity
): Promise<void> => {
  if (state.isProductionTaskReordering || target.ban) return;

  const source = state.productionTasks.find(
    task => task.id === state.draggedProductionTaskId
  );
  if (!source || source.ban || source.id === target.id) {
    resetProductionTaskDrag();
    return;
  }

  const oldIndex = state.productionTasks.findIndex(
    task => task.id === source.id
  );
  const newIndex = state.productionTasks.findIndex(
    task => task.id === target.id
  );

  if (oldIndex < 0 || newIndex < 0) {
    resetProductionTaskDrag();
    return;
  }

  state.isProductionTaskReordering = true;

  try {
    await fetchReorderProductionTasks({
      sourceProductionTaskId: source.id,
      targetProductionTaskId: target.id,
      placement: oldIndex < newIndex ? 'after' : 'before'
    });
    await refreshProductionTaskData();
    showMessage('', 'Порядок производственных заданий сохранён', 's');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.isProductionTaskReordering = false;
    resetProductionTaskDrag();
  }
};

/** Очищает временное состояние переноса производственного задания. */
const resetProductionTaskDrag = (): void => {
  state.draggedProductionTaskId = null;
};

/**
 * Открывает краткую информацию непосредственного родителя выбранного ПЗ.
 */
const openParentInformation = (task: IProductionTaskByEntity): void => {
  // Без идентификатора и типа родителя невозможно выбрать карточку сущности.
  if (
    task.parentEntityId === undefined ||
    task.parentEntityType === undefined
  ) {
    return;
  }

  // Не открываем карточку родителя без права просмотра соответствующей базы.
  if (!canViewCatalogEntity(task.parentEntityType)) return;

  // Сохраняем родителя, выбранного в таблице производственных заданий.
  state.selectedParentId = task.parentEntityId;

  // Открываем ту же краткую карточку, что используется в таблице потребности.
  switch (task.parentEntityType) {
    case EntityTypes.product:
      state.isShowParentProductModal = true;
      break;
    case EntityTypes.detal:
      state.isShowParentDetalModal = true;
      break;
    case EntityTypes.cbed:
      state.isShowParentCbedModal = true;
      break;
  }
};

const getParentProductionTaskPopoverKey = (
  task: IProductionTaskByEntity
): string => {
  return `${task.id}:${task.parentEntityType}:${task.parentEntityId}`;
};

const closeParentOrdersModal = (): void => {
  state.isShowParentOrdersModal = false;
  state.selectedParentOrdersId = null;
  state.selectedParentOrdersType = null;
};

const openParentOrdersModal = (task: IProductionTaskByEntity): void => {
  if (
    task.parentEntityId === undefined ||
    task.parentEntityType === undefined
  ) {
    return;
  }

  closeParentProductionTaskPopover(getParentProductionTaskPopoverKey(task));
  state.selectedParentOrdersId = task.parentEntityId;
  state.selectedParentOrdersType = task.parentEntityType;
  state.isShowParentOrdersModal = true;
};

const getParentProductionTaskPopoverOptions = (
  task: IProductionTaskByEntity
) => [
  {
    value: 'Список заказов',
    permission: ORDERS_LIST_VIEW_POLICY,
    function: () => openParentOrdersModal(task)
  }
];

/**
 * Сбрасывает данные модального окна при закрытии.
 */
const reset = (): void => {
  // Очищаем список ПЗ непосредственных производственных родителей.
  state.parentProductionTasks = [];
  state.sortDescParentProductionTasks = false;
  state.selectedParentId = null;
  state.isShowParentProductModal = false;
  state.isShowParentDetalModal = false;
  state.isShowParentCbedModal = false;
  state.isShowShipmentModal = false;
  state.isShowProductionTaskByParentsModal = false;
  state.shipmentsId = null;
  closeParentOrdersModal();

  // Очищаем список производственных заданий.
  state.productionTasks = [];
  state.selectProductionTaskId = null;
  state.selectProductionTaskDecompositionEntityId = null;
  state.draggedProductionTaskId = null;
  state.isProductionTaskReordering = false;

  state.ordersSummaryByProductionTask = [];
  state.ordersSummaryTotals = getEmptyOrdersSummaryTotals();
  state.isOrdersSummaryLoading = false;
  state.isStockOrdersLoading = false;
  state.isStockOrdersFetchError = false;
  state.isParentProductionTasksLoading = false;
  state.isParentProductionTasksFetchError = false;
  state.isProductionTasksLoading = false;
  state.isProductionTasksFetchError = false;
  state.isDeliveriesLoading = false;
  state.isDeliveriesFetchError = false;
  state.isShipmentItemsLoaded = false;
  state.isDemandItemsLoaded = false;
  state.isStockOrderParentItemsLoaded = false;
  state.isStockOrdersLoaded = false;
  state.isParentProductionTasksLoaded = false;
  state.isProductionTasksLoaded = false;
  state.isDeliveriesLoaded = false;
  state.isRelativesStairsLoaded = false;
  relativesStairsPromise = null;

  // Очищаем список складских заказов.
  state.stockOrders = [];
  state.deliveriesList = [];

  // Сбрасываем суммарное количество по родительским складским заказам.
  state.allKolvoParentSclad = 0;

  // Сбрасываем остаток по родительским складским заказам.
  state.allKolvoLeftToDoParentSclad = 0;

  // Очищаем базовую сущность модального окна.
  state.izdels = null;
  // Сбрасываем ошибку основной сущности после закрытия окна.
  state.isMainFetchError = false;

  // Сбрасываем loader строк заказов покупателя.
  state.isShipmentItemsLoading = false;

  // Сбрасываем ошибку таблицы заказов покупателя.
  state.isShipmentItemsFetchError = false;

  // Очищаем список строк, для которых грузятся дочерние заказы покупателя.
  state.loadingShipmentChildrenIds = [];

  // Сбрасываем loader родительских заказов склада.
  state.isStockOrderParentItemsLoading = false;

  // Сбрасываем ошибку таблицы родительских заказов склада.
  state.isStockOrderParentItemsFetchError = false;

  // Сбрасываем loader потребности.
  state.isDemandItemsLoading = false;

  // Сбрасываем ошибку таблицы потребности.
  state.isDemandItemsFetchError = false;

  // Очищаем список строк, для которых грузятся дочерние заказы склада.
  state.loadingStockOrderChildrenIds = [];

  // Очищаем родительские заказы покупателя.
  newState.shipmentItems = [];
  shipmentDeficitByOrderId.clear();

  // Очищаем родительские заказы склада.
  newState.stockOrderParentItems = [];

  // Очищаем дерево родственных сущностей.
  newState.neo4jItems = { shipments: [], stockOrders: [] };

  // Очищаем данные таблицы потребности.
  newState.demandItems = [];
};

watch(
  () => props.open,
  async () => {
    state.openModal = props.open;
    if (props.open && props.id) {
      state.loader = true;
      await computedShipments();
      state.loader = false;
    } else {
      reset();
    }
  }
);

/** Открывает окно при монтировании с учетом начального значения open. */
onMounted(async (): Promise<void> => {
  // Сохраняем открытие без open и поддерживаем начальное open=true с выбранной сущностью.
  if (props.open === undefined || (props.open && props.id)) {
    state.openModal = true;
    state.loader = true;
    await computedShipments();
    state.loader = false;
  }
});
</script>

<style scoped>
.modal-shipments-to-ized__tasks-drag-table {
  max-height: calc(100dvh - 260px);
}

p {
  margin: 0;
}

.modal-shipments-to-ized__info-block {
  display: flex;
  gap: 30px;
}

.modal-shipments-to-ized__header-image {
  --width: 266px;
  --height: 220px;
  border-radius: 15px;
  background-color: rgba(0, 0, 0, 0.05);
}

.modal-shipments-to-ized__title {
  margin: 0;
}

.modal-shipments-to-ized__section,
.modal-shipments-to-ized__block,
.modal-shipments-to-ized__counts,
.modal-shipments-to-ized__results {
  display: flex;
  flex-direction: column;
  min-width: 0;
  width: 100%;
}

.modal-shipments-to-ized__section {
  gap: 20px;
}

.modal-shipments-to-ized__accordion_parent-production-tasks {
  order: 1;
}

.modal-shipments-to-ized__accordion_storage-orders {
  order: 2;
}

.modal-shipments-to-ized__accordion_production-tasks {
  order: 3;
}

.modal-shipments-to-ized__accordion_deliveries {
  order: 4;
}

.modal-shipments-to-ized__block {
  gap: 15px;
  overflow-x: hidden;
}

.modal-shipments-to-ized__parent-production-tasks-table {
  width: 100%;
  min-width: 0;
}

.modal-shipments-to-ized__parent-production-tasks-table
  :deep(table.table-yui-kit) {
  width: 100%;
  table-layout: fixed;
}

.modal-shipments-to-ized__parent-production-tasks-table
  :deep(th.table-yui-kit__th) {
  overflow-wrap: anywhere;
  word-break: break-word;
}

.modal-shipments-to-ized__results {
  gap: 10px;
}

.modal-shipments-to-ized__info {
  display: flex;
  gap: 10px;

  font-size: 18px;
  color: var(--text-brand);
}

.modal-shipments-to-ized__info-designation,
.modal-shipments-to-ized__copy {
  flex-shrink: 0;
}

.modal-shipments-to-ized__copy {
  cursor: pointer;
  margin-left: 3px;
}

.modal-shipments-to-ized__info-value {
  color: var(--text-primary);
}

.modal-shipments-to-ized__info-value_link {
  color: var(--text-link);

  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.modal-shipments-to-ized__counts {
  gap: 11px;
}
.modal-shipments-to-ized__count {
  font-weight: 700;
  color: var(--text-brand);
}

.modal-shipments-to-ized__row {
  /* Высота на tr не даёт браузеру схлопнуть строку, состоящую только из rowspan-ячеек. */
  height: 40px;
  transition: all 0.2s ease;
  cursor: pointer;
}

.modal-shipments-to-ized__row:hover {
  background-color: var(--table-surface-hover);
}

.modal-shipments-to-ized__empty {
  color: var(--text-brand);
  font-weight: 700;
}

.modal-shipments-to-ized__head-row:first-child
  th.modal-shipments-to-ized__th[rowspan='2'] {
  border-bottom: 0.5px solid var(--border-table);
}

.modal-shipments-to-ized__head-row_sub
  th.modal-shipments-to-ized__th:first-child {
  border-left: 0.5px solid var(--border-table);
}

th.modal-shipments-to-ized__th {
  height: 66px;
}

th.modal-shipments-to-ized__th_group {
  height: 30px;
}

.modal-shipments-to-ized__th-tooltip {
  width: 100%;
}

.modal-shipments-to-ized__th-tooltip-label {
  display: -webkit-box;
  max-width: 100%;
  overflow: hidden;
  overflow-wrap: anywhere;
  -webkit-line-clamp: v-bind(ordersSummaryLongHeaderLineClamp);
  -webkit-box-orient: vertical;
}

.modal-shipments-to-ized__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.modal-shipments-to-ized__td {
  overflow-wrap: anywhere;
  word-break: break-word;
  height: 40px;
}

.modal-shipments-to-ized__td_center {
  text-align: center;
}

.modal-shipments-to-ized__td_parent-actions {
  padding: 4px;
}

.modal-shipments-to-ized__td_production-task-drag[draggable='true'] {
  cursor: move;
}

.modal-shipments-to-ized__td_production-task-drag {
  padding: 4px;
}

.modal-shipments-to-ized__production-task-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.modal-shipments-to-ized__production-task-number {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.modal-shipments-to-ized__td_parent-photo {
  padding: 5px;
}

.modal-shipments-to-ized__parent-photo {
  width: 68px;
  height: 60px;
  margin: 0 auto;
}

.modal-shipments-to-ized__td_group-left-border {
  border-left: 0.5px solid var(--border-color);
}

.modal-shipments-to-ized__td_not-deficit {
  background-color: var(--action-disabled-bg);
}

.modal-shipments-to-ized__bottom {
  display: flex;
  justify-content: center;
}

.modal-shipments-to-ized__td_total-caption {
  text-align: left;
  font-weight: 600;
}

.modal-shipments-to-ized__skeleton {
  width: 100%;
  height: 20px;
}
</style>
