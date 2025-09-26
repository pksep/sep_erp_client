<template>
  <ModalRight
    v-bind="props"
    @unmount-close="closeModal"
    :data-testid="props.dataTestid"
    width="1880px"
  >
    <template #title v-if="!!state.ass">
      Накладная на комплектацию
      {{ state.ass.type_izd === ActionEntityTypes.cbed ? 'Сборки' : 'Изделия' }}
    </template>

    <MiniLoader
      v-if="state.loader"
      data-testid="ModalAddWaybill-ControlButtons-Loader"
    />
    <div :id="`tablebody${state.ass?.id}`" v-else>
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
                state.ass?.type_izd === ActionEntityTypes.cbed
                  ? 'сборочной единице'
                  : 'изделию'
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
                    Обозначение
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-NameColumn"
                  >
                    Наименование
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-ShipmentDateColumn"
                  >
                    Дата план. отгрузки
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityColumn"
                  >
                    Необходимое кол-во по<br />заказу склада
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
                    {{ state.ass?.cbed?.designation || '-' }}
                  </YTableTd>
                  <!-- Обозначение сборки -->
                  <YTableTd
                    data-testid="ModalAddWaybill-WaybillDetails-NameCell"
                  >
                    {{ state.ass?.cbed?.name }}
                    <AlertTriangle
                      v-if="state.ass?.cbed?.attention"
                      :text="state.ass?.cbed?.description"
                    />
                    <DiscontinuedIcon v-if="state.ass?.cbed?.discontinued" />
                  </YTableTd>
                  <!-- Наименование сборки -->
                  <YTableTd
                    data-testid="ModalAddWaybill-WaybillDetails-ShipmentDateCell"
                  >
                    {{ returnFirstDate(state.ass.shipments) }}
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
                    class="center link"
                    data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"
                    @click="handleOpenComplect(state.ass.id)"
                  >
                    {{ state.ass.collected }}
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
                    style="height: 40px"
                  >
                    Свое кол-во
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-CompletionLevelColumn"
                    style="height: 40px"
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
                      style="width: 74px"
                      v-model="state.myCount"
                      :min="1"
                      :max="state.maxMeKol"
                      class="minor"
                      data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInput"
                      size="small"
                      is-integer
                    />
                  </YTableTd>
                  <YTableTd class="center" style="height: 45px">
                    <div
                      class="td-flex"
                      :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                    >
                      <YCircularProgress
                        :percent="getPrecentComplect(state.ass)"
                        :data-testid="`${props.dataTestid}-CircleProgress`"
                      />
                      {{ getPrecentComplect(state.ass) + '%' }}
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
                    № заказа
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
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TableRow"
                  @click="addShipments(item.id)"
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
                        @update:model-value="addShipments(item.id)"
                        :model-value="item.id === state.activeShipmentId"
                        :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}CheckboxSelect`"
                        size="small"
                      />
                    </div>
                  </YTableTd>
                  <YTableTd
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-OrderNumberCell`"
                  >
                    {{ item.number_order }}
                  </YTableTd>
                  <YTableTd
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-UrgencyDateCell`"
                  >
                    {{ dateToFormat(item?.date_by_urgency) }}
                  </YTableTd>
                  <YTableTd
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-PlannedShipmentDateCell`"
                  >
                    {{ dateToFormat(item.date_shipments) }}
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
                  @click="addShipments(-1)"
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
                        @update:model-value="addShipments(-1)"
                        :model-value="state.activeShipmentId === -1"
                        data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetCheckbox"
                        size="small"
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
                    class="th-blue"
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
                    class="th-blue"
                  >
                    Заказы склада
                  </YTableTh>
                </YTableRow>
                <YTableRow
                  v-for="item of state.stockOrders"
                  :key="item.id"
                  @click="openScladShipments(item)"
                  :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow-${item.id}`"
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
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoLabel"
                    colspan="6"
                    class="th-blue"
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
            <MediaSlider
              :data="state.documents"
              style="width: 451px"
              data-testid="ModalAddWaybill-MediaSlider"
            />

            <div>
              <h3
                style="margin-block: 15px 10px"
                data-testid="ModalAddWaybill-Comment-label"
              >
                Комментарии:
              </h3>

              <CommentItemView
                v-if="state.ass"
                :comment="state.ass.comment"
                :entity-id="state.ass.id"
                :entity-type="ActionEntityTypes.ass"
                @update-comment="handleUpdateComment"
              />
            </div>
          </div>
        </div>

        <div
          v-if="!state.miniLoader"
          data-testid="ModalAddWaybill-MiniLoader"
          class="complectation"
        >
          <h3 data-testid="ModalAddWaybill-Complectation-Header">
            Комплектация
            {{
              state.ass?.type_izd === ActionEntityTypes.cbed
                ? 'Сборочной единицы'
                : 'Изделия'
            }}
          </h3>

          <Accordion class="accordion" title="Сборки" open>
            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable data-testid="ModalAddWaybill-CbedTable-Table">
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 28px" />
                  <col style="width: 170px" />
                  <col style="width: 140px" />
                  <col style="width: 205px" />
                  <col style="width: 70px" />
                  <col style="width: 110px" />
                  <col style="width: 100px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 100px" />
                  <col style="width: 40px" />
                  <col style="width: 80px" />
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
                    </YTableTh>
                    <YTableTh
                      rowspan="2"
                      data-testid="ModalAddWaybill-CbedTable-CollectedSetsColumn"
                    >
                      Собранные наборы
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
                      Потребность по<br />заказам покупателя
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
                      class="th-color-blue border-left"
                    >
                      Свободное кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-QuantityColumn"
                      class="th-color-blue"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-InKitsColumn"
                      class="th-color-blue"
                    >
                      В наборах
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-LocationColumn"
                      class="th-color-blue"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-OrderedColumn"
                      class="th-color-blue"
                    >
                      Заказано
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-CompletionPercentageColumn"
                      class="th-color-blue"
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
                    @dblclick="handleDoubleClickToWaybill(cbed)"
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
                            function: () =>
                              openDocuments(cbed.id, ActionEntityTypes.cbed)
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
                      class="left"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DesignationCell`"
                    >
                      {{ cbed.designation }}
                    </YTableTd>
                    <YTableTd
                      class="link left modal-add-waybill__name"
                      @click.stop="openCbed(cbed)"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NameCell`"
                    >
                      {{ cbed.name }}
                      <AlertTriangle
                        v-if="cbed?.attention"
                        :text="cbed?.description"
                      />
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
                      class="center link"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CollectedSetsCell`"
                      @click="handleOpenComplect(cbed.assemble.id)"
                    >
                      {{ cbed?.assemble?.collected || 0 }}
                    </YTableTd>
                    <!-- Собранные наборы -->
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
                        openNeedsShipmentsToSclad(cbed, ActionEntityTypes.cbed)
                      "
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ScladNeedCell`"
                    >
                      <span
                        class="link"
                        :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ScladNeedLink`"
                        >{{ cbed.deficit_by_sclad }}</span
                      >
                    </YTableTd>
                    <!-- Потребность по заказам покупателя -->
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
                      class="center link"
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
                      class="center link"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-InKitsCell`"
                      @click="
                        handleOpenComplect(0, cbed.id, Neo4jEntityTypes.cbed)
                      "
                    >
                      {{ cbed.in_kit }}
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
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-StatusCell`"
                    >
                      <YBadges
                        v-if="cbed.production_ordered"
                        :text="trueStatus()"
                        type="green"
                        readonly
                        disabled
                      />
                      <YBadges
                        v-else
                        :text="falseStatus()"
                        type="orange"
                        readonly
                        disabled
                      />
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
                      :class="'center'"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CompletionPercentageCell`"
                    >
                      <div
                        class="td-flex"
                        :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                      >
                        <YCircularProgress
                          :percent="cbed.assemble?.precentCreated || 0"
                          :data-testid="`${props.dataTestid}-CircleProgress`"
                        />
                        {{ cbed.assemble?.precentCreated || 0 }}%
                      </div>
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>
            </div>
          </Accordion>

          <Accordion class="accordion" title="Детали" open>
            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable data-testid="ModalAddWaybill-DetailsTable-Table">
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 28px" />
                  <col style="width: 170px" />
                  <col style="width: 140px" />
                  <col style="width: 205px" />
                  <col style="width: 70px" />
                  <col style="width: 200px" />
                  <col style="width: 125px" />
                  <col style="width: 110px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 100px" />
                  <col style="width: 40px" />
                  <col style="width: 80px" />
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
                      Параметры заготовки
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
                      Потребность по<br />заказам покупателя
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
                      class="th-color-blue border-left"
                    >
                      Свободное кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-QuantityColumn"
                      class="th-color-blue"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-InKitsColumn"
                      class="th-color-blue"
                    >
                      В наборах
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-LocationColumn"
                      class="th-color-blue"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-OrderedColumn"
                      class="th-color-blue"
                    >
                      Заказано
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-CompletionPercentageColumn"
                      class="th-color-blue"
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
                            function: () =>
                              openDocuments(det.id, ActionEntityTypes.detal)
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
                      class="left"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DesignationCell`"
                    >
                      {{ det.designation }}
                    </YTableTd>
                    <YTableTd
                      class="link left"
                      @click.stop="openDetal(det)"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NameCell`"
                    >
                      {{ det.name }}
                      <AlertTriangle
                        v-if="det?.attention"
                        :text="det?.description"
                      />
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
                      class="center link"
                      @click="
                        openNeedsShipmentsToSclad(det, ActionEntityTypes.detal)
                      "
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ScladNeedCell`"
                    >
                      {{ det.deficit_by_sclad }}
                    </YTableTd>
                    <!-- Потребность по заказам покупателя -->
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
                      class="center link"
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
                      class="center link"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-InKitsCell`"
                      @click="
                        handleOpenComplect(0, det.id, Neo4jEntityTypes.detal)
                      "
                    >
                      {{ det.in_kit }}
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
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-StatusCell`"
                    >
                      <YBadges
                        v-if="det.production_ordered"
                        :text="trueStatus()"
                        type="green"
                        readonly
                        disabled
                      />
                      <YBadges
                        v-else
                        :text="falseStatus()"
                        type="orange"
                        readonly
                        disabled
                      />
                    </YTableTd>
                    <!-- Статус со склада -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-OrderedCell`"
                    >
                      {{ det.production_ordered }}
                    </YTableTd>
                    <YTableTd
                      :class="'tooltip center'"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-CompletionPercentageCell`"
                    >
                      <div
                        class="td-flex"
                        :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                      >
                        <YCircularProgress
                          :percent="det.metaloworking?.precentCreated || 0"
                          :data-testid="`${props.dataTestid}-CircleProgress`"
                        />
                        {{ det.metaloworking?.precentCreated || 0 }}%
                      </div>
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>
            </div>
          </Accordion>

          <Accordion class="accordion" title="Покупные детали" open>
            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable data-testid="ModalAddWaybill-PurchasedDetailsTable-Table">
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 28px" />
                  <col style="width: 227px" />
                  <col style="width: 70px" />
                  <col style="width: 110px" />
                  <col style="width: 120px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 80px" />
                  <col style="width: 62px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 160px" />
                  <col style="width: 115px" />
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
                      Потребность по<br />заказам покупателя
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
                      class="th-color-blue border-left"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-LocationColumn"
                      class="th-color-blue"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-OrderedQuantityColumn"
                      class="th-color-blue"
                    >
                      Заказано кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-PlannedArrivalDateColumn"
                      class="th-color-blue"
                    >
                      Дата планируемого прихода
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-SupplierOrdersColumn"
                      class="th-color-blue"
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
                            function: () =>
                              openDocuments(mat.id, ActionEntityTypes.material)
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
                      class="link left"
                      @click.stop="state.modalMaterialId = mat.id"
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
                      class="center link"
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
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-StatusCell`"
                    >
                      <YBadges
                        v-if="mat.deliveries_kolvo"
                        :text="trueStatus()"
                        type="green"
                        readonly
                        disabled
                      />
                      <YBadges
                        v-else
                        :text="falseStatus()"
                        type="orange"
                        readonly
                        disabled
                      />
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
          </Accordion>

          <Accordion class="accordion" title="Материалы" open>
            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable data-testid="ModalAddWaybill-MaterialsTable-Table">
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 28px" />
                  <col style="width: 227px" />
                  <col style="width: 70px" />
                  <col style="width: 110px" />
                  <col style="width: 120px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 80px" />
                  <col style="width: 62px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 160px" />
                  <col style="width: 115px" />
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
                      Потребность по<br />заказам покупателя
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
                      class="th-color-blue border-left"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-LocationColumn"
                      class="th-color-blue"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-OrderedQuantityColumn"
                      class="th-color-blue"
                    >
                      Заказано кол-во
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-PlannedArrivalDateColumn"
                      class="th-color-blue"
                    >
                      Дата планируемого прихода
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-SupplierOrdersColumn"
                      class="th-color-blue"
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
                    <YTableTd @click.stop="togglePopover(`mat${mat.id}`)">
                      <YPopover
                        :is-show="state.openPopoverId === `mat${mat.id}`"
                        @close="() => (state.openPopoverId = null)"
                        :data-testid="`${props.dataTestid}-Popover${mat.id}`"
                        :options="[
                          {
                            value: 'Документы',
                            function: () =>
                              openDocuments(mat.id, ActionEntityTypes.material)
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
                      class="link left"
                      @click.stop="state.modalMaterialId = mat.id"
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
                    <!-- Потребность по заказам покупателя -->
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
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-StatusCell`"
                    >
                      <YBadges
                        v-if="mat.deliveries_kolvo"
                        :text="trueStatus()"
                        type="green"
                        readonly
                        disabled
                      />
                      <YBadges
                        v-else
                        :text="falseStatus()"
                        type="orange"
                        readonly
                        disabled
                      />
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
          </Accordion>
        </div>

        <MiniLoader
          v-else
          data-testid="ModalAddWaybill-ControlButtons-MiniLoader"
        />
        <div
          v-if="!state.miniLoader && props.typeOpen !== 'see'"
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
            @click="initFetch(true)"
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

    <!-- Modals -->
    <ModalOperationPathMetaloworking
      :metaloworkingId="state.metalProps?.id"
      :open="state.isShowMetalloworkinOperationModal"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOperationPathMetaloworking${state.metalProps?.id}`"
      @unmount-close="unmountOperationPathMo"
    />
    <ModalOperationPath
      :open="!!state.assemblyProps"
      :assemble-id="state.assemblyProps?.id"
      @unmount-close="state.assemblyProps = null"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalShipmentsToIzed${state.idForSchipment}`"
    />
    <ModalAttachFileComponent
      v-model="state.itemFiles"
      v-if="state.itemFiles && state.showModalOpenFile"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOpenFile`"
      @close="state.showModalOpenFile = false"
    />
    <ModalDescription
      :open="state.modalDescription"
      :parametrs="state.description"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalDescription`"
      @close="state.modalDescription = false"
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
    <ModalMaterialInformation
      :open="!!state.modalMaterialId"
      @close="state.modalMaterialId = null"
      :id="state.modalMaterialId"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalMaterial${state.modalMaterialId}`"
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
      data-testid="ModalAddWaybill-ControlButtons-ModalWorker"
      @unmount-close="unmountCloseWorkerModal"
    />
    <ModalComing
      :open="state.comingModal"
      @unmount-close="state.comingModal = false"
      :parent-data="{
        parentId: state.ass?.cbed_id,
        parentType: state.ass?.type_izd
      }"
    />
    <ModalNeedShipmentsToSclad
      :open="state.isShowBelongin"
      :id="state.selectIzd?.id"
      :type="state.typeSelectIzd"
      :acess="state.hasAcess"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalNeedShipmentsToSclad${state.typeSelectIzd}`"
      @unmount-close="unmountCloseModal"
    />

    <ModalAddWaybill
      type-open="add"
      :open="state.isShowAddWaybillModal"
      :assembly-id="state.selectedAssembleId"
      @close="unmountCloseModal"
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
import { useAssembleStore } from '@/stores/assemble';
import { useStockOrderStore } from '@/stores/stock-order';
import { IModalAddNewWaybillProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import {
  ActionEntityTypes,
  compareShipmentWorkingDate,
  compressJson,
  dateToFormat,
  EntityTypes,
  lessPlusNum,
  ModelCbed,
  ModelComment,
  ModelDetal,
  moreMinusNum,
  Neo4jEntityTypes,
  openInNewTab
} from '@sep-erp-server/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalRight from '@/UI/ModalRight.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { useDetalStore } from '@/stores/detal';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import { useMaterialStore } from '@/stores/material';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import { useRouter } from 'vue-router';
import CommentItemView from '@/components/Comments/CommentItemView.vue';

const stockOrderStore = useStockOrderStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const productStore = useProductStore();
const router = useRouter();

const props = withDefaults(defineProps<IModalAddNewWaybillProps>(), {
  typeOpen: 'see'
});
const emit = defineEmits(['close', 'update-comment']);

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
  isShowShipmentModal: false,
  isShowAssembleModal: false,
  isShowMetalloworkinOperationModal: false,
  shipmentsId: null,
  isShowAddWaybillModal: false,
  selectedAssembleId: null,
  isShowBelongin: false,
  isShowModalComing: false,

  selectWorkerId: null,
  isShowWorkerModal: false,
  selectedAssemblyId: null,
  isCanCompletations: true,
  activeShipmentId: null,
  comingModal: false,
  modalNeedShipKey: 0,
  selectIzd: null,
  typeSelectIzd: null,
  parametrs: null,
  shipmentsList: [],
  avaPath: '',
  isWatchCount: true,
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
      state.modalNeedShipKey = null;
    } else {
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
  state.isShowAddWaybillModal = false;
};

const unmountOperationPathMo = () => {
  state.metalProps = null;
  state.isShowMetalloworkinOperationModal = false;
};

const handleOpenComplect = (
  id: number,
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

const handleUpdateComment = (comment: ModelComment) => {
  emit('update-comment', comment);
};

const getPrecentComplect = (ass: any): number => {
  if (!ass?.collected) return 0;

  const result = (ass.collected / ass.kolvo_shipments) * 100;
  return Math.ceil(result);
};

const openNeedsShipmentsToSclad = (izd, type) => {
  state.selectIzd = izd;
  if (!state.selectIzd?.id) return showMessage('', 'Деталь не выбрана', 'w');

  state.typeSelectIzd = type;
  state.isShowBelongin = true;
};

const returnDeficit = (needs, kolvo) => {
  return -moreMinusNum(needs - kolvo);
};

const returnFirstDate = shipments => {
  return compareShipmentWorkingDate({ shipment: shipments[0] });
};

const openRevisionPage = (
  entityId: number,
  entityType: ActionEntityTypes
): void => {
  const route = router.resolve({
    name: 'revision',
    params: {
      entityId,
      entityType
    }
  });
  openInNewTab(route.fullPath);
};

const falseStatus = () => {
  return 'Не заказано';
};

const openOperationPathAssembly = cbed => {
  const ass = cbed?.assemble;
  if (!ass) return showMessage('', 'СБ не отправлена на сборку', 'i');
  if (ass?.cbed?.techProcesses) ass.tech_process = ass.cbed.techProcesses;

  if (!ass?.tech_process?.operations)
    return showMessage('', 'Открыть операцию нельзя', 'w');

  state.assemblyProps = ass;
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
  state.isShowMetalloworkinOperationModal = true;
};

const morePlusNums = nums => {
  return lessPlusNum(nums);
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

const printInit = () => {
  const id_table = 'tablebody' + state.ass?.id;

  const style = document.createElement('style');
  style.textContent = `.link { color: black !important; }`;
  document.head.appendChild(style);

  print({
    printable: id_table,
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Комплектация сборки',
    font_size: '10pt',
    maxWidth: '100%',
    ignoreElements: ['btnelement'],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.7;
        }
      }
    `
  } as any);

  style.remove();
};

const createComplectKit = async () => {
  if (!state.activeShipmentId) return showMessage('', 'Выберите заказ', 'w');

  state.loader = true;
  const res = await assembleStore.fetchCreateAssembleKit({
    kolvoCollected: Number(state.myCount),
    assembleId: state.ass.id,
    actionSendlerId: 0,
    shipmentsIds: state.activeShipmentId === -1 ? [] : [state.activeShipmentId],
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

const initFetch = async (isUpdate = false) => {
  if (!props.typeOpen || !props.assemblyId) {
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
  if (!state.ass) {
    state.loader = false;
    closeModal();
    return;
  }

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
    entityId: state.ass.cbed_id,
    typeObject: state.ass.type_izd
  });
  state.loader = false;

  const izd = { izd: state.ass.cbed, type: state.ass.type_izd };
  counAllKolvoIzd(izd);
  sortedShipmentsAndWorkings(izd, wokring);

  state.actualScladShips = moreMinusNum(
    state.ass.kolvo_shipments - state.ass.kolvo_create
  );

  state.myCount = moreMinusNum(state.actualScladShips - state.ass.collected);

  if (state.myCount <= 0 && isUpdate) return closeModal();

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
  line-height: 17px !important;
  height: 66px;
  color: var(--black3);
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

.th-blue {
  height: 40px;
  color: var(--blue1);
  background-color: var(--white) !important;
}

.th-color-blue {
  color: var(--blue1);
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
  border-left: 0.5px solid var(--border-grey) !important;
}

.td-row {
  & td {
    border-top: 0.5px solid var(--border-grey) !important;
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

:deep(textarea.input-yui-kit__input) {
  min-height: 105px;
}
</style>
