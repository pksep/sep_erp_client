<template>
  <ModalRight
    v-bind="props"
    @close="closeModal"
    :data-testid="props.dataTestid"
    width="1723px"
  >
    <template #title>
      Накладная на комплектацию
      {{
        state.ass?.type_izd === AssembleFilterTypeIzd.cbed
          ? 'Сборки'
          : 'Изделия'
      }}
      № от
      {{ dataReturn() }}
    </template>

    <div :id="`tablebody${state.ass?.id}`">
      <div
        v-if="state.ass"
        class="row1"
        data-testid="ModalAddWaybill-WaybillDetails-Right"
      >
        <div
          class="header-waybill"
          data-testid="ModalAddWaybill-WaybillDetails-WaybillHeader"
        >
          <div data-testid="ModalAddWaybill-WaybillDetails-InfoBlock">
            <h3 data-testid="ModalAddWaybill-WaybillDetails-InfoHeading">
              Информация по
              {{
                state.ass?.type_izd === AssembleFilterTypeIzd.cbed
                  ? 'Сборочной единице'
                  : 'Изделию'
              }}
            </h3>

            <YTable
              data-testid="ModalAddWaybill-WaybillDetails-AssemblyTable"
              style="width: 580px; margin-bottom: 15px"
            >
              <template #colspan>
                <col style="width: 110px" />
                <col style="width: 170px" />
                <col style="width: 90px" />
                <col style="width: 120px" />
                <col />
              </template>
              <template #head>
                <YTableRow
                  data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableHeaderRow"
                >
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-DesignationColumn"
                  >
                    Обозначение сборки
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-NameColumn"
                  >
                    Наименование сборки
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-ShipmentDateColumn"
                  >
                    Дата отгрузки
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityColumn"
                  >
                    Необходимое кол-во <br />
                    по заказу склада
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityColumn"
                  >
                    Скомплек-товано
                  </YTableTh>
                </YTableRow>
              </template>
              <template #body>
                <YTableRow
                  v-if="state.ass"
                  data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableRow"
                >
                  <YTableTd
                    data-testid="ModalAddWaybill-WaybillDetails-DesignationCell"
                  >
                    {{
                      state.ass?.cbed?.designation || state.ass?.cbed?.articl
                    }}
                  </YTableTd>
                  <!-- Обозначение сборки -->
                  <YTableTd
                    data-testid="ModalAddWaybill-WaybillDetails-NameCell"
                  >
                    {{ state.ass?.cbed?.name }}
                    <DiscontinuedIcon v-if="state.ass?.cbed?.discontinued" />
                  </YTableTd>
                  <!-- Наименование сборки -->
                  <YTableTd
                    class="center"
                    data-testid="ModalAddWaybill-WaybillDetails-ShipmentDateCell"
                  >
                    {{ returnFirstDate(state.ass) }}
                  </YTableTd>
                  <!-- Дата отгрузки -->
                  <YTableTd
                    class="center"
                    data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityCell"
                  >
                    {{ state.allKolvoLeftToDo }}
                  </YTableTd>
                  <!-- Необходимое кол-во -->
                  <YTableTd
                    class="center"
                    data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"
                  >
                    <router-link
                      :to="{
                        path: `/complect_kit/${state.ass.id}/null/null`
                      }"
                      target="_blank"
                      data-testid="ModalAddWaybill-WaybillDetails-KitCollectionLink"
                    >
                      <span class="href">{{ state.ass.collected }} </span>
                    </router-link>
                  </YTableTd>
                  <!-- Скомплектовано -->
                </YTableRow>
              </template>
            </YTable>

            <YTable
              data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTable"
              style="width: 336px"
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
                  >
                    Свое кол-во
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-CompletionLevelColumn"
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
                  >
                    <YInputNumber
                      style="width: 74px"
                      v-model="state.myCount"
                      :min="1"
                      :max="state.maxMeKol"
                      class="minor"
                      data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInput"
                    />
                  </YTableTd>
                  <YTableTd class="center">
                    <div
                      class="td-flex"
                      :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                    >
                      <YCircularProgress
                        :percent="0"
                        :data-testid="`${props.dataTestid}-CircleProgress`"
                      />
                      {{ 0 + '%' }}
                    </div>
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>

          <div>
            <h3></h3>
            <YTable
              data-testid="ModalAddWaybill-ShipmentDetailsTable-Table"
              style="width: 602px"
            >
              <template #colspan>
                <col style="width: 52px" />
                <col style="width: 100px" />
                <col style="width: 100px" />
                <col style="width: 100px" />
                <col style="width: 170px" />
                <col />
              </template>
              <template #head>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TableHeaderRow"
                >
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-SelectColumn"
                  />
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-OrderNumberColumn"
                  >
                    № Заказа
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-UrgencyDateColumn"
                  >
                    Дата по срочности
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-PlannedShipmentDateColumn"
                  >
                    Дата план. отгрузки
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-CustomerColumn"
                  >
                    Заказчик
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-QuantityColumn"
                  >
                    Кол-во
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #body>
                <YTableRow
                  v-for="item of state.shipmentsList"
                  :key="item.id"
                  class="td-row"
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TableRow"
                >
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-SelectCell`"
                  >
                    <div
                      class="center_block checkbox_parent"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}CheckboxParent`"
                    >
                      <YCheckbox
                        @update:model-value="addShipments(item.id)"
                        :model-value="item.id === state.activeShipmentId"
                        :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}CheckboxSelect`"
                      />
                    </div>
                  </YTableTd>
                  <YTableTd
                    @click="openShipments(item.id)"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-OrderNumberCell`"
                  >
                    {{ item.number_order }}
                  </YTableTd>
                  <YTableTd
                    @click="openShipments(item.id)"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-UrgencyDateCell`"
                  >
                    {{ dateToFormat(item?.date_by_urgency) }}
                  </YTableTd>
                  <YTableTd
                    @click="openShipments(item.id)"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-PlannedShipmentDateCell`"
                  >
                    {{ dateToFormat(item.date_shipments) }}
                  </YTableTd>
                  <YTableTd
                    @click="openShipments(item.id)"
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
                >
                  <YTableTd
                    class="center"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetCheckboxCell"
                  >
                    <div
                      class="center_block checkbox_parent"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetSelectedCheckbox"
                    >
                      <YCheckbox
                        @update:model-value="addShipments(0)"
                        :model-value="state.activeShipmentId === 0"
                        data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetCheckbox"
                      />
                    </div>
                  </YTableTd>
                  <YTableTd
                    class="center"
                    colspan="5"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetLabel"
                  >
                    Набор на склад
                  </YTableTd>
                </YTableRow>
                <YTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalRow"
                >
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalQuantityLabel"
                    colspan="6"
                  >
                    Всего: {{ state.allKolvo }}
                  </YTableTh>
                </YTableRow>
                <YTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersHeadingRow"
                >
                  <YTableTh
                    colspan="6"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersLabel"
                  >
                    Заказы склада
                  </YTableTh>
                </YTableRow>
                <YTableRow
                  v-for="item of state.stockOrders"
                  :key="item.id"
                  class="td-row"
                  @click="openScladShipments(item)"
                  :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow-${item.id}`"
                >
                  <YTableTd class="center">
                    <YCheckbox disabled />
                  </YTableTd>
                  <YTableTd
                    colspan="1"
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-OrderNumberCell`"
                  >
                    №{{ item?.stock_order?.number_order }}
                  </YTableTd>
                  <YTableTd>-</YTableTd>
                  <YTableTd>-</YTableTd>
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
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoLabel"
                    colspan="6"
                  >
                    Всего: {{ state.allKolvoLeftToDo }}
                  </YTableTh>
                </YTableRow>
              </template>
            </YTable>
          </div>
          <div
            class="main_img_container"
            data-testid="ModalAddWaybill-MainImgContainer"
          >
            <h3>Медиа</h3>
            <MediaSlider :data="state.documents" style="width: 451px" />
          </div>
        </div>

        <div v-if="!state.miniLoader" data-testid="ModalAddWaybill-MiniLoader">
          <h3 data-testid="ModalAddWaybill-Complectation-Header">
            Комплектация
            {{
              state.ass?.type_izd === AssembleFilterTypeIzd.cbed
                ? 'Сборочной единицы'
                : 'Изделия'
            }}
          </h3>

          <YAccordion
            open
            :class="{
              'waybill-accordion': true,
              disabled: false
            }"
            :data-testid="`${props.dataTestid}-Accordion`"
          >
            <template v-slot:summary>
              <h3 data-testid="ModalAddWaybill-Complectation-Build">Сборки</h3>
            </template>

            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable
                data-testid="ModalAddWaybill-CbedTable-Table"
                style="width: 1633px"
              >
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 66px" />
                  <col style="width: 170px" />
                  <col style="width: 140px" />
                  <col style="width: 205px" />
                  <col style="width: 110px" />
                  <col style="width: 110px" />
                  <col style="width: 155px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 150px" />
                  <col style="width: 80px" />
                  <col style="width: 90px" />
                  <col style="width: 62px" />
                  <col style="width: 115px" />
                  <col style="width: 100px" />
                  <col style="width: 125px" />
                </template>
                <template #head>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-CbedTable-FirstHeaderRow"
                  >
                    <YTableTh rowspan="2" />
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-NumberColumn"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-ImageColumn"
                    >
                      Изображение
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-DesignationColumn"
                    >
                      Обозначение
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-NameColumn"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-QuantityPerUnitColumn"
                    >
                      Кол-во на ед.
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      class="tooltip"
                      data-testid="ModalAddWaybill-CbedTable-NeedColumn"
                    >
                      Потребность
                      <p
                        class="tooltiptext"
                        data-testid="ModalAddWaybill-CbedTable-NeedTooltip"
                      >
                        Потребность для текущей комплектации
                      </p>
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-CollectedSetsColumn"
                    >
                      Скомплектованные наборы
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-DeficitColumn"
                    >
                      Дефицит по комплектации
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-ScladNeedColumn"
                    >
                      Общая потребность на склад
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-TotalDeficitColumn"
                    >
                      Общий дефицит
                    </YTableTh>
                    <YTableTh
                      colspan="4"
                      data-testid="ModalAddWaybill-CbedTable-OnScladColumns"
                    >
                      На складе
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-StatusColumn"
                    >
                      Статус <br />(со склада, деф. сборок)
                    </YTableTh>
                    <YTableTh
                      colspan="2"
                      data-testid="ModalAddWaybill-CbedTable-AssemblyColumns"
                    >
                      Сборка
                    </YTableTh>
                  </YHeadTableRow>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-CbedTable-SecondHeaderRow"
                  >
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-FreeQuantityColumn"
                    >
                      Свободное кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-QuantityColumn"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-InKitsColumn"
                    >
                      В наборах
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-LocationColumn"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-OrderedColumn"
                    >
                      Заказано
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-CompletionPercentageColumn"
                    >
                      Готовность в %
                    </YTableTh>
                  </YHeadTableRow>
                </template>
                <template #body>
                  <YTableRow
                    v-for="(cbed, inx) of state.cbed"
                    :key="cbed.id"
                    class="td-row"
                    :data-testid="`ModalAddWaybill-CbedTable-TableRow-${cbed.id}`"
                  >
                    <YTableTd
                      class="p-5"
                      @click.stop="togglePopover(`cbed${cbed.id}`)"
                    >
                      <YPopover
                        :is-show="state.openPopoverId === `cbed${cbed.id}`"
                        @close="() => (state.openPopoverId = null)"
                        :data-testid="`${props.dataTestid}-Popover${cbed.id}`"
                        :options="[
                          {
                            value: 'Документы',
                            function: () => openDocuments(cbed)
                          },
                          {
                            value: 'Примечание',
                            function: () => openDescription(cbed.description)
                          },
                          {
                            value: 'Операции',
                            function: () => openOperationPathAssembly(cbed)
                          },
                          {
                            value: 'Заказы',
                            function: () => returnShipmentsDateModal(cbed)
                          },
                          {
                            value: 'Накладная на комплектацию',
                            function: () => openCbedWaybill(cbed)
                          }
                        ]"
                        tooltip="Документы, примечание и др."
                      />
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NumberCell`"
                    >
                      {{ inx + 1 }}
                    </YTableTd>
                    <YTableTd
                      class="center img_preload"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ImageCell`"
                    >
                      <img
                        class="img_preload"
                        v-if="cbed.ava_path"
                        :src="PATH_TO_FILE_CDN + cbed.ava_path"
                        alt="Изображение"
                        :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-Image`"
                      />
                      <img
                        class="img_preload"
                        v-else
                        src="@/assets/img/not_fount_img.jpg"
                        alt="Изображение отсутствует"
                        :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DefaultImage`"
                      />
                    </YTableTd>
                    <YTableTd
                      class="center"
                      @click.stop="openCbed(cbed)"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DesignationCell`"
                    >
                      {{ cbed.designation }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      @click.stop="openCbed(cbed)"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NameCell`"
                    >
                      {{ cbed.name }}
                      <DiscontinuedIcon v-if="cbed.discontinued" />
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-QuantityPerUnitCell`"
                    >
                      {{ cbed.kolForIzd }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NeedCell`"
                    >
                      {{ cbed.kolForIzd * state.myCount }}
                    </YTableTd>
                    <!-- Потребность -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CollectedSetsCell`"
                    >
                      <router-link
                        :to="{
                          path: `/complect_kit/${cbed.assemble.id}/null/null`
                        }"
                        target="_blank"
                        :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CollectedSetsLink`"
                      >
                        <span class="href">
                          {{ cbed?.assemble?.collected || 0 }}
                        </span>
                      </router-link>
                    </YTableTd>
                    <!-- Скомплектованные наборы -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DeficitCell`"
                    >
                      {{
                        returnDeficit(
                          cbed.kolForIzd * state.myCount,
                          cbed.quantity
                        )
                      }}
                    </YTableTd>
                    <!-- Дефицит по комплектации -->
                    <YTableTd
                      class="center"
                      @click="
                        openNeedsShipmentsToSclad(
                          cbed,
                          AssembleFilterTypeIzd.cbed
                        )
                      "
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ScladNeedCell`"
                    >
                      <a
                        class="href"
                        :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ScladNeedLink`"
                        >{{ cbed.deficit_by_sclad }}</a
                      >
                    </YTableTd>
                    <!-- Общая потребность на склад -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-TotalDeficitCell`"
                    >
                      {{ cbed.deficit }}
                    </YTableTd>
                    <!-- Общий дефицит -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-FreeQuantityCell`"
                    >
                      {{ moreMinusNum(cbed.quantity - cbed.in_kit) }}
                    </YTableTd>
                    <!-- Свободное кол-во -->
                    <YTableTd
                      class="center href"
                      @click="
                        () => {
                          openRevisionPage(cbed.id, ActionEntityTypes.cbed);
                        }
                      "
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-QuantityCell`"
                    >
                      {{ cbed.quantity }}
                    </YTableTd>
                    <!-- Кол-во -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-InKitsCell`"
                    >
                      <router-link
                        :to="{
                          path: `/complect_kit/0/${cbed.id}/${Neo4jEntityTypes.cbed}`
                        }"
                        target="_blank"
                        data-testid="ModalAddWaybill-WaybillDetails-InKitsCell-Link"
                      >
                        <span class="href">{{ cbed.in_kit }} </span>
                      </router-link>
                    </YTableTd>
                    <!-- В наборах -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-LocationCell`"
                    >
                      -
                    </YTableTd>
                    <!-- Место -->
                    <YTableTd
                      :class="
                        cbed.production_ordered
                          ? 'success_operation center'
                          : 'work_operation center'
                      "
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-StatusCell`"
                    >
                      {{
                        cbed.production_ordered ? trueStatus() : falseStatus()
                      }}
                    </YTableTd>
                    <!-- Статус -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-OrderedCell`"
                    >
                      {{ cbed.production_ordered }}
                    </YTableTd>
                    <!-- Заказано -->
                    <YTableTd
                      v-if="cbed.assemble.precentCreated >= 100"
                      :class="'success_operation tooltip center'"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CompletionPercentageCell`"
                    >
                      <span>{{ precentWorks(cbed.assemble) }}</span>
                    </YTableTd>
                    <YTableTd
                      v-else
                      :class="'work_operation tooltip center'"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CompletionPercentageCell`"
                    >
                      <span>{{ precentWorks(cbed.assemble) }}</span>
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>
            </div>
          </YAccordion>

          <YAccordion
            open
            :class="{
              'waybill-accordion': true,
              disabled: false
            }"
            :data-testid="`${props.dataTestid}-Accordion`"
          >
            <template v-slot:summary>
              <h3 data-testid="ModalAddWaybill-DetailsTable-Heading">Детали</h3>
            </template>

            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable data-testid="ModalAddWaybill-DetailsTable-Table">
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 66px" />
                  <col style="width: 170px" />
                  <col style="width: 140px" />
                  <col style="width: 205px" />
                  <col style="width: 110px" />
                  <col style="width: 222px" />
                  <col style="width: 125px" />
                  <col style="width: 110px" />
                  <col style="width: 155px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 150px" />
                  <col style="width: 80px" />
                  <col style="width: 90px" />
                  <col style="width: 62px" />
                  <col style="width: 115px" />
                  <col style="width: 100px" />
                  <col style="width: 125px" />
                </template>

                <template #head>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-DetailsTable-FirstHeaderRow"
                  >
                    <YTableTh rowspan="2" />
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-NumberColumn"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-ImageColumn"
                    >
                      Изображение
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-DesignationColumn"
                    >
                      Обозначение
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-NameColumn"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-QuantityPerUnitColumn"
                    >
                      Кол-во на ед.
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      class="th_showZagParam"
                      data-testid="ModalAddWaybill-DetailsTable-ZagParamColumn"
                    >
                      Показать параметры Заготовки
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-MaterialColumn"
                    >
                      Материал
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-NeedColumn"
                    >
                      Потребность
                    </YTableTh>
                    <YTableTh rowspan="2"> Скомплектованные наборы </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-DeficitColumn"
                    >
                      Дефицит по комплектации
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-ScladNeedColumn"
                    >
                      Общая потребность на склад
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-TotalDeficitColumn"
                    >
                      Общий дефицит
                    </YTableTh>
                    <YTableTh
                      colspan="4"
                      data-testid="ModalAddWaybill-DetailsTable-OnScladColumns"
                    >
                      На складе
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-StatusColumn"
                    >
                      Статус <br />(со склада, деф. деталей)
                    </YTableTh>
                    <YTableTh
                      colspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-MetalworkColumns"
                    >
                      Металлообработка
                    </YTableTh>
                  </YHeadTableRow>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-DetailsTable-SecondHeaderRow"
                  >
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-FreeQuantityColumn"
                    >
                      Свободное кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-QuantityColumn"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-InKitsColumn"
                    >
                      В наборах
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-LocationColumn"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-OrderedColumn"
                    >
                      Заказано
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-CompletionPercentageColumn"
                    >
                      Готовность в %
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <YTableRow
                    v-for="(det, inx) of state.detal"
                    :key="det"
                    class="td-row"
                    :data-testid="`ModalAddWaybill-DetailsTable-TableRow-${det.id}`"
                  >
                    <YTableTd @click.stop="togglePopover(`det${det.id}`)">
                      <YPopover
                        :is-show="state.openPopoverId === `det${det.id}`"
                        @close="() => (state.openPopoverId = null)"
                        :data-testid="`${props.dataTestid}-Popover${det.id}`"
                        :options="[
                          {
                            value: 'Документы',
                            function: () => openDocuments(det)
                          },
                          {
                            value: 'Примечание',
                            function: () => openDescription(det.description)
                          },
                          {
                            value: 'Операции',
                            function: () => openOperationPathMetall(det)
                          },
                          {
                            value: 'Заказы',
                            function: () =>
                              returnShipmentsDateModal(det, EntityTypes.detal)
                          }
                        ]"
                        tooltip="Документы, примечание и др."
                      />
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NumberCell`"
                    >
                      {{ inx + 1 }}
                    </YTableTd>
                    <YTableTd
                      class="center img_preload"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ImageCell`"
                    >
                      <img
                        class="img_preload"
                        v-if="det.ava_path"
                        :src="PATH_TO_FILE_CDN + det.ava_path"
                        alt="Изображение"
                        :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-Image`"
                      />
                      <img
                        class="img_preload"
                        v-else
                        src="@/assets/img/not_fount_img.jpg"
                        alt="Изображение отсутствует"
                        :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DefaultImage`"
                      />
                    </YTableTd>
                    <YTableTd
                      class="center"
                      @click.stop="openDetal(det)"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DesignationCell`"
                    >
                      {{ det.designation }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      @click.stop="openDetal(det)"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NameCell`"
                    >
                      {{ det.name }}
                      <DiscontinuedIcon v-if="det.discontinued" />
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-QuantityPerUnitCell`"
                    >
                      {{ det.kolForIzd }}
                    </YTableTd>
                    <!-- Кол-во на ед. -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ZagParamCell`"
                    >
                      <TableZag
                        :characteristics="det?.workpiece_characterization"
                        data-testid="ModalAddWaybill-DetailsTable-RowZagParamTable"
                      />
                    </YTableTd>
                    <!-- Параметры Заготовки -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-MaterialCell`"
                    >
                      {{ det.material || 'Нет заготовки' }}
                    </YTableTd>
                    <!-- Материал -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NeedCell`"
                    >
                      {{ det.kolForIzd * state.myCount }}
                    </YTableTd>
                    <!-- Потребность -->
                    <YTableTd class="center">0</YTableTd>
                    <YTableTd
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
                    <!-- Дефицит = Кол-во - потребность -->
                    <YTableTd
                      class="center"
                      @click="openNeedsShipmentsToSclad(det, 'detal')"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ScladNeedCell`"
                    >
                      <a
                        class="href"
                        :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ScladNeedLink`"
                        >{{ det.deficit_by_sclad }}</a
                      >
                    </YTableTd>
                    <!-- Общая потребность на склад -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-TotalDeficitCell`"
                    >
                      {{ det.deficit }}
                    </YTableTd>
                    <!-- Дефицит = Кол-во - потребность -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-FreeQuantityCell`"
                    >
                      {{ moreMinusNum(det.quantity - det.in_kit) }}
                    </YTableTd>
                    <!-- Свободное кол-во -->
                    <YTableTd
                      class="center href"
                      @click="
                        () => {
                          openRevisionPage(det.id, ActionEntityTypes.detal);
                        }
                      "
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-QuantityCell`"
                    >
                      {{ det.quantity }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-InKitsCell`"
                    >
                      <router-link
                        :to="{
                          path: `/complect_kit/0/${det.id}/${Neo4jEntityTypes.detal}`
                        }"
                        target="_blank"
                        data-testid="ModalAddWaybill-WaybillDetails-InKitsCell-Link"
                      >
                        <span class="href">{{ det.in_kit }} </span>
                      </router-link>
                    </YTableTd>
                    <!-- В наборах -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-LocationCell`"
                    >
                      {{ '-' }}
                    </YTableTd>
                    <!-- Место -->
                    <YTableTd
                      :class="
                        det.production_ordered
                          ? 'success_operation center'
                          : 'work_operation center'
                      "
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-StatusCell`"
                    >
                      {{
                        det.production_ordered ? trueStatus() : falseStatus()
                      }}
                    </YTableTd>
                    <!-- Статус со склада -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-OrderedCell`"
                    >
                      {{ det.production_ordered }}
                    </YTableTd>
                    <YTableTd
                      v-if="precentWorks(det.metaloworking) === '100%'"
                      :class="'success_operation tooltip center'"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-CompletionPercentageCell`"
                    >
                      <span> {{ precentWorks(det.metaloworking) }}</span>
                    </YTableTd>
                    <YTableTd
                      v-else
                      :class="'work_operation tooltip center'"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-CompletionPercentageCell`"
                    >
                      <span>
                        {{ precentWorks(det.metaloworking) }}
                      </span>
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>
            </div>
          </YAccordion>

          <YAccordion
            open
            :class="{
              'waybill-accordion': true,
              disabled: false
            }"
            :data-testid="`${props.dataTestid}-Accordion`"
          >
            <template v-slot:summary>
              <h3 data-testid="ModalAddWaybill-PurchasedDetailsTable-Heading">
                Покупные детали
              </h3>
            </template>

            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable data-testid="ModalAddWaybill-PurchasedDetailsTable-Table">
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 66px" />
                  <col style="width: 227px" />
                  <col style="width: 110px" />
                  <col style="width: 110px" />
                  <col style="width: 155px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 80px" />
                  <col style="width: 150px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 160px" />
                  <col />
                </template>
                <template #head>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-FirstHeaderRow"
                  >
                    <YTableTh rowspan="2" />
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-NumberColumn"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-NameColumn"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-QuantityPerUnitColumn"
                    >
                      Кол-во на ед.
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-NeedColumn"
                    >
                      Потребность
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-DeficitColumn"
                    >
                      Дефицит по комплектации
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-ScladNeedColumn"
                    >
                      Общая потребность на склад
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-TotalDeficitColumn"
                    >
                      Общий дефицит
                    </YTableTh>
                    <YTableTh
                      colspan="2"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-OnScladColumns"
                    >
                      На складе
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-StatusColumn"
                    >
                      Статус <br />(со склада, деф. сборок)
                    </YTableTh>
                    <YTableTh
                      colspan="3"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-SupplierOrdersColumns"
                    >
                      Заказано у поставщиков
                    </YTableTh>
                  </YHeadTableRow>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-SecondHeaderRow"
                  >
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-QuantityColumn"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-LocationColumn"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-OrderedQuantityColumn"
                    >
                      Заказано кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-PlannedArrivalDateColumn"
                    >
                      Дата планируемого прихода
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-SupplierOrdersColumn"
                    >
                      Заказы поставщика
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
                    <YTableTd
                      @click.stop="togglePopover(`materialPok${mat.id}`)"
                    >
                      <YPopover
                        :is-show="
                          state.openPopoverId === `materialPok${mat.id}`
                        "
                        @close="() => (state.openPopoverId = null)"
                        :data-testid="`${props.dataTestid}-Popover${mat.id}`"
                        :options="[
                          {
                            value: 'Документы',
                            function: () => openDocuments(mat)
                          },
                          {
                            value: 'Примечание',
                            function: () => openDescription(mat.description)
                          }
                        ]"
                        tooltip="Документы и примечание"
                      />
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NumberCell`"
                    >
                      {{ inx + 1 }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NameCell`"
                    >
                      {{ mat.name }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-QuantityPerUnitCell`"
                    >
                      {{ mat.kolForIzd }}
                    </YTableTd>
                    <!-- Кол-во на ед. -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NeedCell`"
                    >
                      {{ mat.kolForIzd * state.myCount }}
                    </YTableTd>
                    <!-- Потребность -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-DeficitCell`"
                    >
                      {{
                        returnDeficit(
                          mat.kolForIzd * state.myCount,
                          mat.quantity
                        )
                      }}
                    </YTableTd>
                    <!-- Дефицит по комплектации -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-ScladNeedCell`"
                    >
                      {{ mat.shipments_kolvo }}
                    </YTableTd>
                    <!-- Общая  потребность на склад -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-TotalDeficitCell`"
                    >
                      {{ mat.deficit }}
                    </YTableTd>
                    <!-- Общий дефицит -->
                    <YTableTd
                      class="center href"
                      @click="
                        () => {
                          openRevisionPage(mat.id, ActionEntityTypes.material);
                        }
                      "
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-QuantityCell`"
                    >
                      {{ mat.quantity }}
                    </YTableTd>
                    <!-- Кол-во -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-LocationCell`"
                    >
                      {{ '-' }}
                    </YTableTd>
                    <YTableTd
                      :class="
                        mat.deliveries_kolvo
                          ? 'success_operation center'
                          : 'work_operation center'
                      "
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-StatusCell`"
                    >
                      {{ mat.deliveries_kolvo ? trueStatus() : falseStatus() }}
                    </YTableTd>
                    <!-- Статус -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-OrderedQuantityCell`"
                    >
                      {{ mat.deliveries_kolvo }}
                    </YTableTd>
                    <!-- Заказано у поставщиков -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-PlannedArrivalDateCell`"
                    >
                      {{ '-' }}
                    </YTableTd>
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
          </YAccordion>

          <YAccordion
            open
            :class="{
              'waybill-accordion': true,
              disabled: false
            }"
            :data-testid="`${props.dataTestid}-Accordion`"
          >
            <template v-slot:summary>
              <h3 data-testid="ModalAddWaybill-MaterialsTable-Heading">
                Материалы
              </h3>
            </template>

            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable data-testid="ModalAddWaybill-MaterialsTable-Table">
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 66px" />
                  <col style="width: 227px" />
                  <col style="width: 110px" />
                  <col style="width: 110px" />
                  <col style="width: 155px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 80px" />
                  <col style="width: 150px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 160px" />
                  <col />
                </template>
                <template #head>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-MaterialsTable-FirstHeaderRow"
                  >
                    <YTableTh rowspan="2" />
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-MaterialsTable-NumberColumn"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-MaterialsTable-NameColumn"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-MaterialsTable-QuantityPerUnitColumn"
                    >
                      Кол-во на ед.
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-MaterialsTable-NeedColumn"
                    >
                      Потребность
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-MaterialsTable-DeficitColumn"
                    >
                      Дефицит по комплектации
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-MaterialsTable-ScladNeedColumn"
                    >
                      Общая потребность на склад
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-MaterialsTable-TotalDeficitColumn"
                    >
                      Общий дефицит
                    </YTableTh>
                    <YTableTh
                      colspan="2"
                      data-testid="ModalAddWaybill-MaterialsTable-OnScladColumns"
                    >
                      На складе
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-MaterialsTable-StatusColumn"
                    >
                      Статус <br />(со склада, деф. сборок)
                    </YTableTh>
                    <YTableTh
                      colspan="3"
                      data-testid="ModalAddWaybill-MaterialsTable-SupplierOrdersColumns"
                    >
                      Заказано у поставщиков
                    </YTableTh>
                  </YHeadTableRow>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-MaterialsTable-SecondHeaderRow"
                  >
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-QuantityColumn"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-LocationColumn"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-OrderedQuantityColumn"
                    >
                      Заказано кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-PlannedArrivalDateColumn"
                    >
                      Дата планируемого прихода
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-SupplierOrdersColumn"
                    >
                      Заказы поставщика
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
                    <YTableTd @click.stop="togglePopover(`mat${mat.id}`)">
                      <YPopover
                        :is-show="state.openPopoverId === `mat${mat.id}`"
                        @close="() => (state.openPopoverId = null)"
                        :data-testid="`${props.dataTestid}-Popover${mat.id}`"
                        :options="[
                          {
                            value: 'Документы',
                            function: () => openDocuments(mat)
                          },
                          {
                            value: 'Примечание',
                            function: () => openDescription(mat.description)
                          }
                        ]"
                        tooltip="Документы и примечание"
                      />
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NumberCell`"
                    >
                      {{ inx + 1 }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NameCell`"
                    >
                      {{ mat.name }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-QuantityPerUnitCell`"
                    >
                      {{ mat.kolForIzd }}
                    </YTableTd>
                    <!-- Кол-во на ед. -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NeedCell`"
                    >
                      {{ mat.kolForIzd * state.myCount }}
                    </YTableTd>
                    <!-- Потребность -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-DeficitCell`"
                    >
                      {{ morePlusNums(mat.quantity - mat.shipments_kolvo) }}
                    </YTableTd>
                    <!-- Дефицит по комплектации -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-ScladNeedCell`"
                    >
                      {{ mat.shipments_kolvo }}
                    </YTableTd>
                    <!-- Общая потребность на склад -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-TotalDeficitCell`"
                    >
                      {{ mat.deficit }}
                    </YTableTd>
                    <!-- Общий дефицит -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-QuantityCell`"
                    >
                      {{ mat.quantity }}
                    </YTableTd>
                    <!-- Кол-во -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-LocationCell`"
                    >
                      {{ '-' }}
                    </YTableTd>
                    <YTableTd
                      :class="
                        mat.deliveries_kolvo
                          ? 'success_operation center'
                          : 'work_operation center'
                      "
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-StatusCell`"
                    >
                      {{ mat.deliveries_kolvo ? trueStatus() : falseStatus() }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-OrderedQuantityCell`"
                    >
                      {{ mat.deliveries_kolvo }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-PlannedArrivalDateCell`"
                    >
                      {{ '-' }}
                    </YTableTd>
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-SupplierOrdersCell`"
                    >
                      {{ '' }}
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>
            </div>
          </YAccordion>
        </div>

        <MiniLoader
          v-else
          data-testid="ModalAddWaybill-ControlButtons-MiniLoader"
        />
        <div
          v-if="!state.miniLoader && props.type_open !== 'see'"
          class="action-buttons"
          data-testid="ModalAddWaybill-ControlButtons-Container"
          id="btnelement"
        >
          <YButton
            type="outline"
            @click="closeModal"
            data-testid="ModalAddWaybill-ControlButtons-CancelButton"
          >
            Отменить
          </YButton>
          <YButton
            @click="initFetch"
            data-testid="ModalAddWaybill-ControlButtons-ActualizeButton"
          >
            Обновить
          </YButton>
          <div>
            <YButton
              type="outline"
              @click="printInit"
              data-testid="ModalAddWaybill-ControlButtons-PrintButton"
            >
              <template v-slot:left-icon>
                <YIcon :width="16" :height="16" name="printer" />
              </template>
              Печать
            </YButton>
            <YButton
              type="outline"
              v-if="state.hasAcess"
              @click="createWaybill"
              data-testid="ModalAddWaybill-ControlButtons-CreateIncomeButton"
            >
              Создать приход
            </YButton>
            <div
              v-if="state.hasAcess"
              data-testid="ModalAddWaybill-ControlButtons-AccessDiv"
            >
              <YTooltip
                hint="Вы не можете скомплектовать набор из-за недостатка комплектующих"
                position="top-right"
                :is-can-show="!state.isCanCompletations"
                hint-class="button-tooltip"
              >
                <YButton
                  type="outline"
                  @click="createComplectKit"
                  :disabled="!state.isCanCompletations"
                  data-testid="ModalAddWaybill-ControlButtons-CompleteSetButton"
                >
                  Скомплектовать
                </YButton>
              </YTooltip>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" />
    <Loader
      v-if="state.loader"
      data-testid="ModalAddWaybill-ControlButtons-Loader"
    />

    <!-- Modals -->
    <ModalOperationPathMetaloworking
      @unmount="unmountOperationPathMo"
      :metaloworkingId="state.metalProps.id"
      v-if="state.metalProps"
      :key="state.keyOperationPathMetall"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOperationPathMetaloworking${state.metalProps.id}`"
    />
    <ModalOperationPath
      @unmount="unmountOperationPath"
      :assembleId="state.assemblyProps.id"
      v-if="state.assemblyProps"
      :key="state.keyOperationPathAssembly"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOperationPath${state.assemblyProps.id}`"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalShipmentsToIzed${state.idForSchipment}`"
    />
    <ModalOpenFile
      v-if="state.itemFiles && state.showModalOpenFile"
      :parametrs="state.itemFiles"
      @unmount="state.showModalOpenFile = false"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOpenFile${state.showModalOpenFile}`"
    />
    <ModalDescription
      :open="state.modalDescription"
      :parametrs="state.description"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalDescription`"
      @close="state.modalDescription = false"
    />
    <ModalAddWaybillNew
      :open="!!state.selectedAssemblyId"
      :type_open="props.type_open"
      :assemblyId="state.selectedAssemblyId"
      @close="state.selectedAssemblyId = null"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalAddWaybill${state.selectedAssemblyId}`"
    />
    <ModalDetal
      :open="!!state.modalDetalId"
      @unmount="state.modalDetalId = null"
      :id="state.modalDetalId"
      :data-testid="`OstatkPCBD-ModalDetal${state.modalDetalId}`"
    />
    <ModalCbed
      :open="!!state.modalCbedId"
      :id="state.modalCbedId"
      @unmount="state.modalCbedId = null"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalCbed${state.modalCbedId}`"
    />
    <ModalShipments
      :open="state.isShowShipmentModal"
      :id-shipments="state.shipmentsId"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalShipments${state.shipmentsId}`"
      @unmount-close="unmountCloseShipmentsModal"
    />
    <ModalWorker
      :stock-order-id="state.selectWorkerId"
      :open="state.isShowWorkerModal"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalWorker${state.selectWorkerId}`"
      @unmount-close="unmountCloseWorkerModal"
    />
    <ModalComing
      :parent-data="{
        parentId: state.ass.cbed_id,
        parentType: state.ass?.type_izd
      }"
      :kol-need="state.detalKolIzd"
      :key="state.keyComing"
      v-if="state.keyComing"
      :parametrs="state.parametrs"
      @unmount="unmountWaybill"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalComing${state.detalKolIzd}`"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectIzd?.id"
      :key="state.modalNeedShipKey"
      :type="state.typeSelectIzd"
      :acess="state.hasAcess"
      v-if="state.modalNeedShipKey && state.selectIzd"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalNeedShipmentsToSclad${state.typeSelectIzd}`"
    />
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Комплектация сборок на план
 * [DiscoveryConditions]:
 * Кликнул на "картинку с изделием СБ"
 */
import print from 'print-js';
import { showMessage } from '@/utils/';
import { random } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalComing from '@/components/Sclad/ComingToSclad/ModalComing.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { computed, nextTick, reactive, watch } from 'vue';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import { useAuthStore } from '@/stores/auth';
import { useCompanyStore } from '@/stores/company';
import { useAssembleStore } from '@/stores/assemble';
import { useStockOrderStore } from '@/stores/stock-order';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IModalAddWaybillProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import { AssembleFilterTypeIzd } from '@/views/Assembly/interface/assembly';
import {
  moreMinusNum,
  compareShipmentWorkingDate,
  lessPlusNum,
  ActionEntityTypes,
  IzdType,
  openInNewTab,
  EntityTypes,
  dataFormat,
  dateToFormat,
  EnumCompanyType,
  compressJson,
  Neo4jEntityTypes,
  ModelDetal,
  ModelCbed
} from '@sep-erp-server/zod-shared';
import { useScladStore } from '@/stores/sclad';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalRight from '@/UI/ModalRight.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';

const stockOrderStore = useStockOrderStore();
const companyStore = useCompanyStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const cbedStore = useCbedStore();
const productStore = useProductStore();
const scladStore = useScladStore();
const metalWorkingStore = useMetalworkingStore();

const props = withDefaults(defineProps<IModalAddWaybillProps>(), {
  type_open: 'see'
});
const emit = defineEmits(['close']);

const state = reactive({
  ass: null,
  stockOrders: [],

  allKolvo: 0,
  allKolvoSclad: 0,
  allKolvoLeftToDo: 0,

  detal: [],
  cbed: [],
  materialPok: [],
  material: [],
  loader: true,

  initListDetal: [],
  initListCbed: [],
  detalKolIzd: [],

  metalProps: null,
  assemblyProps: null,
  keyOperationPathMetall: random(1, 999),
  keyOperationPathAssembly: random(1, 999),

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

  isShowShipmentModal: false,
  shipmentsId: null,

  selectWorkerId: null,
  isShowWorkerModal: false,
  selectedAssemblyId: null,
  isCanCompletations: true,
  activeShipmentId: null,
  keyComing: null,
  modalNeedShipKey: 0,
  selectIzd: null,
  typeSelectIzd: null,
  parametrs: null,
  shipmentsList: [],
  avaPath: '',
  isWatchCount: true,
  allBuyer: computed(() => companyStore.allCompanies),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),

  actualScladShips: 0,
  openPopoverId: null,
  showWaybill: false,
  selectedAss: null,
  maxMeKol: computed(() =>
    moreMinusNum(state.actualScladShips - state.ass.collected)
  ),
  documents: []
});
const { sortedShipmentsAndWorkings, counAllKolvoIzd } =
  useShipmentsForIzd(state);

watch(
  () => props.open,
  () => {
    if (props.open) {
      initFetch();
    } else {
      state.keyComing = null;
      state.activeShipmentId = null;
    }
  }
);

watch(
  () => state.myCount,
  async () => {
    await nextTick();

    state.miniLoader = true;
    watchCountsForComplit();
    setTimeout(() => (state.miniLoader = false), 1000);
  }
);

const unmountOperationPathMo = async metall => {
  if (metall?.id) {
    metalWorkingStore.updateProcessMetallworking(metall);
  }
};

const unmountOperationPath = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const getComplectEntity = async () => {
  const typeIzd =
    state.ass?.type_izd === AssembleFilterTypeIzd.cbed
      ? IzdType.cbed
      : IzdType.product;

  const data = await scladStore.fetchComplitAssembly({
    id: state.ass.cbed_id,
    type_izd: typeIzd
  });

  state.cbed = data.cbed;
  state.detal = data.detal;
  state.materialPok = data.materialPok;
  state.material = data.material;

  state.ass.cbeds = data.cbed;
  state.ass.detal = data.detal;
  state.ass.materialPok = data.materialPok;
  state.ass.material = data.material;
};

const unmountWaybill = async data => {
  if (!data) return;
  const { selected_works, selected_products, type_coming } = data;
  if (!selected_works || !selected_products || !type_coming) return;

  // Необходима пауза, так как на сервере не успевают обновиться дефициты
  state.loader = true;
  await nextTick();
  showMessage('', 'Обновление данных', 's');
  await getComplectEntity();

  state.loader = false;
};

const openNeedsShipmentsToSclad = (izd, type) => {
  state.selectIzd = izd;
  if (!state.selectIzd?.id) return showMessage('', 'Деталь не выбрана', 'w');

  state.modalNeedShipKey = random(1, 999);
  state.typeSelectIzd = type;
};

const dataReturn = () => {
  return dataFormat();
};

const returnDeficit = (needs, kolvo) => {
  return -moreMinusNum(needs - kolvo);
};

const returnFirstDate = shipments => {
  return compareShipmentWorkingDate(shipments);
};

const openRevisionPage = (
  entityId: number,
  entityType: ActionEntityTypes
): void => {
  openInNewTab(`/revision/${entityType}/${entityId}`);
};

const falseStatus = () => {
  return 'Не заказано';
};

const openOperationPathAssembly = cbed => {
  const ass = cbed?.assemble;
  if (!ass) return showMessage('', 'СБ не отправлена на сборку', 'i');
  if (ass?.cbed?.techProcesses) ass.tech_process = ass.cbed.techProcesses;

  if (!ass?.tech_process?.operations)
    return showMessage('', 'Нет операций в технологическом процессе!', 'w');

  state.assemblyProps = ass;
  state.keyOperationPathAssembly = random(1, 999);
};

const trueStatus = () => {
  return 'Заказано';
};

const openOperationPathMetall = (detal: any): void => {
  const metal = detal.metaloworking;

  if (metal?.detal?.techProcesses)
    metal.tech_process = metal.detal.techProcesses;

  if (!metal?.tech_process?.operations)
    return showMessage('', 'Нет операций в технологическом процессе!', 'w');

  state.metalProps = metal;
  state.keyOperationPathMetall = random(1, 999);
};

const morePlusNums = nums => {
  return lessPlusNum(nums);
};

const precentWorks = work => (work?.precentCreated || 0) + '%';

const returnShipmentsDateModal = (izd, type = EntityTypes.cbed) => {
  state.typeForShipment = type;
  state.idForSchipment = izd.id;
  state.shipmentKey = random(1, 999);
};

const togglePopover = (key: string) =>
  (state.openPopoverId = state.openPopoverId === key ? null : key);

const openDocuments = work => {
  if (!work) return showMessage('', 'Документов нет', 'w');

  if (work.documents && work.documents.length) {
    state.showModalOpenFile = true;
    state.itemFiles = work.documents;
  } else showMessage('', 'Документов нет', 'w');
};

const openDescription = (desc: string) => {
  state.description = desc;
  state.modalDescription = true;
};

const printInit = () => {
  const id_table = 'tablebody' + state.ass?.id;
  print({
    printable: id_table,
    style: 'td { color: red; }',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Комплектация сборки',
    font_size: '10pt',
    maxWidth: '100%',
    ignoreElements: ['btnelement']
  } as any);
};

const createComplectKit = async () => {
  if (!state.activeShipmentId) return showMessage('', 'Выберите заказ', 'w');

  state.loader = true;
  const res = await assembleStore.fetchCreateAssembleKit({
    kolvoCollected: state.myCount,
    assembleId: state.ass.id,
    actionSendlerId: 0,
    shipmentsIds: [state.activeShipmentId],
    listCbed: compressJson(JSON.stringify(state.initListCbed)),
    listDetal: compressJson(JSON.stringify(state.initListDetal))
  });
  state.loader = false;

  if (res) showMessage('', 'Собрано!', 's');

  return closeModal();
};

const openDetal = (detal: ModelDetal): void => {
  state.modalDetalId = detal.id;
};

const openCbed = (cbed: ModelCbed): void => {
  if (!cbed?.id)
    return showMessage('', 'Не удалось открыть модальное окно', 'w');

  state.modalCbedId = cbed.id;
};

const openShipments = _id => {
  state.isShowShipmentModal = true;
  state.shipmentsId = _id;
};

const unmountCloseShipmentsModal = (): void => {
  state.isShowShipmentModal = false;
};

const openScladShipments = work => {
  if (work?.id) return false;
  state.selectWorkerId = work.id;
  state.isShowWorkerModal = true;
};

const unmountCloseWorkerModal = (): void => {
  state.isShowWorkerModal = false;
};

const openCbedWaybill = (cbed): void => {
  state.selectedAssemblyId = cbed.assemble?.id;
};

const watchCountsForComplit = () => {
  state.isCanCompletations = true;

  for (const item of state.detal.concat(state.cbed)) {
    if (!item) continue;

    const { in_kit, kolForIzd } = item;
    const kolvo = item?.quantity ? item.quantity : item?.quantity || 0;
    const needs = kolForIzd * state.myCount;

    if (needs > kolvo - in_kit) state.isCanCompletations = false;
  }

  for (const item of state.material.concat(state.materialPok)) {
    if (!item) continue;
    // Берем кол-во на складе вычитаем в наборах и получаем кол-во которого не хватает

    const { kolForIzd, material_kolvo, in_kit } = item;
    const needs = kolForIzd * state.myCount;

    // Если по потребности больше чем кол-ва = значит скомплектовать не можем.
    if (needs > material_kolvo - in_kit) state.isCanCompletations = false;
  }
  state.detalKolIzd = state.detal.map(detal => {
    return { id: detal.id, kolForIzd: detal.kolForIzd * state.myCount };
  });
};

const createWaybill = () => {
  state.keyComing = random(1, 999);
};

const addShipments = (id: number) => {
  state.activeShipmentId = state.activeShipmentId === id ? null : id;
};

const initFetch = async () => {
  if (!props.type_open || !props.assemblyId) {
    showMessage('', 'Произошла проблема при передачи данных', 'i');
    return closeModal();
  }

  state.allKolvo = 0;
  state.allKolvoSclad = 0;
  state.allKolvoLeftToDo = 0;
  state.stockOrders = [];
  state.shipmentsList = [];
  state.documents = [];

  state.loader = true;
  state.ass = await assembleStore.fetchAssembleWaybil(props.assemblyId);
  if (ActionEntityTypes.product === state.ass?.type_izd) {
    const res = await productStore.fetchIncludesProduct({
      id: state.ass.cbed_id,
      includes: ['documents']
    });
    state.documents = res?.documents || [];
  } else if (state.ass?.cbed_id) {
    const res = await cbedStore.fetchIncludesCbed({
      id: state.ass.cbed_id,
      includes: ['documents']
    });
    state.documents = res?.documents || [];
  }
  state.loader = false;

  state.initListCbed = state.ass.cbed.listCbed.slice(0);
  state.initListDetal = state.ass.cbed.listDetal.slice(0);

  state.shipmentsList = state.ass.assembleShipments;

  state.cbed = state.ass.cbeds;
  state.detal = state.ass.detal;
  state.materialPok = state.ass.materialPok;
  state.material = state.ass.material;

  state.avaPath = state.ass.ava_path;

  // Нужно получить все сборки которые только есть у объекта.
  state.loader = true;
  const wokring = await stockOrderStore.fetchStockOrderByObject({
    id_object: state.ass.cbed_id,
    type_object: state.ass.type_izd
  });
  state.loader = false;

  const izd = { izd: state.ass.cbed, type: state.ass.type_izd };
  counAllKolvoIzd(izd);
  sortedShipmentsAndWorkings(izd, wokring);

  await companyStore.fetchAllCompaniesPagination({
    filterByTypes: [EnumCompanyType.buyer]
  });

  state.actualScladShips = moreMinusNum(
    state.ass.kolvo_shipments - state.ass.kolvo_create
  );

  state.myCount = moreMinusNum(state.actualScladShips - state.ass.collected);

  if (state.myCount <= 0) return closeModal();

  watchCountsForComplit();
};

const closeModal = () => {
  emit('close');
};
</script>

<style scoped>
#btnelement {
  align-items: center;
}

.header-waybill {
  display: flex;
  gap: 15px;
}
.img_preload {
  width: 120px;
  height: 120px;
}
th {
  font-weight: 700;
  font-size: 14px;
  line-height: 100% !important;
  height: 66px;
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

.waybill-accordion {
  font-weight: 700;
  font-size: 16px;
  line-height: 100%;
  letter-spacing: 0;
  text-align: center;
  margin-bottom: 20px;

  & :deep(.accordion-yui-kit__summary) {
    height: 49px;
  }

  & :deep(.table-scroll) {
    padding-inline: 15px;
  }

  & h3 {
    margin: 0;
  }
}

.action-buttons {
  display: flex;
  justify-content: center;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 15px;
  position: sticky;
  bottom: 30px;
  height: 80px;
  border-radius: 10px;
  z-index: 9;

  & > div {
    position: absolute;
    right: 15px;
    top: 15px;
    display: flex;
    gap: 15px;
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
</style>
