<template>
  <ModalRight
    class="modal-shipments-to-ized"
    data-testid="ModalShipmentsToIzed-RightMenu-Modal"
    data-tour-id="ModalShipmentsToIzed-RightMenu-Modal"
    width="1580px"
    :loader="state.loader"
    :open="state.openModal"
    @close="destroyModalF"
    @unmount-support="startTour"
  >
    <template #title>
      {{ $tt('orderList.title') }}
    </template>

    <template #default>
      <section
        class="modal-shipments-to-ized__section"
        :data-testid="props.dataTestid"
      >
        <div class="modal-shipments-to-ized__info-block">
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
              class="modal-shipments-to-ized__info"
              data-testid="ModalShipmentsToIzed-Info-QuantityInKit"
              data-tour-id="ModalShipmentsToIzed-Info-QuantityInKit"
            >
              <span class="modal-shipments-to-ized__info-designation">
                {{ $tt('orderList.info.quantityInKit') }}:
              </span>

              <span class="modal-shipments-to-ized__info-value">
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
          open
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
                <col style="width: 100px" />
                <col style="width: 80px" />
                <col style="width: 90px" />
                <col style="width: 50px" />
                <template v-if="showOrdersSummaryParentPTColumns">
                  <col style="width: 100px" />
                  <col style="width: 80px" />
                  <col style="width: 80px" />
                </template>
                <template v-else>
                  <col style="width: 100px" />
                  <col style="width: 80px" />
                  <col style="width: 80px" />
                </template>
                <col style="width: 100px" />
                <col style="width: 80px" />
                <col style="width: 80px" />
                <col style="width: 90px" />
                <col style="width: 80px" />
                <col style="width: 80px" />
              </template>

              <template #head>
                <YHeadTableRow>
                  <YTableTh class="modal-shipments-to-ized__th">
                    {{ $tt('orderList.summary.headers.productionTaskNumber') }}
                  </YTableTh>
                  <YTableTh class="modal-shipments-to-ized__th">
                    {{
                      $tt('orderList.summary.headers.quantityByProductionTask')
                    }}
                  </YTableTh>
                  <YTableTh class="modal-shipments-to-ized__th">
                    {{ $tt('orderList.summary.headers.firstPlanReadyDate') }}
                  </YTableTh>
                  <YTableTh class="modal-shipments-to-ized__th">
                    {{ $tt('orderList.summary.headers.positionNumber') }}
                  </YTableTh>
                  <template v-if="showOrdersSummaryParentPTColumns">
                    <YTableTh class="modal-shipments-to-ized__th">
                      {{ $tt('orderList.summary.headers.parentPTNumber') }}
                    </YTableTh>
                    <YTableTh class="modal-shipments-to-ized__th">
                      {{ $tt('orderList.summary.headers.parentPTQuantity') }}
                    </YTableTh>
                    <YTableTh class="modal-shipments-to-ized__th">
                      {{ $tt('orderList.summary.headers.parentPTNeed') }}
                    </YTableTh>
                  </template>
                  <template v-else>
                    <YTableTh class="modal-shipments-to-ized__th">
                      {{ $tt('orderList.summary.headers.customerOrderNumber') }}
                    </YTableTh>
                    <YTableTh class="modal-shipments-to-ized__th">
                      {{
                        $tt('orderList.summary.headers.quantityByCustomerOrder')
                      }}
                    </YTableTh>
                    <YTableTh class="modal-shipments-to-ized__th">
                      {{ $tt('orderList.summary.headers.customerOrderNeed') }}
                    </YTableTh>
                  </template>
                  <YTableTh class="modal-shipments-to-ized__th">
                    {{ $tt('orderList.summary.headers.stockOrderNumber') }}
                  </YTableTh>
                  <YTableTh class="modal-shipments-to-ized__th">
                    {{ $tt('orderList.summary.headers.quantityByStockOrder') }}
                  </YTableTh>
                  <YTableTh class="modal-shipments-to-ized__th">
                    {{ $tt('orderList.summary.headers.stockOrderNeed') }}
                  </YTableTh>
                  <YTableTh class="modal-shipments-to-ized__th">
                    {{
                      $tt('orderList.summary.headers.warehouseReadinessDate')
                    }}
                  </YTableTh>
                  <YTableTh class="modal-shipments-to-ized__th">
                    {{
                      $tt(
                        'orderList.summary.headers.deficitWithPlannedIncoming'
                      )
                    }}
                  </YTableTh>
                  <YTableTh class="modal-shipments-to-ized__th">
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
                      v-for="columnIndex in 13"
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
                        class="link"
                        @click="openProductionTask(row.productionTaskId)"
                      >
                        {{ row.productionTaskId }}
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
                      {{ getOrdersSummaryDisplayDate(row.planReadyDate, true) }}
                    </YTableTd>

                    <YTableTd
                      :class="[
                        'modal-shipments-to-ized__td',
                        'modal-shipments-to-ized__td_center',
                        {
                          'modal-shipments-to-ized__td_group-left-border':
                            !row.isProductionTaskGroupStart,
                          'modal-shipments-to-ized__td_not-deficit':
                            isZeroDeficitOrdersSummaryRow(row)
                        }
                      ]"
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
                          class="link"
                          @click="openProductionTask(row.parentPTNumber)"
                        >
                          {{ row.parentPTNumber }}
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
                          getOrdersSummaryDisplayValue(row.totalShipmentNeed)
                        }}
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
                          getOrdersSummaryDisplayValue(row.totalShipmentNeed)
                        }}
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
                        getOrdersSummaryDisplayValue(row.totalStockOrderNeed)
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
                      {{ getLocalDate(row.warehouseReadinessDate, '-') }}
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

        <Accordion title="Потребность" open :type="AccordionTypeEnum.minor">
          <div
            class="modal-shipments-to-ized__block"
            data-testid="ModalShipmentsToIzed-Demand"
          >
            <template
              v-if="newState.demandItems.length || state.isDemandItemsLoading"
            >
              <TableDemandOrder
                :is-loading="state.isDemandItemsLoading"
                :items="newState.demandItems"
                :target-entity-type="props.type as IzdType"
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
          data-tour-id="ModalShipmentsToIzed-Title-Block"
          open
          :title="$tt('orderList.blockTitle.customerOrder')"
          :type="AccordionTypeEnum.minor"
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
                @error-handler="loadShipmentParentOrderItems"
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
          data-tour-id="ModalShipmentsToIzed-TitleParentSclad-Orders"
          open
          :title="$t('orderList.blockTitle.parentStorageOrder')"
          :type="AccordionTypeEnum.minor"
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
                @error-handler="loadStockOrderParentItems"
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
          data-tour-id="ModalShipmentsToIzed-TitleSclad-Orders"
          open
          :title="$tt('orderList.blockTitle.storageOrder')"
          :type="AccordionTypeEnum.minor"
        >
          <div
            class="modal-shipments-to-ized__block"
            data-testid="ModalShipmentsToIzed-ScladOrders"
          >
            <template
              v-if="state.stockOrders.length || state.isStockOrdersFetchError"
            >
              <YTable
                data-testid="ModalShipmentsToIzed-Table-Sclad"
                :is-error="state.isStockOrdersFetchError"
                @error-handler="loadStockOrders"
              >
                <template #colspan>
                  <!-- № Заказа -->
                  <col style="width: clamp(300px, 680px, 100%)" />

                  <!-- Дата заказа -->
                  <col style="width: 90px" />

                  <!-- Требуемое время готовности -->
                  <col style="width: 160px" />

                  <!-- Дата плановой готовности склада -->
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
                      {{ $tt('orderList.table.headers.dateOrder') }}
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
                        hint="Дата плановой готовности склада"
                        position="top-right"
                      >
                        Дата плановой готовности склада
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
                      {{
                        work?.stock_order?.date_order
                          ? getLocalDate(work?.stock_order?.date_order)
                          : '-'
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
          data-tour-id="ModalShipmentsToIzed-ProductionTask-Title"
          open
          :title="$tt('orderList.blockTitle.productionTasks')"
          :type="AccordionTypeEnum.minor"
        >
          <div
            class="modal-shipments-to-ized__block"
            data-testid="ModalShipmentsToIzed-ProductionTask"
          >
            <YTable
              v-if="
                state.productionTasks.length ||
                state.isProductionTasksFetchError
              "
              data-testid="ModalShipmentsToIzed-ProductionTask-Table"
              :is-error="state.isProductionTasksFetchError"
              @error-handler="loadProductionTasks"
            >
              <template #colspan>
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
                    data-tour-id="ModalShipmentsToIzed-ProductionTask-Row-Date"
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
              <template #body>
                <YTableRow
                  v-for="task of state.productionTasks"
                  :key="task.id"
                  class="modal-shipments-to-ized__row"
                  :data-testid="`ModalShipmentsToIzed-TbodyProductionTask-ProductionTask${task.id}`"
                  @click="openProductionTask(task.id)"
                >
                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyProductionTask-Number"
                  >
                    {{ task.id }}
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
                    {{ getLocalDateAndTime(task.plan_ready_time, true) }}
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
                    {{ 0 }}
                  </YTableTd>
                </YTableRow>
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
          open
          :title="$tt('orderList.blockTitle.deliveries')"
          :type="AccordionTypeEnum.minor"
        >
          <div
            class="modal-shipments-to-ized__block"
            data-testid="ModalShipmentsToIzed-DeliveryList"
          >
            <template
              v-if="state.deliveriesList.length || state.isDeliveriesFetchError"
            >
              <YTable
                data-testid="ModalShipmentsToIzed-DeliveryList-Table"
                :is-error="state.isDeliveriesFetchError"
                @error-handler="loadDeliveries"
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
                    >
                      {{ $tt('orderList.table.headers.number') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Date"
                    >
                      {{ $tt('orderList.table.headers.dateCreate') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Colvo"
                    >
                      {{ $tt('orderList.table.headers.countDelivery') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Colvo"
                    >
                      {{ $tt('orderList.table.headers.measurementUnit') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Shipped"
                    >
                      {{ $tt('orderList.table.headers.shippedDelivery') }}
                    </YTableTh>

                    <YTableTh
                      class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery"
                      data-testid="ModalShipmentsToIzed-DeliveryList-Row-Company"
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
        :data-testid="`ModalShipmentsToIzed-ModalOneProductionTask${state.selectProductionTaskId}`"
        :open="state.isShowProductionModal"
        @unmount-close="unmountCloseModal"
      />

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
    </template>

    <template #bottom>
      <div class="modal-shipments-to-ized__bottom">
        <YButton
          class="modal-shipments-to-ized__button"
          data-testid="ModalShipmentsToIzed-ButtonClose"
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
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных Единиц => колонка заказы => список заказов
 * [DiscoveryConditions]:
 * Кликнул на "добавить заказ" => "список заказов"
 */

import { reactive, onMounted, computed, watch } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import {
  IDeliverieToIzed,
  IStockOrderItemWithRequiredReadinessTime,
  IModalShipmentsToIzedEmit,
  IModalShipmentsToIzedProps
} from '@/components/Sclad/interfaces/interfaces';
import {
  EntityTypes,
  EnumEntityDeliveryItem,
  IzdType,
  ModelMaterialShipmentsDelivery,
  ModelMaterialShipmentsResponse,
  ModelStockOrder,
  ModelStockOrderItem,
  ModuleInclude,
  moreMinusNum,
  Neo4jRelativesStairs,
  type OrdersSummaryByEntityResponseZodType as TOrdersSummaryByEntityResponse,
  type OrdersSummaryByEntityRowZodType as TOrdersSummaryByEntityRow,
  PlanningOrderAccordionNode,
  PromisePoolService,
  Neo4jRelativesStairsResponse
} from '@pksep/zod-shared';
import { useProductionTaskStore } from '@/stores/production-task';
import ModalRight from '@/UI/ModalRight.vue';
import { useAuthStore } from '@/stores/auth';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';
import useMaterials from '@/api/materials';
import { isClientError } from '@pksep/reqi';
import { isAbortError, showMessage } from '@/utils';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import { useTour } from '@/extensions/use-tour';
import { modalShipmentsToIzedTour } from './modal-shipments-to-ized.tour';
import { useOnboardingStore } from '@/stores/onboarding';
import ModalWorkersForIzd from '@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue';
import { $tt } from '@/utils/translate';
import TableThSort from '@/UI/Table/TableThSort.vue';
import useShipments from '@/api/shipments';
import useProductionTask from '@/api/production-task';
import useStockOrder from '@/api/stock-order';
import useNeo4j from '@/api/neo4j';
import TableStockOrderParent from '@/components/modals/ModalShipmentToIzed/TableStockOrderParent.vue';
import TableShipmentOrderParent from '@/components/modals/ModalShipmentToIzed/TableShipmentOrderParent.vue';
import TableDemandOrder from '@/components/modals/ModalShipmentToIzed/TableDemandOrder.vue';
import {
  ITableDemandOrderItem,
  ITableShipmentOrderParentItem,
  ITableStockOrderParentItem
} from '@/components/modals/ModalShipmentToIzed/interface';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import TableImage from '@/UI/TableImage.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import usePlanning from '@/api/planning';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const onboardingStore = useOnboardingStore();

const authStore = useAuthStore();
const { fetchShipmentAndOrders } = useMaterials();
const { fetchGetStockOrderItems } = useStockOrder();
const { fetchGetRelativesStairs } = useNeo4j();
const { fetchGetPlanningOrderDocuments } = usePlanning();

const { fetchGetShipmentItemsByEntity } = useShipments();
const { fetchOrdersSummaryByEntity } = useProductionTask();

const props = withDefaults(defineProps<IModalShipmentsToIzedProps>(), {
  open: undefined
});
const emit = defineEmits<IModalShipmentsToIzedEmit>();

const productionTaskStore = useProductionTaskStore();

const newState = reactive<{
  shipmentItems: ITableShipmentOrderParentItem[];
  stockOrderParentItems: ITableStockOrderParentItem[];
  neo4jItems: Neo4jRelativesStairsResponse;
  demandItems: ITableDemandOrderItem[];
}>({
  shipmentItems: [],
  stockOrderParentItems: [],
  neo4jItems: null,
  demandItems: []
});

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
  shipmentsId: null,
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
  isShowCompanyModal: false,
  isShowWorkersForIzd: false,
  loader: true,
  isShipmentItemsLoading: false,
  isShipmentItemsFetchError: false,
  isDemandItemsLoading: false,
  loadingShipmentChildrenIds: [] as Array<string | number>,
  isStockOrderParentItemsLoading: false,
  isStockOrderParentItemsFetchError: false,
  loadingStockOrderChildrenIds: [] as Array<string | number>,
  isStockOrdersFetchError: false,
  isProductionTasksFetchError: false,
  isDeliveriesFetchError: false,

  izdels: null,
  isShowBelongin: false,
  productionTasks: [],
  ordersSummaryByProductionTask: [] as TOrdersSummaryByEntityRow[],
  ordersSummaryTotals: getEmptyOrdersSummaryTotals(),
  selectProductionTaskId: null,
  workersFotIzd: {
    id: null,
    type: null,
    name: '',
    designation: ''
  },
  deliveriesList: [] as IDeliverieToIzed[],
  sortDescStock: false,
  isOrdersSummaryLoading: false
});

const { sortedShipmentsAndWorkings } = useShipmentsForIzd(state);

const hasAcess = computed(() =>
  authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitCbed', true)
);

useTour('modal-shipments-to-ized', modalShipmentsToIzedTour);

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

type TSortableItem = Record<string, unknown>;
type TOrdersSummaryTableRowMeta = {
  productionTaskRowspan: number;
  isProductionTaskGroupStart: boolean;
  isProductionTaskZeroDeficitGroup: boolean;
  totalQuantityByProductionTask: number;
  shipmentRowspan: number;
  isShipmentGroupStart: boolean;
  isShipmentZeroDeficitGroup: boolean;
  totalQuantityByShipment: number;
  totalShipmentNeed: number;
  stockOrderRowspan: number;
  isStockOrderGroupStart: boolean;
  isStockOrderZeroDeficitGroup: boolean;
  totalQuantityByStockOrder: number;
  totalStockOrderNeed: number;
  deficitRowspan: number;
  isDeficitGroupStart: boolean;
  isDeficitZeroDeficitGroup: boolean;
  totalDeficitWithPlannedIncoming: number;
  totalDeficit: number;
};

type TOrdersSummaryTableRow = TOrdersSummaryByEntityRow &
  TOrdersSummaryTableRowMeta;
type TOrdersSummaryTotals = Omit<TOrdersSummaryByEntityResponse, 'rows'>;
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
    shipmentWarehouseReadinessDate: item.shipmentWarehouseReadinessDate || null
  }));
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

const getOrdersSummaryGroupId = (
  row: TOrdersSummaryByEntityRow
): number | null => {
  return showOrdersSummaryParentPTColumns.value
    ? row.parentPTNumber
    : row.shipmentId;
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

const getOrdersSummaryDeficitGroupId = (
  row: TOrdersSummaryTableRow
): string | null => {
  if (row.stockOrderId) return `stock-order-${row.stockOrderId}`;

  const orderGroupId = getOrdersSummaryGroupId(row);

  if (orderGroupId) return `order-${orderGroupId}`;

  return null;
};

const isZeroDeficitOrdersSummaryRow = (
  row: TOrdersSummaryByEntityRow
): boolean => {
  return Number(row.deficit || 0) === 0;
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

const ordersSummaryTableRows = computed<TOrdersSummaryTableRow[]>(() => {
  const result: TOrdersSummaryTableRow[] = [];
  const rows = state.ordersSummaryByProductionTask || [];

  for (let index = 0; index < rows.length; ) {
    const currentRow = rows[index];

    if (!currentRow.productionTaskId) {
      result.push({
        ...currentRow,
        productionTaskRowspan: 1,
        isProductionTaskGroupStart: true,
        isProductionTaskZeroDeficitGroup:
          isZeroDeficitOrdersSummaryRow(currentRow),
        totalQuantityByProductionTask: currentRow.quantityByProductionTask,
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
        totalDeficit: currentRow.deficit
      });
      index += 1;
      continue;
    }

    const groupRows: TOrdersSummaryByEntityRow[] = [currentRow];
    let nextIndex = index + 1;

    while (
      nextIndex < rows.length &&
      rows[nextIndex].productionTaskId === currentRow.productionTaskId
    ) {
      groupRows.push(rows[nextIndex]);
      nextIndex += 1;
    }

    const totalQuantityByProductionTask = groupRows.reduce(
      (sum, row) => sum + Number(row.quantityByProductionTask || 0),
      0
    );

    groupRows.forEach((row, groupIndex) => {
      result.push({
        ...row,
        productionTaskRowspan: groupIndex === 0 ? groupRows.length : 0,
        isProductionTaskGroupStart: groupIndex === 0,
        isProductionTaskZeroDeficitGroup: groupRows.every(
          isZeroDeficitOrdersSummaryRow
        ),
        totalQuantityByProductionTask,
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
        totalDeficit: row.deficit
      });
    });

    index = nextIndex;
  }

  for (let index = 0; index < result.length; ) {
    const currentRow = result[index];
    const currentGroupId = getOrdersSummaryGroupId(currentRow);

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
      getOrdersSummaryGroupId(result[nextIndex]) === currentGroupId
    ) {
      shipmentRows.push(result[nextIndex]);
      nextIndex += 1;
    }

    const totalQuantityByShipment = shipmentRows.reduce(
      (sum, row) => sum + getOrdersSummaryGroupQuantity(row),
      0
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

    if (!currentRow.stockOrderId) {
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
      result[nextIndex].stockOrderId === currentRow.stockOrderId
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

  result.forEach((row, index) => {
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
  return result.map((row, index) => ({
    ...row,
    positionNumber: index + 1
  }));
});

const ordersSummaryTotals = computed(() => state.ordersSummaryTotals);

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
  state.isShowBelongin = false;
  state.isShowProductionModal = false;
  state.isShowCompanyModal = false;
  state.isShowWorkersForIzd = false;
  state.isShowModalScladOrder = false;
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

const openScladOrderById = (stockOrderId: number | null): void => {
  if (!stockOrderId) return;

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

const startTour = () => {
  onboardingStore.runTour('modal-shipments-to-ized');
};

const getShipmentParentItem = (
  item: any,
  isRelative: boolean,
  neo4jChildrens?: Neo4jRelativesStairs[],
  parentLoadedId?: string | number
): ITableShipmentOrderParentItem => {
  return {
    id: item.id,
    loadedId: `${parentLoadedId ? `${parentLoadedId}-` : ''}${item.id}-${item.entityId}`,
    calculatedCreateTime: item.calculatedCreateTime,
    countOnOrder: item.countPerShipment,
    dateOrderd: item.shipmentOrderDate,
    deficitOnOrder: item.deficitForOrder,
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

const getStockOrderParentItem = (
  item: any,
  isRelative: boolean,
  neo4jChildrens?: Neo4jRelativesStairs[],
  parentLoadedId?: string | number
): ITableStockOrderParentItem => {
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
    isRelative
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
 * Показывает сообщение об ошибке запроса и исключает штатную отмену запроса.
 * @param error Ошибка, полученная при загрузке данных.
 */
const handleFetchError = (error: unknown): boolean => {
  // Не показываем ошибку и не меняем статус таблицы для отмененного запроса.
  if (isAbortError(error)) return false;

  // Показываем текст клиентской ошибки, если сервер вернул его в ответе.
  if (isClientError(error)) {
    showMessage('', error.message, 'e');
    return true;
  }

  // Показываем единое сообщение для неизвестной ошибки загрузки.
  showMessage('', 'Сообщение об ошибке', 'e');
  return true;
};

/**
 * Загружает базовую информацию детали или сборочной единицы для шапки окна.
 */
const loadEntityInfo = async (): Promise<void> => {
  try {
    // Выбираем отдельный запрос базовой сущности по текущему типу.
    if (props.type === EntityTypes.detal) {
      // Сохраняем деталь только после успешного завершения запроса.
      state.izdels = await detalStore.getOneDetal({
        id: props.id,
        modelsInclude: []
      });
    } else if (props.type === EntityTypes.cbed) {
      // Сохраняем сборочную единицу только после успешного завершения запроса.
      state.izdels = await cbedStore.getOneCbEdById({
        id: props.id,
        modelsInclude: [],
        isExtension: false
      });
    }
  } catch (error) {
    // Обрабатываем ошибку базовой информации независимо от запросов таблиц.
    handleFetchError(error);
  }
};

/**
 * Загружает складские заказы для отдельной таблицы.
 */
const loadStockOrders = async (): Promise<void> => {
  // Сбрасываем ошибку только таблицы складских заказов перед повтором запроса.
  state.isStockOrdersFetchError = false;

  // Показываем skeleton в таблице потребности на время запроса.
  state.isDemandItemsLoading = true;

  try {
    // Получаем данные запроса в локальную переменную, сохраняя старые строки.
    let stockOrdersItems = [];

    // Для изделия складские заказы приходят вместе с базовой сущностью.
    if (props.type === EntityTypes.product) {
      const product = await productStore.getAllProductById({
        id: props.id,
        modelsInclude: [ModuleInclude.shipments, ModuleInclude.stock_order]
      });

      // Пустой ответ считаем ошибкой загрузки таблицы.
      if (!product) {
        showMessage('', 'Сообщение об ошибке', 'e');
        state.isStockOrdersFetchError = true;
        return;
      }

      // Обновляем шапку и строки только после успешного ответа.
      state.izdels = product;
      stockOrdersItems = product.stock_orders_items || [];
    } else if (
      props.type === EntityTypes.detal ||
      props.type === EntityTypes.cbed
    ) {
      // Для детали и сборочной единицы используем отдельный запрос заказов.
      const result = await fetchGetStockOrderItems(
        props.type === EntityTypes.detal ? IzdType.detal : IzdType.cbed,
        props.id
      );

      // Пустой ответ считаем ошибкой загрузки таблицы.
      if (!result) {
        showMessage('', 'Сообщение об ошибке', 'e');
        state.isStockOrdersFetchError = true;
        return;
      }

      // Сохраняем полученные заказы для пересчета таблицы.
      stockOrdersItems = result;
    } else {
      // Для материала таблица складских заказов не требует отдельного запроса.
      return;
    }

    // Пересчитываем строки только после успешной загрузки новых данных.
    sortedShipmentsAndWorkings(
      { izd: state.izdels, type: props.type },
      stockOrdersItems
    );
  } catch (error) {
    // Устанавливаем ошибку только для таблицы складских заказов.
    state.isStockOrdersFetchError = handleFetchError(error);
  }
};

/**
 * Загружает активные поставки материала для отдельной таблицы.
 */
const loadDeliveries = async (): Promise<void> => {
  // Сбрасываем ошибку только таблицы поставок перед повтором запроса.
  state.isDeliveriesFetchError = false;

  try {
    // Загружаем материал и связанные поставки одним исходным запросом.
    const material: ModelMaterialShipmentsResponse =
      await fetchShipmentAndOrders(props.id);

    // Пустой ответ считаем ошибкой загрузки таблицы.
    if (!material) {
      showMessage('', 'Сообщение об ошибке', 'e');
      state.isDeliveriesFetchError = true;
      return;
    }

    // Обновляем шапку только после успешной загрузки материала.
    state.izdels = material;

    // Заменяем строки поставок только после успешной подготовки данных.
    state.deliveriesList = getDeliveriesList(
      material.deliveries || [],
      material.id,
      EnumEntityDeliveryItem.material
    );
  } catch (error) {
    // Устанавливаем ошибку только для таблицы поставок.
    state.isDeliveriesFetchError = handleFetchError(error);
  }
};

/**
 * Загружает родительские заказы покупателя для отдельной таблицы.
 */
const loadShipmentParentOrderItems = async (): Promise<void> => {
  // Сбрасываем ошибку и показываем skeleton только для текущей таблицы.
  state.isShipmentItemsFetchError = false;
  state.isShipmentItemsLoading = true;

  try {
    // Загружаем дерево связей, необходимое запросам заказов покупателя.
    const relatives = await fetchGetRelativesStairs(
      props.type as IzdType,
      props.id
    );

    // Пустой ответ дерева считаем ошибкой загрузки текущей таблицы.
    if (!relatives) {
      showMessage('', 'Сообщение об ошибке', 'e');
      state.isShipmentItemsFetchError = true;
      return;
    }

    // Подготавливаем новые строки отдельно, чтобы сохранить старые при ошибке.
    const shipmentItems: ITableShipmentOrderParentItem[] = [];
    const demandItems = await fetchGetPlanningOrderDocuments({
      itemId: props.id,
      itemType: props.type as IzdType
    });

    // Приводим серверные узлы планирования к клиентскому типу таблицы с обязательным id.
    newState.demandItems = demandItems.map((item, idx) =>
      getDemandOrderItem(item, undefined, idx)
    );

    // Создаем список задач для параллельной загрузки заказов.
    const promises = [];
    const pool = new PromisePoolService(5);
    let hasInvalidResponse = false;

    // Создаем отдельную задачу запроса для каждого родственного элемента.
    for (const shipmentItem of relatives.shipments) {
      const shipmentFunc = async () => {
        // Загружаем заказы покупателя для текущего элемента дерева.
        const result = await fetchGetShipmentItemsByEntity({
          entityType: asignType[shipmentItem.itemType],
          entityId: shipmentItem.itemId,
          childId: props.id,
          childType: props.type as IzdType
        });

        // Фиксируем пустой ответ конкретного запроса без очистки старых строк.
        if (!result) {
          hasInvalidResponse = true;
          return;
        }

        // Добавляем преобразованные строки во временный список.
        for (const shipment of result) {
          shipmentItems.push(
            getShipmentParentItem(
              shipment,
              shipmentItem.isRelative,
              shipmentItem.childrens
            )
          );
        }
      };

      // Добавляем запрос в пул ограниченной параллельности.
      promises.push(shipmentFunc);
    }

    // Выполняем все запросы таблицы и заменяем строки только после успеха.
    await pool.runTasks(promises);

    // Не заменяем текущие строки, если один из запросов вернул пустой ответ.
    if (hasInvalidResponse) {
      showMessage('', 'Сообщение об ошибке', 'e');
      state.isShipmentItemsFetchError = true;
      return;
    }

    newState.shipmentItems = shipmentItems;
  } catch (error) {
    // Устанавливаем ошибку только для таблицы заказов покупателя.
    state.isShipmentItemsFetchError = handleFetchError(error);
  } finally {
    // Гарантированно скрываем skeleton текущей таблицы.
    state.isShipmentItemsLoading = false;
  }
};

/**
 * Загружает родительские складские заказы для отдельной таблицы.
 */
const loadStockOrderParentItems = async (): Promise<void> => {
  // Сбрасываем ошибку и показываем skeleton только для текущей таблицы.
  state.isStockOrderParentItemsFetchError = false;
  state.isStockOrderParentItemsLoading = true;

  try {
    // Загружаем дерево связей, необходимое запросам складских заказов.
    const relatives = await fetchGetRelativesStairs(
      props.type as IzdType,
      props.id
    );

    // Пустой ответ дерева считаем ошибкой загрузки текущей таблицы.
    if (!relatives) {
      showMessage('', 'Сообщение об ошибке', 'e');
      state.isStockOrderParentItemsFetchError = true;
      return;
    }

    // Подготавливаем новые строки отдельно, чтобы сохранить старые при ошибке.
    const stockOrderItems: ITableStockOrderParentItem[] = [];
    const promises = [];
    const pool = new PromisePoolService(5);
    let hasInvalidResponse = false;

    // Создаем отдельную задачу запроса для каждого родственного элемента.
    for (const stockOrderElement of relatives.stockOrders) {
      const storageFunc = async () => {
        // Загружаем складские заказы для текущего элемента дерева.
        const result = await fetchGetStockOrderItems(
          asignType[stockOrderElement.itemType],
          stockOrderElement.itemId
        );

        // Фиксируем пустой ответ конкретного запроса без очистки старых строк.
        if (!result) {
          hasInvalidResponse = true;
          return;
        }

        // Добавляем преобразованные строки во временный список.
        for (const order of result) {
          stockOrderItems.push(
            getStockOrderParentItem(
              order,
              stockOrderElement.isRelative,
              stockOrderElement.childrens
            )
          );
        }
      };

      // Добавляем запрос в пул ограниченной параллельности.
      promises.push(storageFunc);
    }

    // Выполняем все запросы таблицы и заменяем строки только после успеха.
    await pool.runTasks(promises);

    // Не заменяем текущие строки, если один из запросов вернул пустой ответ.
    if (hasInvalidResponse) {
      showMessage('', 'Сообщение об ошибке', 'e');
      state.isStockOrderParentItemsFetchError = true;
      return;
    }

    newState.stockOrderParentItems = stockOrderItems;
  } catch (error) {
    // Устанавливаем ошибку только для таблицы родительских заказов склада.
    state.isStockOrderParentItemsFetchError = handleFetchError(error);
  } finally {
    // Гарантированно скрываем skeleton текущей таблицы.
    state.isStockOrderParentItemsLoading = false;

    // Скрываем skeleton таблицы потребности после завершения запроса.
    state.isDemandItemsLoading = false;
  }
};

/**
 * Загружает производственные задания для отдельной таблицы.
 */
const loadProductionTasks = async (): Promise<void> => {
  // Сбрасываем ошибку только таблицы производственных заданий.
  state.isProductionTasksFetchError = false;

  // Для материала таблица производственных заданий не загружается.
  if (props.type === EntityTypes.material) return;

  try {
    // Повторяем исходный запрос с текущими параметрами модального окна.
    const result = await productionTaskStore.fetchByEntity({
      entityId: props.id,
      entityType: props.type as EntityTypes
    });

    // Пустой ответ считаем ошибкой загрузки таблицы.
    if (!result) {
      showMessage('', 'Сообщение об ошибке', 'e');
      state.isProductionTasksFetchError = true;
      return;
    }

    // Заменяем строки только после успешного ответа.
    state.productionTasks = result;
  } catch (error) {
    // Устанавливаем ошибку только для таблицы производственных заданий.
    state.isProductionTasksFetchError = handleFetchError(error);
  }
};

/**
 * Загружает дочерние заказы покупателя для раскрытой строки таблицы.
 */
const handleLoadShipmentsChildren = async (
  item: ITableShipmentOrderParentItem
): Promise<void> => {
  // Сбрасываем ошибку таблицы перед отдельной загрузкой дочерних строк.
  state.isShipmentItemsFetchError = false;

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
  } catch (error) {
    // Ошибка дочернего запроса относится только к таблице заказов покупателя.
    state.isShipmentItemsFetchError = handleFetchError(error);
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
  // Сбрасываем ошибку таблицы перед отдельной загрузкой дочерних строк.
  state.isStockOrderParentItemsFetchError = false;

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
  } catch (error) {
    // Ошибка дочернего запроса относится только к таблице складских заказов.
    state.isStockOrderParentItemsFetchError = handleFetchError(error);
  } finally {
    // Скрываем skeleton дочерних складских строк после завершения загрузки.
    removeLoadingStockOrderChildrenId(item.loadedId);
  }
};

/**
 * Загружает родительские заказы покупателя и склада для текущей сущности.
 */
const loadParentOrderItems = async (): Promise<void> => {
  // Показываем skeleton в таблице заказов покупателя на время запроса.
  state.isShipmentItemsLoading = true;

  // Показываем skeleton в таблице родительских заказов склада на время запроса.
  state.isStockOrderParentItemsLoading = true;

  // Показываем skeleton в таблице потребности на время запроса.
  state.isDemandItemsLoading = true;

  try {
    // Загружаем дерево родственных сущностей для поиска заказов.
    newState.neo4jItems = await fetchGetRelativesStairs(
      props.type as IzdType,
      props.id
    );

    const demandItems = await fetchGetPlanningOrderDocuments({
      itemId: props.id,
      itemType: props.type as IzdType
    });

    // Приводим серверные узлы планирования к клиентскому типу таблицы с обязательным id.
    newState.demandItems = demandItems.map((item, idx) =>
      getDemandOrderItem(item, undefined, idx)
    );

    // Создаем список задач для параллельной загрузки заказов.
    const promises = [];

    // Ограничиваем количество параллельных запросов.
    const pool = new PromisePoolService(5);

    // Формируем задачи загрузки для каждого родственного элемента.

    for (const shipmentItem of newState.neo4jItems.shipments) {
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

    if (props.type !== IzdType.product)
      for (const stockOrderElement of newState.neo4jItems.stockOrders) {
        const storageFunc = async () => {
          // Загружаем заказы склада для текущего родственного элемента.
          const result = await fetchGetStockOrderItems(
            asignType[stockOrderElement.itemType],
            stockOrderElement.itemId
          );

          // Преобразуем каждый заказ склада в строку таблицы.
          for (const order of result) {
            const transformOrder = getStockOrderParentItem(
              order,
              stockOrderElement.isRelative,
              stockOrderElement.childrens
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
  } finally {
    // Скрываем skeleton таблицы заказов покупателя после завершения запроса.
    state.isShipmentItemsLoading = false;

    // Скрываем skeleton таблицы родительских заказов склада после завершения запроса.
    state.isStockOrderParentItemsLoading = false;

    // Скрываем skeleton таблицы потребности после завершения запроса.
    state.isDemandItemsLoading = false;
  }
};

/**
 * Загружает данные модального окна и управляет общим и табличным loader-состоянием.
 */
const computedShipments = async (): Promise<void> => {
  // Показываем общий loader, пока не загрузится базовая информация сущности.
  state.loader = true;

  try {
    // Для детали и сборочной единицы отдельно загружаем данные шапки.
    if (props.type === EntityTypes.detal || props.type === EntityTypes.cbed) {
      await loadEntityInfo();
    }

    // Загружаем основную таблицу, которая также наполняет шапку для своего типа.
    if (props.type === EntityTypes.material) {
      await loadDeliveries();
    } else {
      await loadStockOrders();
    }

    // Скрываем общий loader и оставляем локальные skeleton в таблицах.
    state.loader = false;

    // Запускаем загрузку родительских заказов для таблиц.
    const loadParentOrdersPromise = loadParentOrderItems();

    // Создаем задачу загрузки производственных заданий, если они нужны.
    const loadProductionTasksPromise =
      props.type !== EntityTypes.material
        ? productionTaskStore
            .fetchByEntity({
              entityId: props.id,
              entityType: props.type as EntityTypes
            })
            .then(resultProductionTask => {
              // Сохраняем производственные задания, если API вернул данные.
              if (resultProductionTask) {
                state.productionTasks = resultProductionTask;
              }
            })
        : Promise.resolve();

    // Дожидаемся окончания загрузки родительских заказов и производственных заданий.
    let loadOrdersSummaryPromise = Promise.resolve();

    if (props.type !== EntityTypes.material) {
      state.isOrdersSummaryLoading = true;
      state.ordersSummaryByProductionTask = [];
      state.ordersSummaryTotals = getEmptyOrdersSummaryTotals();

      loadOrdersSummaryPromise = fetchOrdersSummaryByEntity(
        props.type as IzdType,
        props.id
      )
        .then(result => {
          state.ordersSummaryByProductionTask = normalizeOrdersSummaryRows(
            result?.rows || []
          );
          state.ordersSummaryTotals = {
            totalOrderNeed: Number(result?.totalOrderNeed || 0),
            totalQuantityByStockOrder: Number(
              result?.totalQuantityByStockOrder || 0
            ),
            totalStockOrderNeed: Number(result?.totalStockOrderNeed || 0),
            totalDeficitWithPlannedIncoming: Number(
              result?.totalDeficitWithPlannedIncoming || 0
            ),
            totalDeficit: Number(result?.totalDeficit || 0)
          };
        })
        .finally(() => {
          state.isOrdersSummaryLoading = false;
        });
    }

    await Promise.all([
      loadParentOrdersPromise,
      loadProductionTasksPromise,
      loadOrdersSummaryPromise
    ]);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    console.error(error);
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

const openProductionTask = (taskId: number): void => {
  state.selectProductionTaskId = taskId;
  state.isShowProductionModal = true;
};

/**
 * Сбрасывает данные модального окна при закрытии.
 */
const reset = (): void => {
  // Очищаем список производственных заданий.
  state.productionTasks = [];

  state.ordersSummaryByProductionTask = [];
  state.ordersSummaryTotals = getEmptyOrdersSummaryTotals();
  state.isOrdersSummaryLoading = false;

  // Очищаем список складских заказов.
  state.stockOrders = [];

  // Сбрасываем суммарное количество по родительским складским заказам.
  state.allKolvoParentSclad = 0;

  // Сбрасываем остаток по родительским складским заказам.
  state.allKolvoLeftToDoParentSclad = 0;

  // Очищаем базовую сущность модального окна.
  state.izdels = null;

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

  // Очищаем список строк, для которых грузятся дочерние заказы склада.
  state.loadingStockOrderChildrenIds = [];

  // Очищаем родительские заказы покупателя.
  newState.shipmentItems = [];

  // Очищаем родительские заказы склада.
  newState.stockOrderParentItems = [];

  // Сбрасываем ошибку таблицы складских заказов.
  state.isStockOrdersFetchError = false;

  // Сбрасываем ошибку таблицы производственных заданий.
  state.isProductionTasksFetchError = false;

  // Сбрасываем ошибку и строки таблицы поставок.
  state.isDeliveriesFetchError = false;
  state.deliveriesList = [];
  // Очищаем дерево родственных сущностей.
  newState.neo4jItems = null;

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

onMounted(async () => {
  if (props.open === undefined) {
    state.openModal = true;
    state.loader = true;
    await computedShipments();
    state.loader = false;
  }
});
</script>

<style scoped>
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

.modal-shipments-to-ized__block {
  gap: 15px;
  overflow-x: hidden;
}

.modal-shipments-to-ized__results {
  gap: 10px;
}

.modal-shipments-to-ized__info {
  display: flex;
  gap: 10px;

  font-size: 18px;
  color: var(--primary-color);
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
  color: var(--text-color);
}

.modal-shipments-to-ized__info-value_link {
  color: var(--link-color);

  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.modal-shipments-to-ized__counts {
  gap: 11px;
}
.modal-shipments-to-ized__count {
  font-weight: 700;
  color: var(--primary-color);
}

.modal-shipments-to-ized__row {
  transition: all 0.2s ease;
  cursor: pointer;
}

.modal-shipments-to-ized__row:hover {
  background-color: var(--primary-pressed-light-color);
}

.modal-shipments-to-ized__empty {
  color: var(--primary-color);
  font-weight: 700;
}

th.modal-shipments-to-ized__th {
  line-height: 100%;
  height: 66px;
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

.modal-shipments-to-ized__td_group-left-border {
  border-left: 0.5px solid var(--border-color);
}

.modal-shipments-to-ized__td_not-deficit {
  background-color: var(--button-neutral-color);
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
