<template>
  <ModalRight
    class="modal-shipments-to-ized"
    data-testid="ModalShipmentsToIzed-RightMenu-Modal"
    data-tour-id="ModalShipmentsToIzed-RightMenu-Modal"
    width="1445px"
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

            <CopyIcon :content="state.izdels.name || ''" />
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
              {{ moreMinusNum(state.izdels?.quantity - state.izdels?.in_kit) }}
            </span>
          </div>
        </div>

        <div class="modal-shipments-to-ized__block">
          <span
            class="modal-shipments-to-ized__block-title"
            data-testid="ModalShipmentsToIzed-Title-Block"
            data-tour-id="ModalShipmentsToIzed-Title-Block"
          >
            {{ $tt('orderList.blockTitle.customerOrder') }}
          </span>

          <TableShipmentOrderParent
            :items="newState.shipmentItems"
            @load-childrens="handleLoadShipmentsChildren"
          />
          <template v-if="state.shipmentsList.length">
            <YTable data-testid="ModalShipmentsToIzed-Table-Buyers">
              <template #head>
                <YHeadTableRow
                  data-testid="ModalShipmentsToIzed-Thead-RowBuyers"
                >
                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-Designation"
                    data-tour-id="ModalShipmentsToIzed-Thead-Designation"
                  >
                    Обозначение
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-Name"
                    data-tour-id="ModalShipmentsToIzed-Thead-Name"
                  >
                    Наименование
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-Order"
                    data-tour-id="ModalShipmentsToIzed-Thead-Order"
                  >
                    {{ $tt('orderList.table.headers.number') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-DateOrder"
                    data-tour-id="ModalShipmentsToIzed-Thead-DateOrder"
                  >
                    {{ $tt('orderList.table.headers.dateOrder') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-DatePlanShipping"
                    data-tour-id="ModalShipmentsToIzed-Thead-DatePlanShipping"
                  >
                    {{ $tt('orderList.table.headers.datePlane') }}
                  </YTableTh>

                  <TableThSort
                    v-model="state.sortDescShipment"
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-WarehouseReadinessDate"
                    data-tour-id="ModalShipmentsToIzed-Thead-WarehouseReadinessDate"
                  >
                    {{ $t('orderList.table.headers.warehouseReadinessDate') }}
                  </TableThSort>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-ColvoOrder"
                    data-tour-id="ModalShipmentsToIzed-Thead-ColvoOrder"
                  >
                    {{ $tt('orderList.table.headers.countProduct') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-DeficitOrder"
                    data-tour-id="ModalShipmentsToIzed-Thead-DeficitOrder"
                  >
                    {{ $tt('orderList.table.headers.deficit') }}
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #body>
                <YTableRow
                  v-for="shipment of sortedShipmentsList"
                  :key="shipment?.id"
                  class="modal-shipments-to-ized__row"
                  :class="{
                    'modal-shipments-to-ized__row_not-deficit':
                      shipment?.deficitByShipments === 0
                  }"
                  :data-testid="`ModalShipmentsToIzed-Tbody-List${shipment.id}`"
                  @click="openShipments(shipment.id)"
                >
                  <YTableTd
                    class="modal-shipments-to-ized__td"
                    data-testid="ModalShipmentsToIzed-Tbody-Designation"
                  >
                    {{ shipment?.product?.designation || '-' }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td"
                    data-testid="ModalShipmentsToIzed-Tbody-Name"
                  >
                    {{ shipment?.product?.name || '-' }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-NumberOrder"
                  >
                    {{ shipment.number_order }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-DateOrder"
                  >
                    {{ getLocalDate(shipment.date_order) }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-DateShipments"
                  >
                    {{ getLocalDate(shipment?.date_shipments) }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-WarehouseReadinessDate"
                  >
                    {{ getLocalDate(shipment?.warehouse_readiness_date, '-') }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-CountPerShipment"
                  >
                    {{ shipment?.countPerShipment }}
                  </YTableTd>

                  <YTableTd
                    v-number-colored
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-DeficitByShipments"
                  >
                    {{ shipment?.deficitByShipments }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>

            <p
              class="modal-shipments-to-ized__count"
              data-testid="ModalShipmentsToIzed-TotalLabel"
              data-tour-id="ModalShipmentsToIzed-TotalLabel"
            >
              {{ $tt('orderList.totals.total') }}: {{ state.allKolvo }}
            </p>
          </template>

          <span
            v-else
            class="modal-shipments-to-ized__empty"
            data-testid="ModalShipmentsToIzed-noOrders"
          >
            {{ $tt('orderList.empty.order') }}
          </span>
        </div>

        <div
          class="modal-shipments-to-ized__block"
          data-testid="ModalShipmentsToIzed-ParentScladOrders"
        >
          <p
            class="modal-shipments-to-ized__block-title"
            data-testid="ModalShipmentsToIzed-TitleParentSclad-Orders"
            data-tour-id="ModalShipmentsToIzed-TitleParentSclad-Orders"
          >
            {{ $t('orderList.blockTitle.parentStorageOrder') }}
          </p>

          <TableStockOrderParent
            :items="newState.stockOrderItems"
            @load-childrens="handleLoadStockOrderChildren"
          />
          <template v-if="state.parentsStockOrders.length">
            <YTable data-testid="ModalShipmentsToIzed-Table-ParentSclad">
              <template #head>
                <YHeadTableRow
                  data-testid="ModalShipmentsToIzed-Thead-RowParentSclad"
                >
                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_parent"
                    data-testid="ModalShipmentsToIzed-TheadParentSclad-ParentDesignation"
                    data-tour-id="ModalShipmentsToIzed-TheadParentSclad-ParentDesignation"
                  >
                    {{ $t('orderList.table.headers.parentDesignation') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_parent"
                    data-testid="ModalShipmentsToIzed-TheadParentSclad-ParentName"
                    data-tour-id="ModalShipmentsToIzed-TheadParentSclad-ParentName"
                  >
                    {{ $t('orderList.table.headers.parentName') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_parent"
                    data-testid="ModalShipmentsToIzed-TheadParentSclad-Number"
                    data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Number"
                  >
                    {{ $t('orderList.table.headers.number') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_parent"
                    data-testid="ModalShipmentsToIzed-TheadParentSclad-Date"
                    data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Date"
                  >
                    {{ $t('orderList.table.headers.dateOrder') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_parent"
                    data-testid="ModalShipmentsToIzed-TheadParentSclad-RequiredTime"
                    data-tour-id="ModalShipmentsToIzed-TheadParentSclad-RequiredTime"
                  >
                    {{ $t('orderList.table.headers.requiredTime') }}
                  </YTableTh>

                  <TableThSort
                    v-model="state.sortDescParentStock"
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_parent"
                    data-testid="ModalShipmentsToIzed-TheadParentSclad-Warehouse"
                    data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Warehouse"
                  >
                    {{ $t('orderList.table.headers.warehouseReadinessDate') }}
                  </TableThSort>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_parent"
                    data-testid="ModalShipmentsToIzed-TheadParentSclad-Colvo"
                    data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Colvo"
                  >
                    {{ $t('orderList.table.headers.countTask') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_parent"
                    data-testid="ModalShipmentsToIzed-TheadParentSclad-Capitalized"
                    data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Capitalized"
                  >
                    {{ $t('orderList.table.headers.arrivedOnOrder') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_parent"
                    data-testid="ModalShipmentsToIzed-TheadParentSclad-Deficit"
                    data-tour-id="ModalShipmentsToIzed-TheadParentSclad-Deficit"
                  >
                    {{ $t('orderList.table.headers.deficit') }}
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #body>
                <YTableRow
                  v-for="work of sortedParentStockOrders"
                  :key="work.id"
                  class="modal-shipments-to-ized__row"
                  :data-testid="`ModalShipmentsToIzed-TbodyParentSclad-StockOrder${work.id}`"
                  @click="openScladShipments(work)"
                >
                  <YTableTd
                    class="modal-shipments-to-ized__td"
                    data-testid="ModalShipmentsToIzed-TbodyParentSclad-Designation"
                  >
                    {{ work.relativeDesignation || '-' }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td"
                    data-testid="ModalShipmentsToIzed-TbodyParentSclad-Name"
                  >
                    {{ work.relativeName || '-' }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentSclad-Number"
                  >
                    {{ work?.stock_order?.number_order }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentSclad-DateOrder"
                  >
                    {{
                      work?.stock_order?.date_order
                        ? getLocalDate(work?.stock_order?.date_order)
                        : '-'
                    }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentSclad-RequiredTime"
                  >
                    {{ getRequiredReadinessTime(work) }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center link"
                    data-testid="ModalShipmentsToIzed-TbodyParentSclad-Warehouse"
                    @click.stop="handleClickWarehouseReadinessDate(work)"
                  >
                    {{ getLocalDate(work?.warehouse_readiness_date, '-') }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentSclad-CountShipments"
                  >
                    {{ work.count_shipments }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentSclad-CountCreate"
                  >
                    {{ work.count_create }}
                  </YTableTd>

                  <YTableTd
                    v-number-colored
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyParentSclad-Deficit"
                  >
                    {{ work.deficitByStockOrderItem }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>

            <div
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
            </div>
          </template>

          <span
            v-else
            class="modal-shipments-to-ized__empty"
            data-testid="ModalShipmentsToIzed-noOrdersParentSclad"
          >
            {{ $t('orderList.empty.order') }}
          </span>
        </div>

        <div
          class="modal-shipments-to-ized__block"
          data-testid="ModalShipmentsToIzed-ScladOrders"
        >
          <p
            class="modal-shipments-to-ized__block-title"
            data-testid="ModalShipmentsToIzed-TitleSclad-Orders"
            data-tour-id="ModalShipmentsToIzed-TitleSclad-Orders"
          >
            {{ $tt('orderList.blockTitle.storageOrder') }}
          </p>

          <template v-if="state.stockOrders.length">
            <YTable data-testid="ModalShipmentsToIzed-Table-Sclad">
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
                    Дата плановой готовности склада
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
                    {{ getRequiredReadinessTime(work) }}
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

        <div
          class="modal-shipments-to-ized__block"
          data-testid="ModalShipmentsToIzed-ProductionTask"
        >
          <p
            class="modal-shipments-to-ized__block-title"
            data-testid="ModalShipmentsToIzed-ProductionTask-Title"
            data-tour-id="ModalShipmentsToIzed-ProductionTask-Title"
          >
            {{ $tt('orderList.blockTitle.productionTasks') }}
          </p>

          <YTable
            v-if="state.productionTasks.length"
            data-testid="ModalShipmentsToIzed-ProductionTask-Table"
          >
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

        <div
          v-if="!props.onlyByerOrder && type === EntityTypes.material"
          class="modal-shipments-to-ized__block"
          data-testid="ModalShipmentsToIzed-DeliveryList"
        >
          <p
            class="modal-shipments-to-ized__block-title"
            data-testid="ModalShipmentsToIzed-DeliveryList-Title"
          >
            {{ $tt('orderList.blockTitle.deliveries') }}
          </p>

          <template v-if="state.deliveriesList.length">
            <YTable data-testid="ModalShipmentsToIzed-DeliveryList-Table">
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
                {{ $tt('orderList.totals.totalPieces') }}: {{ deliveriesCount }}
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
      </section>

      <ModalShipments
        :data-testid="`ModalShipmentsToIzed-ModalShipments${state.shipmentsId}`"
        :id-shipments="state.shipmentsId"
        :open="state.isShowModalShipemnts"
        @unmount-close="unmountCloseShipmentsModal"
      />

      <ModalWorker
        data-testid="ModalShipmentsToIzed-ModalWorker"
        :acess="props.acess"
        :open="state.isShowModalScladOrder"
        :stock-order-id="state.selectScladOrderId"
        @unmount-change-stock-order-item="unnmountChangeStockOrderItem"
        @unmount-close="unmountCloseScladShipments"
        @unmount-delete-stock-order="unmountDeleteStockOrder"
        @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
      />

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
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных Единиц => колонка заказы => список заказов
 * [DiscoveryConditions]:
 * Кликнул на "добавить заказ" => "список заказов"
 */

import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import { reactive, onMounted, computed, watch } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import {
  IDeliverieToIzed,
  IParentStockOrderItem,
  IStockOrderItemWithRequiredReadinessTime,
  IShipmentsAndOrdersResponse,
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
  PromisePoolService
} from '@pksep/zod-shared';
import { useProductionTaskStore } from '@/stores/production-task';
import ModalRight from '@/UI/ModalRight.vue';
import { useAuthStore } from '@/stores/auth';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';
import useMaterials from '@/api/materials';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';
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
import useStockOrder from '@/api/stock-order';
import useNeo4j from '@/api/neo4j';
import TableStockOrderParent from '@/components/modals/ModalShipmentToIzed/TableStockOrderParent.vue';
import TableShipmentOrderParent from '@/components/modals/ModalShipmentToIzed/TableShipmentOrderParent.vue';
import {
  ITableShipmentOrderParentItem,
  ITableStockOrderParentItem
} from '@/components/modals/ModalShipmentToIzed/interface';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const onboardingStore = useOnboardingStore();

const authStore = useAuthStore();
const { fetchShipmentAndOrders } = useMaterials();
const { fetchGetStockOrderItems } = useStockOrder();
const { fetchGetRelativesStairs } = useNeo4j();

const { fetchGetShipmentItemsByEntity } = useShipments();

const props = withDefaults(defineProps<IModalShipmentsToIzedProps>(), {
  open: undefined
});
const emit = defineEmits<IModalShipmentsToIzedEmit>();

const productionTaskStore = useProductionTaskStore();

const newState = reactive<{
  shipmentItems: ITableShipmentOrderParentItem[];
  stockOrderItems: ITableStockOrderParentItem[];
  neo4jItems: Neo4jRelativesStairs[];
}>({
  shipmentItems: [],
  stockOrderItems: [],
  neo4jItems: []
});

const asignType: Record<string, IzdType> = {
  Product: IzdType.product,
  Cbed: IzdType.cbed,
  Detal: IzdType.detal
};

const state = reactive({
  shipmentsId: null,
  stockOrders: [] as IStockOrderItemWithRequiredReadinessTime[],
  parentsStockOrders: [] as IParentStockOrderItem[],
  shipmentsList: [],
  allKolvo: 0,
  allKolvoSclad: 0,
  allKolvoParentSclad: 0,
  openModal: false,
  allKolvoLeftToDo: 0,
  allKolvoLeftToDoParentSclad: 0,

  selectScladOrderId: null,
  selectCompanyId: null,
  isShowModalScladOrder: false,
  isShowModalShipemnts: false,
  isShowProductionModal: false,
  isShowCompanyModal: false,
  isShowWorkersForIzd: false,
  loader: true,

  izdels: null,
  isShowBelongin: false,
  productionTasks: [],
  selectProductionTaskId: null,
  workersFotIzd: {
    id: null,
    type: null,
    name: '',
    designation: ''
  },
  deliveriesList: [] as IDeliverieToIzed[],
  sortDescStock: undefined,
  sortDescShipment: undefined,
  sortDescParentStock: undefined
});

const { sortedShipmentsAndWorkings, counAllKolvoIzd, recalculateScladOrders } =
  useShipmentsForIzd(state);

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

const sortedShipmentsList = computed(() =>
  sortByDate(
    state.shipmentsList,
    state.sortDescShipment,
    item => item.warehouse_readiness_date
  )
);

const sortedParentStockOrders = computed(() =>
  sortByDate(
    state.parentsStockOrders,
    state.sortDescParentStock,
    item => item.warehouse_readiness_date
  )
);

const destroyModalF = (): void => {
  state.openModal = false;
  emit('unmount-close');
};

const unmountDeleteStockOrder = (stockOrder: ModelStockOrder): void => {
  state.stockOrders = state.stockOrders.filter(
    item => item.stock_order_id !== stockOrder.id
  );

  recalculateScladOrders(state.stockOrders);
  unmountCloseScladShipments();

  emit('unmount-delete-stock-order', stockOrder);
};

const unmountDeleteStockOrderItem = (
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

const unmountCloseShipmentsModal = (): void => {
  state.isShowModalShipemnts = false;
};

const unmountCloseScladShipments = (): void => {
  state.isShowModalScladOrder = false;
};

const unmountCloseModal = (): void => {
  state.selectCompanyId = null;
  state.isShowBelongin = false;
  state.isShowProductionModal = false;
  state.isShowCompanyModal = false;
  state.isShowWorkersForIzd = false;
};

const unmountEditWorkersForIzd = async (): Promise<void> => {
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

/**
 * Возвращает требуемое время готовности для строки заказа склада.
 * @param stockOrderItem строка заказа склада
 */
const getRequiredReadinessTime = (
  stockOrderItem:
    | IStockOrderItemWithRequiredReadinessTime
    | IParentStockOrderItem
    | null
): string => {
  // Для колонки "Требуемое время готовности" используем подготовленное сервером поле.
  if (!stockOrderItem?.requiredReadinessTime) return '-';

  return getLocalDateAndTime(stockOrderItem.requiredReadinessTime, true);
};

const openNeedsShipmentsToSclad = (): void => {
  state.isShowBelongin = true;
};

const openShipments = (id: number): void => {
  state.isShowModalShipemnts = true;
  state.shipmentsId = id;
};

const openScladShipments = (work: any): void => {
  if (!work?.stock_order?.id) return;
  state.selectScladOrderId = work.stock_order.id;
  state.isShowModalScladOrder = true;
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

/**
 * Возвращает список заказов склада родителей для текущей сущности.
 */
const getParentsStockOrdersItems = (
  response: IShipmentsAndOrdersResponse | null
): IParentStockOrderItem[] => {
  // Если массив не пришел, возвращаем пустой список для корректного рендера таблицы.
  if (!response?.parents_stock_orders_items?.length) return [];

  return response.parents_stock_orders_items.filter(item => {
    // Подстраховываемся от архивных строк и битых связей, чтобы не показывать мусор в таблице.
    return !item?.ban && !item?.stock_order?.ban;
  });
};

/**
 * Пересчитывает итоги по заказам склада родителей.
 */
const recalculateParentScladOrders = (
  response: IShipmentsAndOrdersResponse | null
): void => {
  const stockOrders = getParentsStockOrdersItems(response);

  state.allKolvoParentSclad = 0;
  state.allKolvoLeftToDoParentSclad = 0;
  state.parentsStockOrders = [];

  for (const stockOrder of stockOrders) {
    if (stockOrder?.stock_order?.ban || stockOrder?.ban) continue;

    state.parentsStockOrders.push(stockOrder);
    state.allKolvoParentSclad += Number(stockOrder.count_shipments);

    const countLeftToDo = moreMinusNum(
      stockOrder.count_shipments - stockOrder.count_create
    );

    if (countLeftToDo) {
      state.allKolvoLeftToDoParentSclad += countLeftToDo;
    }
  }

  state.parentsStockOrders = state.parentsStockOrders.sort((a, b) => {
    if (!a?.stock_order?.date_order) return 0;
    if (!b?.stock_order?.date_order) return Infinity;

    return (
      new Date(a.stock_order.date_order).getTime() -
      new Date(b.stock_order.date_order).getTime()
    );
  });
};

const startTour = () => {
  onboardingStore.runTour('modal-shipments-to-ized');
};

const getShipmentParentItem = (
  item: any,
  neo4jChildrens?: Neo4jRelativesStairs[]
): ITableShipmentOrderParentItem => {
  return {
    id: item.id,
    calculatedCreateTime: '',
    countOnOrder: item.countPerShipment,
    dateOrderd: item.shipmentOrderDate,
    deficitOnOrder: item.deficitForOrder,
    demand: item.needForOrder,
    designation: item.designation,
    image: item.avatar,
    name: item.name,
    numberCustomerOrder: item.shipmentNumber,
    plannedShipmentDate: item.plannedShipmentDate,
    warehouseReadinessDate: item.warehouseReadinessDate,
    description: item.description,
    attention: item.attention,
    discontinued: item.discontinued,
    childrens: [],
    neo4jChildrens: neo4jChildrens || []
  };
};

const getStockOrderParentItem = (
  item: any,
  neo4jChildrens?: Neo4jRelativesStairs[]
): ITableStockOrderParentItem => {
  return {
    id: item.id,
    calculatedCreateTime: item.requiredReadinessTime,
    comingOrder: item.count_create,
    countOnOrder: item.countForOrder,
    dateOrderd: item.stockOrderDate,
    deficitOnOrder: item.deficitForOrder,
    demand: item.needForOrder,
    designation: item.designation,
    image: item.image,
    name: item.name,
    numberStorageOrder: item.stockOrderNumber,
    type: item.type,
    warehouseReadinessDate: item.warehouseReadinessDate,
    attention: item.attention,
    description: item.description,
    discontinued: item.discontinued,
    childrens: [],
    neo4jChildrens: neo4jChildrens || []
  };
};

const handleLoadShipmentsChildren = async (
  item: ITableShipmentOrderParentItem
): Promise<void> => {
  const pool = new PromisePoolService(3);
  const promises = [];
  for (const element of item.neo4jChildrens) {
    const storageFunc = async () => {
      const result = await fetchGetShipmentItemsByEntity(
        asignType[element.itemType],
        element.itemId
      );

      for (const order of result) {
        const transformOrder = getShipmentParentItem(order, element.childrens);
        item.childrens.push(transformOrder);
      }
    };
    promises.push(storageFunc);
  }

  await pool.runTasks(promises);
};

const handleLoadStockOrderChildren = async (
  item: ITableStockOrderParentItem
): Promise<void> => {
  const pool = new PromisePoolService(3);
  const promises = [];
  for (const element of item.neo4jChildrens) {
    const storageFunc = async () => {
      const result = await fetchGetStockOrderItems(
        asignType[element.itemType],
        element.itemId
      );

      console.log('result', result);

      for (const order of result) {
        const transformOrder = getStockOrderParentItem(
          order,
          element.childrens
        );
        item.childrens.push(transformOrder);
      }
    };
    promises.push(storageFunc);
  }

  await pool.runTasks(promises);
};

const computedShipments = async (): Promise<void> => {
  state.loader = true;

  try {
    newState.neo4jItems = await fetchGetRelativesStairs(
      props.type as IzdType,
      props.id
    );

    const promises = [];
    const pool = new PromisePoolService(5);

    for (const element of newState.neo4jItems) {
      const shipmentFunc = async () => {
        const result = await fetchGetShipmentItemsByEntity(
          asignType[element.itemType],
          element.itemId
        );

        for (const shipment of result) {
          const transformShipment = getShipmentParentItem(
            shipment,
            element.childrens
          );
          newState.shipmentItems.push(transformShipment);
        }
      };

      const storageFunc = async () => {
        const result = await fetchGetStockOrderItems(
          asignType[element.itemType],
          element.itemId
        );

        for (const order of result) {
          const transformOrder = getStockOrderParentItem(
            order,
            element.childrens
          );
          newState.stockOrderItems.push(transformOrder);
        }
      };

      promises.push(storageFunc);

      promises.push(shipmentFunc);
    }

    await pool.runTasks(promises);

    let WI = [];

    switch (props.type) {
      case EntityTypes.detal:
        {
          state.izdels = await detalStore.getOneDetal({
            id: props.id,
            modelsInclude: []
          });
          const result = (await detalStore.fetchGetShipmentsAndOrders(
            props.id
          )) as IShipmentsAndOrdersResponse | null;

          WI = result?.stock_orders_items || [];
          state.shipmentsList = result?.shipments || [];
          recalculateParentScladOrders(result);
        }
        break;
      case EntityTypes.cbed:
        {
          state.izdels = await cbedStore.getOneCbEdById({
            id: props.id,
            modelsInclude: [],
            isExtension: false
          });
          const result = (await cbedStore.fetchGetShipmentsAndOrders(
            props.id
          )) as IShipmentsAndOrdersResponse | null;

          WI = result?.stock_orders_items || [];
          state.shipmentsList = result?.shipments || [];
          recalculateParentScladOrders(result);
        }
        break;
      case EntityTypes.product:
        {
          state.izdels = await productStore.getAllProductById({
            id: props.id,
            modelsInclude: [ModuleInclude.shipments, ModuleInclude.stock_order]
          });

          WI = state.izdels?.stock_orders_items || [];
          state.shipmentsList = state.izdels?.shipments || [];
          recalculateParentScladOrders(null);
        }
        break;

      case EntityTypes.material:
        {
          const material: ModelMaterialShipmentsResponse =
            await fetchShipmentAndOrders(props.id);
          state.izdels = material;

          state.shipmentsList = material.shipments || [];
          recalculateParentScladOrders(
            material as unknown as IShipmentsAndOrdersResponse
          );
          state.deliveriesList = getDeliveriesList(
            material.deliveries || [],
            material.id,
            EnumEntityDeliveryItem.material
          );
        }
        break;
    }

    counAllKolvoIzd({ izd: state.izdels, type: props.type });
    sortedShipmentsAndWorkings({ izd: state.izdels, type: props.type }, WI);

    if (props.type !== EntityTypes.material) {
      const resultProductionTask = await productionTaskStore.fetchByEntity({
        entityId: props.id,
        entityType: props.type
      });

      if (resultProductionTask) state.productionTasks = resultProductionTask;
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    console.error(error);
  } finally {
    state.loader = false;
  }
};

const openProductionTask = (taskId: number): void => {
  state.selectProductionTaskId = taskId;
  state.isShowProductionModal = true;
};

const reset = (): void => {
  state.shipmentsList = [];
  state.productionTasks = [];
  state.stockOrders = [];
  state.allKolvoParentSclad = 0;
  state.allKolvoLeftToDoParentSclad = 0;
  state.parentsStockOrders = [];
  state.izdels = null;
  newState.shipmentItems = [];
  newState.stockOrderItems = [];
  newState.neo4jItems = [];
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

.modal-shipments-to-ized__block-title {
  font-size: 18px;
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

  --th-horizontal-padding: 8px;
}

.modal-shipments-to-ized__td {
  --td-vertical-padding: 11px;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.modal-shipments-to-ized__th_customer {
  width: 85px;
}

.modal-shipments-to-ized__th_customer:nth-child(1),
.modal-shipments-to-ized__th_customer:nth-child(2),
.modal-shipments-to-ized__th_customer:nth-child(3) {
  width: 160px;
}

.modal-shipments-to-ized__th_customer:nth-child(4) {
  width: 110px;
}

.modal-shipments-to-ized__th_customer:nth-child(5),
.modal-shipments-to-ized__th_customer:nth-child(6) {
  width: 120px;
}

.modal-shipments-to-ized__th_parent {
  width: 160px;
  hyphens: auto;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.modal-shipments-to-ized__th_parent:nth-child(4),
.modal-shipments-to-ized__th_parent:nth-child(5),
.modal-shipments-to-ized__th_parent:nth-child(8) {
  width: 100px;
}

.modal-shipments-to-ized__th_parent:nth-child(6) {
  width: 130px;
}

.modal-shipments-to-ized__th_parent:nth-child(7) {
  width: 80px;
}

.modal-shipments-to-ized__th_parent:nth-child(9) {
  width: 90px;
}

.modal-shipments-to-ized__th_warehouse {
  width: 130px;
}

.modal-shipments-to-ized__th_warehouse:nth-child(1) {
  width: 300px;
}

.modal-shipments-to-ized__th_task {
  width: 200px;
}

.modal-shipments-to-ized__th_task:nth-child(1) {
  width: 480px;
}

.modal-shipments-to-ized__th_delivery {
  width: 130px;
}

.modal-shipments-to-ized__th_delivery:nth-child(1),
.modal-shipments-to-ized__th_delivery:nth-child(6) {
  width: 280px;
}

.modal-shipments-to-ized__td_center {
  text-align: center;
}

.modal-shipments-to-ized__row_not-deficit {
  background-color: var(--button-neutral-color);
}
</style>
