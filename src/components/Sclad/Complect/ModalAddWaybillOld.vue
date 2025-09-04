<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddWaybill-WaybillDetails-Left"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalAddWaybill-WaybillDetails-Right"
    >
      <div :style="hiddens" v-if="state.ass" :id="`tablebody${state.ass.id}`">
        <h3 data-testid="ModalAddWaybill-WaybillDetails-Heading">
          Накладная на комплектацию
          {{
            state.ass?.type_izd === AssembleIzdEnum.cbed ? 'Сборки' : 'Изделия'
          }}
          № от
          {{ dataReturn() }}
        </h3>

        <div
          class="header_waybill"
          data-testid="ModalAddWaybill-WaybillDetails-WaybillHeader"
        >
          <div data-testid="ModalAddWaybill-WaybillDetails-InfoBlock">
            <h3 data-testid="ModalAddWaybill-WaybillDetails-InfoHeading">
              Информация по
              {{
                state.ass?.type_izd === AssembleIzdEnum.cbed
                  ? 'Сборочной единице'
                  : 'Изделию'
              }}
            </h3>
            <div
              class="flex"
              data-testid="ModalAddWaybill-WaybillDetails-FlexContainer"
            >
              <div data-testid="ModalAddWaybill-WaybillDetails-TableContainer">
                <table
                  class="fix_height"
                  data-testid="ModalAddWaybill-WaybillDetails-AssemblyTable"
                >
                  <thead
                    data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableHead"
                  >
                    <tr
                      data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableHeaderRow"
                    >
                      <th
                        class="th_black"
                        data-testid="ModalAddWaybill-WaybillDetails-DesignationColumn"
                      >
                        Обозначение сборки
                      </th>
                      <th
                        class="th_black"
                        data-testid="ModalAddWaybill-WaybillDetails-NameColumn"
                      >
                        Наименование сборки
                      </th>
                      <th
                        class="th_black"
                        data-testid="ModalAddWaybill-WaybillDetails-ShipmentDateColumn"
                      >
                        Дата отгрузки
                      </th>
                      <th
                        class="th_black"
                        data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityColumn"
                      >
                        Необходимое кол-во <br />
                        по заказу склада
                      </th>
                      <th
                        class="th_black"
                        data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityColumn"
                      >
                        Скомплектовано
                      </th>
                    </tr>
                  </thead>
                  <tbody
                    data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableBody"
                  >
                    <tr
                      v-if="state.ass"
                      data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableRow"
                    >
                      <td
                        class="center"
                        npo-copy
                        npo-copy-content
                        data-testid="ModalAddWaybill-WaybillDetails-DesignationCell"
                      >
                        {{
                          state.ass?.cbed?.designation ||
                          state.ass?.cbed?.articl
                        }}
                      </td>
                      <!-- Обозначение сборки -->
                      <td
                        class="center"
                        npo-copy
                        npo-copy-content
                        data-testid="ModalAddWaybill-WaybillDetails-NameCell"
                      >
                        {{ state.ass?.cbed?.name }}
                        <DiscontinuedIcon
                          v-if="state.ass?.cbed?.discontinued"
                        />
                      </td>
                      <!-- Наименование сборки -->
                      <td
                        class="center"
                        data-testid="ModalAddWaybill-WaybillDetails-ShipmentDateCell"
                      >
                        {{ returnFirstDate(state.ass) }}
                      </td>
                      <!-- Дата отгрузки -->
                      <td
                        class="center"
                        data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityCell"
                      >
                        {{ state.allKolvoLeftToDo }}
                      </td>
                      <!-- Необходимое кол-во -->
                      <td
                        class="center"
                        data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"
                      >
                        <router-link
                          :to="{
                            name: 'complect-kit',
                            params: {
                              assemblyId: state.ass.id,
                              childId: 'null',
                              childType: 'null'
                            }
                          }"
                          target="_blank"
                          data-testid="ModalAddWaybill-WaybillDetails-KitCollectionLink"
                        >
                          <span class="href">{{ state.ass.collected }} </span>
                        </router-link>
                      </td>
                      <!-- Скомплектовано -->
                    </tr>
                  </tbody>
                </table>

                <table
                  data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTable"
                >
                  <thead
                    data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTableHead"
                  >
                    <tr
                      class="th_black"
                      data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTableHeaderRow"
                    >
                      <th
                        data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityColumn"
                      >
                        Свое кол-во
                      </th>
                      <th
                        data-testid="ModalAddWaybill-WaybillDetails-CompletionLevelColumn"
                      >
                        Уровень комплектации
                      </th>
                    </tr>
                  </thead>
                  <tbody
                    data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTableBody"
                  >
                    <tr
                      data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTableRow"
                    >
                      <td
                        class="counter"
                        data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInputCell"
                      >
                        <input
                          type="number"
                          v-model="state.myCount"
                          class="center"
                          :min="1"
                          data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInput"
                        />
                      </td>
                      <td class="center">0%</td>
                    </tr>
                  </tbody>
                </table>

                <h3
                  class="link_h3"
                  @click="historyAction"
                  data-testid="ModalAddWaybill-history-title"
                >
                  История изменений
                </h3>
              </div>

              <table data-testid="ModalAddWaybill-ShipmentDetailsTable-Table">
                <thead
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TableHead"
                >
                  <tr
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TableHeaderRow"
                  >
                    <th
                      class="th_black"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-OrderNumberColumn"
                    >
                      № Заказа
                    </th>
                    <th
                      class="th_black"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-UrgencyDateColumn"
                    >
                      Дата по срочности
                    </th>
                    <th
                      class="th_black"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-PlannedShipmentDateColumn"
                    >
                      Дата план. отгрузки
                    </th>
                    <th
                      class="th_black"
                      style="width: 200px"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-CustomerColumn"
                    >
                      Заказчик
                    </th>
                    <th
                      class="th_black"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-QuantityColumn"
                    >
                      Кол-во
                    </th>
                    <th
                      class="th_black"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-SelectColumn"
                    >
                      <unicon name="check" fill="royalblue" />
                    </th>
                  </tr>
                </thead>
                <tbody
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TableBody"
                >
                  <tr
                    v-for="item of state.shipmentsList"
                    :key="item.id"
                    class="td-row"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TableRow"
                  >
                    <td
                      class="center"
                      @click="openShipments(item.id)"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-OrderNumberCell`"
                    >
                      {{ item.number_order }}
                    </td>
                    <td
                      class="center"
                      @click="openShipments(item.id)"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-UrgencyDateCell`"
                    >
                      {{ dateToFormat(item?.date_by_urgency) }}
                    </td>
                    <td
                      class="center"
                      @click="openShipments(item.id)"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-PlannedShipmentDateCell`"
                    >
                      {{ dateToFormat(item.date_shipments) }}
                    </td>
                    <td
                      class="center"
                      @click="openShipments(item.id)"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-CustomerCell`"
                    >
                      {{ item?.company?.name }}
                    </td>
                    <td
                      class="center"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-QuantityCell`"
                    >
                      {{ item.countPerShipment }}
                    </td>
                    <td
                      class="center"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-SelectCell`"
                    >
                      <div
                        class="center_block checkbox_parent"
                        style="border: none; border-bottom: 1px solid #e4e4e4ce"
                        :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}CheckboxParent`"
                      >
                        <p
                          @click="e => addShipments(item)"
                          :class="`checkbox_block checkbox_block_shipments ${item.id === state.activeShipmentId ? 'checkbox_block_select' : ''}`"
                          :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}CheckboxSelect`"
                        ></p>
                      </div>
                    </td>
                  </tr>
                  <tr
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetRow"
                  >
                    <td
                      class="center"
                      colspan="5"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetLabel"
                    >
                      Набор на склад
                    </td>
                    <td
                      class="center"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetCheckboxCell"
                    >
                      <div
                        v-if="!state.setToScladKits"
                        class="center_block checkbox_parent"
                        style="border: none; border-bottom: 1px solid #e4e4e4ce"
                        data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetSelectedCheckbox"
                      >
                        <p
                          class="checkbox_block"
                          @click="e => addShipments(null)"
                          data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetCheckbox"
                        ></p>
                      </div>
                      <div
                        v-else
                        class="center_block checkbox_parent"
                        data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetSelectedCheckbox"
                      >
                        <p
                          class="checkbox_block_select"
                          data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetSelectedCheckboxParagraph"
                        ></p>
                      </div>
                    </td>
                  </tr>
                  <tr
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalRow"
                  >
                    <th
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalQuantityLabel"
                      colspan="6"
                    >
                      Всего: {{ state.allKolvo }}
                    </th>
                  </tr>
                  <tr
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersHeadingRow"
                  >
                    <th
                      colspan="6"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersLabel"
                    >
                      Заказы склада
                    </th>
                  </tr>
                  <tr
                    v-for="item of state.stockOrders"
                    :key="item.id"
                    class="td-row"
                    @click="openScladShipments(item)"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow-${item.id}`"
                  >
                    <td
                      colspan="1"
                      class="center"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-OrderNumberCell`"
                    >
                      №{{ item?.stock_order?.number_order }}
                    </td>

                    <td
                      class="center"
                      colspan="4"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-TypeCell`"
                    >
                      {{ 'Склад' }}
                    </td>
                    <td
                      class="center"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-RemainingQuantityCell`"
                    >
                      {{ item.count_shipments - item.count_create }}
                    </td>
                  </tr>
                  <tr
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoRow"
                  >
                    <th
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoLabel"
                      colspan="6"
                    >
                      Всего: {{ state.allKolvoLeftToDo }}
                    </th>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div
            class="main_img_container"
            data-testid="ModalAddWaybill-MainImgContainer"
          >
            <img
              v-if="state.avaPath"
              :src="PATH_TO_FILE_CDN + state.avaPath"
              alt="Изображение"
              data-testid="ModalAddWaybill-ImageAvaPath"
            />
            <img
              v-else
              src="@/assets/img/not_fount_img.jpg"
              alt="Изображение отсутствует"
              data-testid="ModalAddWaybill-ImageNotFound"
            />
          </div>
        </div>

        <div v-if="!state.miniLoader" data-testid="ModalAddWaybill-MiniLoader">
          <h3 data-testid="ModalAddWaybill-Complectation-Header">
            Комплектация
            {{
              state.ass?.type_izd === AssembleIzdEnum.cbed
                ? 'Сборочной единицы'
                : 'Изделия'
            }}
          </h3>
          <h3 data-testid="ModalAddWaybill-Complectation-Build">Сборки</h3>
          <div
            class="table-scroll"
            data-testid="ModalAddWaybill-CbedTable-Wrapper"
          >
            <table data-testid="ModalAddWaybill-CbedTable-Table">
              <thead data-testid="ModalAddWaybill-CbedTable-TableHead">
                <tr
                  class="th_black"
                  data-testid="ModalAddWaybill-CbedTable-FirstHeaderRow"
                >
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-NumberColumn"
                  >
                    №
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-ImageColumn"
                  >
                    Изображение
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-DesignationColumn"
                  >
                    Обозначение
                  </th>
                  <th
                    rowspan="2"
                    style="width: 200px"
                    data-testid="ModalAddWaybill-CbedTable-NameColumn"
                  >
                    Наименование
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-QuantityPerUnitColumn"
                  >
                    Кол-во на ед.
                  </th>
                  <th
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
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-CollectedSetsColumn"
                  >
                    Скомплектованные наборы
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-DeficitColumn"
                  >
                    Дефицит по комплектации
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-ScladNeedColumn"
                  >
                    Общая потребность на склад
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-TotalDeficitColumn"
                  >
                    Общий дефицит
                  </th>
                  <th
                    colspan="4"
                    data-testid="ModalAddWaybill-CbedTable-OnScladColumns"
                  >
                    На складе
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-StatusColumn"
                  >
                    Статус <br />(со склада, деф. сборок)
                  </th>
                  <th
                    colspan="4"
                    data-testid="ModalAddWaybill-CbedTable-AssemblyColumns"
                  >
                    Сборка
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-DocumentsColumn"
                  >
                    Документы
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-CbedTable-NoteColumn"
                  >
                    Примечание
                  </th>
                </tr>
                <tr data-testid="ModalAddWaybill-CbedTable-SecondHeaderRow">
                  <th
                    data-testid="ModalAddWaybill-CbedTable-FreeQuantityColumn"
                  >
                    Свободное кол-во
                  </th>
                  <th data-testid="ModalAddWaybill-CbedTable-QuantityColumn">
                    Кол-во
                  </th>
                  <th data-testid="ModalAddWaybill-CbedTable-InKitsColumn">
                    В наборах
                  </th>
                  <th data-testid="ModalAddWaybill-CbedTable-LocationColumn">
                    Место
                  </th>
                  <th data-testid="ModalAddWaybill-CbedTable-OrderedColumn">
                    Заказано
                  </th>
                  <th data-testid="ModalAddWaybill-CbedTable-OperationsColumn">
                    Операции
                  </th>
                  <th
                    data-testid="ModalAddWaybill-CbedTable-CompletionPercentageColumn"
                  >
                    Готовность в %
                  </th>
                  <th data-testid="ModalAddWaybill-CbedTable-OrdersColumn">
                    Заказы
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalAddWaybill-CbedTable-TableBody">
                <tr
                  v-for="(cbed, inx) of state.cbed"
                  :key="cbed"
                  class="td-row"
                  :data-testid="`ModalAddWaybill-CbedTable-TableRow-${cbed.id}`"
                >
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NumberCell`"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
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
                  </td>
                  <td
                    class="center"
                    @click.stop="openCbed(cbed, 'waybill')"
                    npo-copy
                    npo-copy-content
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DesignationCell`"
                  >
                    {{ cbed.designation }}
                  </td>
                  <td
                    class="center"
                    @click.stop="openCbed(cbed)"
                    npo-copy
                    npo-copy-content
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NameCell`"
                  >
                    {{ cbed.name }}
                    <DiscontinuedIcon v-if="cbed.discontinued" />
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-QuantityPerUnitCell`"
                  >
                    {{ cbed.kolForIzd }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NeedCell`"
                  >
                    {{ cbed.kolForIzd * state.myCount }}
                  </td>
                  <!-- Потребность -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CollectedSetsCell`"
                  >
                    <router-link
                      :to="{
                        name: 'complect-kit',
                        params: {
                          assemblyId: cbed.assemble.id,
                          childId: 'null',
                          childType: 'null'
                        }
                      }"
                      target="_blank"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CollectedSetsLink`"
                    >
                      <span class="href">
                        {{ cbed?.assemble?.collected || 0 }}
                      </span>
                    </router-link>
                  </td>
                  <!-- Скомплектованные наборы -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DeficitCell`"
                  >
                    {{
                      returnDeficit(
                        cbed.kolForIzd * state.myCount,
                        cbed.quantity
                      )
                    }}
                  </td>
                  <!-- Дефицит по комплектации -->
                  <td
                    class="center"
                    @click="
                      openNeedsShipmentsToSclad(cbed, AssembleIzdEnum.cbed)
                    "
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ScladNeedCell`"
                  >
                    <a
                      class="href"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ScladNeedLink`"
                      >{{ cbed.deficit_by_sclad }}</a
                    >
                  </td>
                  <!-- Общая потребность на склад -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-TotalDeficitCell`"
                  >
                    {{ cbed.deficit }}
                  </td>
                  <!-- Общий дефицит -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-FreeQuantityCell`"
                  >
                    {{ moreMinusNum(cbed.quantity - cbed.in_kit) }}
                  </td>
                  <!-- Свободное кол-во -->
                  <td
                    class="center href"
                    @click="
                      () => {
                        openRevisionPage(cbed.id, ActionEntityTypes.cbed);
                      }
                    "
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-QuantityCell`"
                  >
                    {{ cbed.quantity }}
                  </td>
                  <!-- Кол-во -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-InKitsCell`"
                  >
                    <router-link
                      :to="{
                        name: 'complect-kit',
                        params: {
                          assemblyId: 0,
                          childId: cbed.id,
                          childType: Neo4jEntityTypes.cbed
                        }
                      }"
                      target="_blank"
                      data-testid="ModalAddWaybill-WaybillDetails-InKitsCell-Link"
                    >
                      <span class="href">{{ cbed.in_kit }} </span>
                    </router-link>
                  </td>
                  <!-- В наборах -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-LocationCell`"
                  >
                    -
                  </td>
                  <!-- Место -->
                  <td
                    :class="
                      cbed.production_ordered
                        ? 'success_operation center'
                        : 'work_operation center'
                    "
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-StatusCell`"
                  >
                    {{ cbed.production_ordered ? trueStatus() : falseStatus() }}
                  </td>
                  <!-- Статус -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-OrderedCell`"
                  >
                    {{ cbed.production_ordered }}
                  </td>
                  <!-- Заказано -->
                  <td
                    class="center"
                    id="operation"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-OperationsCell`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="openOperationPathAssembly(cbed)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-OperationsImage`"
                    />
                  </td>
                  <!-- Операции -->
                  <td
                    v-if="cbed.assemble.precentCreated >= 100"
                    :class="'success_operation tooltip center'"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CompletionPercentageCell`"
                  >
                    <span>{{ precentWorks(cbed.assemble) }}</span>
                  </td>
                  <td
                    v-else
                    :class="'work_operation tooltip center'"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CompletionPercentageCell`"
                  >
                    <span>{{ precentWorks(cbed.assemble) }}</span>
                  </td>
                  <!-- Готовность -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-OrdersCell`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="returnShipmentsDateModal(cbed)"
                      class="link_img"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-OrdersImage`"
                      atl="Показать"
                    />
                  </td>
                  <!-- Заказы -->
                  <td class="center" id="doc">
                    <img
                      src="@/assets/img/link.jpg"
                      @click="openDocuments(cbed)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DocumentsCell`"
                    />
                  </td>
                  <!-- Документы -->
                  <td class="center">
                    <img
                      src="@/assets/img/link.jpg"
                      @click="openDescription(cbed.description)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NoteImage`"
                    />
                  </td>
                  <!-- Примечание -->
                </tr>
              </tbody>
            </table>

            <h3 data-testid="ModalAddWaybill-DetailsTable-Heading">Детали</h3>
            <table data-testid="ModalAddWaybill-DetailsTable-Table">
              <thead data-testid="ModalAddWaybill-DetailsTable-TableHead">
                <tr
                  class="th_black"
                  data-testid="ModalAddWaybill-DetailsTable-FirstHeaderRow"
                >
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-NumberColumn"
                  >
                    №
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-ImageColumn"
                  >
                    Изображение
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-DesignationColumn"
                  >
                    Обозначение
                  </th>
                  <th
                    rowspan="2"
                    style="width: 200px"
                    data-testid="ModalAddWaybill-DetailsTable-NameColumn"
                  >
                    Наименование
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-QuantityPerUnitColumn"
                  >
                    Кол-во на ед.
                  </th>
                  <th
                    rowspan="2"
                    class="th_showZagParam"
                    @click="state.showZagParam = !state.showZagParam"
                    data-testid="ModalAddWaybill-DetailsTable-ZagParamColumn"
                  >
                    <p
                      v-if="state.showZagParam"
                      data-testid="ModalAddWaybill-DetailsTable-ZagParamText"
                    >
                      Параметры Заготовки
                    </p>
                    <p
                      v-else
                      class="showZagParam tooltip"
                      data-testid="ModalAddWaybill-DetailsTable-ZagParamTooltip"
                    >
                      <span
                        class="tooltiptext"
                        data-testid="ModalAddWaybill-DetailsTable-ZagParamTooltipText"
                        >Показать параметры Заготовки</span
                      >
                    </p>
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-MaterialColumn"
                  >
                    Материал
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-NeedColumn"
                  >
                    Потребность
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-DeficitColumn"
                  >
                    Дефицит по комплектации
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-ScladNeedColumn"
                  >
                    Общая потребность на склад
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-TotalDeficitColumn"
                  >
                    Общий дефицит
                  </th>
                  <th
                    colspan="4"
                    data-testid="ModalAddWaybill-DetailsTable-OnScladColumns"
                  >
                    На складе
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-StatusColumn"
                  >
                    Статус <br />(со склада, деф. деталей)
                  </th>
                  <th
                    colspan="4"
                    data-testid="ModalAddWaybill-DetailsTable-MetalworkColumns"
                  >
                    Металлообработка
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-DocumentsColumn"
                  >
                    Документы
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-DetailsTable-NoteColumn"
                  >
                    Примечание
                  </th>
                </tr>
                <tr data-testid="ModalAddWaybill-DetailsTable-SecondHeaderRow">
                  <th
                    data-testid="ModalAddWaybill-DetailsTable-FreeQuantityColumn"
                  >
                    Свободное кол-во
                  </th>
                  <th data-testid="ModalAddWaybill-DetailsTable-QuantityColumn">
                    Кол-во
                  </th>
                  <th data-testid="ModalAddWaybill-DetailsTable-InKitsColumn">
                    В наборах
                  </th>
                  <th data-testid="ModalAddWaybill-DetailsTable-LocationColumn">
                    Место
                  </th>
                  <th data-testid="ModalAddWaybill-DetailsTable-OrderedColumn">
                    Заказано
                  </th>
                  <th
                    data-testid="ModalAddWaybill-DetailsTable-OperationsColumn"
                  >
                    Операции
                  </th>
                  <th
                    data-testid="ModalAddWaybill-DetailsTable-CompletionPercentageColumn"
                  >
                    Готовность в %
                  </th>
                  <th data-testid="ModalAddWaybill-DetailsTable-OrdersColumn">
                    Заказы
                  </th>
                </tr>
              </thead>

              <tbody data-testid="ModalAddWaybill-DetailsTable-TableBody">
                <!-- Примечание -->
                <tr
                  v-for="(det, inx) of state.detal"
                  :key="det"
                  class="td-row"
                  :data-testid="`ModalAddWaybill-DetailsTable-TableRow-${det.id}`"
                >
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NumberCell`"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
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
                  </td>
                  <td
                    class="center"
                    npo-copy
                    @click.stop="openDetal(det)"
                    npo-copy-content
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DesignationCell`"
                  >
                    {{ det.designation }}
                  </td>
                  <td
                    class="center"
                    @click.stop="openDetal(det)"
                    npo-copy
                    npo-copy-content
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NameCell`"
                  >
                    {{ det.name }}
                    <DiscontinuedIcon v-if="det.discontinued" />
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-QuantityPerUnitCell`"
                  >
                    {{ det.kolForIzd }}
                  </td>
                  <!-- Кол-во на ед. -->
                  <td
                    class="center"
                    v-if="state.showZagParam"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ZagParamCell`"
                  >
                    <TableZag
                      :characteristics="det?.workpiece_characterization"
                      data-testid="ModalAddWaybill-DetailsTable-RowZagParamTable"
                    />
                  </td>
                  <td
                    v-else
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ZagParamEmptyCell`"
                  ></td>
                  <!-- Параметры Заготовки -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-MaterialCell`"
                  >
                    {{ det.material || 'Нет заготовки' }}
                  </td>
                  <!-- Материал -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NeedCell`"
                  >
                    {{ det.kolForIzd * state.myCount }}
                  </td>
                  <!-- Потребность -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DeficitCell`"
                  >
                    {{
                      returnDeficit(
                        det.kolForIzd * state.myCount,
                        moreMinusNum(det.quantity - det.in_kit)
                      )
                    }}
                  </td>
                  <!-- Дефицит = Кол-во - потребность -->
                  <td
                    class="center"
                    @click="openNeedsShipmentsToSclad(det, 'detal')"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ScladNeedCell`"
                  >
                    <a
                      class="href"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ScladNeedLink`"
                      >{{ det.deficit_by_sclad }}</a
                    >
                  </td>
                  <!-- Общая потребность на склад -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-TotalDeficitCell`"
                  >
                    {{ det.deficit }}
                  </td>
                  <!-- Дефицит = Кол-во - потребность -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-FreeQuantityCell`"
                  >
                    {{ moreMinusNum(det.quantity - det.in_kit) }}
                  </td>
                  <!-- Свободное кол-во -->
                  <td
                    class="center href"
                    @click="
                      () => {
                        openRevisionPage(det.id, ActionEntityTypes.detal);
                      }
                    "
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-QuantityCell`"
                  >
                    {{ det.quantity }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-InKitsCell`"
                  >
                    <router-link
                      :to="{
                        name: 'complect-kit',
                        params: {
                          assemblyId: 0,
                          childId: det.id,
                          childType: Neo4jEntityTypes.detal
                        }
                      }"
                      target="_blank"
                      data-testid="ModalAddWaybill-WaybillDetails-InKitsCell-Link"
                    >
                      <span class="href">{{ det.in_kit }} </span>
                    </router-link>
                  </td>
                  <!-- В наборах -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-LocationCell`"
                  >
                    {{ '-' }}
                  </td>
                  <!-- Место -->
                  <td
                    :class="
                      det.production_ordered
                        ? 'success_operation center'
                        : 'work_operation center'
                    "
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-StatusCell`"
                  >
                    {{ det.production_ordered ? trueStatus() : falseStatus() }}
                  </td>
                  <!-- Статус со склада -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-OrderedCell`"
                  >
                    {{ det.production_ordered }}
                  </td>
                  <!-- Заказано -->
                  <td
                    class="center"
                    id="operation"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-OperationsCell`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="openOperationPathMetall(det)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-OperationsImage`"
                    />
                  </td>
                  <!-- Операции -->
                  <td
                    v-if="precentWorks(det.metaloworking) === '100%'"
                    :class="'success_operation tooltip center'"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-CompletionPercentageCell`"
                  >
                    <span> {{ precentWorks(det.metaloworking) }}</span>
                  </td>
                  <td
                    v-else
                    :class="'work_operation tooltip center'"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-CompletionPercentageCell`"
                  >
                    <span>
                      {{ precentWorks(det.metaloworking) }}
                    </span>
                  </td>
                  <!-- Готовность -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-OrdersCell`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="returnShipmentsDateModal(det, EntityTypes.detal)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-OrdersImage`"
                    />
                  </td>
                  <!-- Заказы -->
                  <td
                    class="center"
                    id="doc"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DocumentsCell`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="openDocuments(det)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DocumentsImage`"
                    />
                  </td>
                  <!-- Документы -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NoteCell`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="openDescription(det.description)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NoteImage`"
                    />
                  </td>
                  <!-- Примечание -->
                </tr>
              </tbody>
            </table>

            <h3 data-testid="ModalAddWaybill-PurchasedDetailsTable-Heading">
              Покупные детали
            </h3>

            <table data-testid="ModalAddWaybill-PurchasedDetailsTable-Table">
              <thead
                data-testid="ModalAddWaybill-PurchasedDetailsTable-TableHead"
              >
                <tr
                  class="th_black"
                  data-testid="ModalAddWaybill-PurchasedDetailsTable-FirstHeaderRow"
                >
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-NumberColumn"
                  >
                    №
                  </th>
                  <th
                    rowspan="2"
                    style="width: 200px"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-NameColumn"
                  >
                    Наименование
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-QuantityPerUnitColumn"
                  >
                    Кол-во на ед.
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-NeedColumn"
                  >
                    Потребность
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-DeficitColumn"
                  >
                    Дефицит по комплектации
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-ScladNeedColumn"
                  >
                    Общая потребность на склад
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-TotalDeficitColumn"
                  >
                    Общий дефицит
                  </th>
                  <th
                    colspan="2"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-OnScladColumns"
                  >
                    На складе
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-StatusColumn"
                  >
                    Статус <br />(со склада, деф. сборок)
                  </th>
                  <th
                    colspan="3"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-SupplierOrdersColumns"
                  >
                    Заказано у поставщиков
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-DocumentsColumn"
                  >
                    Документы
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-NoteColumn"
                  >
                    Примечание
                  </th>
                </tr>
                <tr
                  data-testid="ModalAddWaybill-PurchasedDetailsTable-SecondHeaderRow"
                >
                  <th
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-QuantityColumn"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-LocationColumn"
                  >
                    Место
                  </th>
                  <th
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-OrderedQuantityColumn"
                  >
                    Заказано кол-во
                  </th>
                  <th
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-PlannedArrivalDateColumn"
                  >
                    Дата планируемого прихода
                  </th>
                  <th
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-SupplierOrdersColumn"
                  >
                    Заказы поставщика
                  </th>
                </tr>
              </thead>
              <tbody
                data-testid="ModalAddWaybill-PurchasedDetailsTable-TableBody"
              >
                <tr
                  data-testid="ModalAddWaybill-PurchasedDetailsTable-HeaderRow"
                >
                  <th
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-HeaderQuantityColumn"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-HeaderLocationColumn"
                  >
                    Место
                  </th>
                  <th
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-HeaderOrderedQuantityColumn"
                  >
                    Заказано кол-во
                  </th>
                  <th
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-HeaderPlannedArrivalDateColumn"
                  >
                    Дата планируемого прихода
                  </th>
                  <th
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-HeaderSupplierOrdersColumn"
                  >
                    Заказы поставщика
                  </th>
                </tr>
                <tr
                  v-for="(mat, inx) of state.materialPok"
                  :key="mat"
                  class="td-row"
                  :data-testid="`ModalAddWaybill-PurchasedmatailsTable-TableRow-${mat.id}`"
                >
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NumberCell`"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
                    class="center"
                    npo-copy
                    npo-copy-content
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NameCell`"
                  >
                    {{ mat.name }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-QuantityPerUnitCell`"
                  >
                    {{ mat.kolForIzd }}
                  </td>
                  <!-- Кол-во на ед. -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NeedCell`"
                  >
                    {{ mat.kolForIzd * state.myCount }}
                  </td>
                  <!-- Потребность -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-DeficitCell`"
                  >
                    {{
                      returnDeficit(mat.kolForIzd * state.myCount, mat.quantity)
                    }}
                  </td>
                  <!-- Дефицит по комплектации -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-ScladNeedCell`"
                  >
                    {{ mat.shipments_kolvo }}
                  </td>
                  <!-- Общая  потребность на склад -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-TotalDeficitCell`"
                  >
                    {{ mat.deficit }}
                  </td>
                  <!-- Общий дефицит -->
                  <td
                    class="center href"
                    @click="
                      () => {
                        openRevisionPage(mat.id, ActionEntityTypes.material);
                      }
                    "
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-QuantityCell`"
                  >
                    {{ mat.quantity }}
                  </td>
                  <!-- Кол-во -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-LocationCell`"
                  >
                    {{ '-' }}
                  </td>
                  <td
                    :class="
                      mat.deliveries_kolvo
                        ? 'success_operation center'
                        : 'work_operation center'
                    "
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-StatusCell`"
                  >
                    {{ mat.deliveries_kolvo ? trueStatus() : falseStatus() }}
                  </td>
                  <!-- Статус -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-OrderedQuantityCell`"
                  >
                    {{ mat.deliveries_kolvo }}
                  </td>
                  <!-- Заказано у поставщиков -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-PlannedArrivalDateCell`"
                  >
                    {{ '-' }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-SupplierOrdersCell`"
                  >
                    {{ '' }}
                  </td>
                  <td
                    class="center"
                    id="doc"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-DocumentsCell`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="openDocuments(mat)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-DocumentsImage`"
                    />
                  </td>
                  <!-- Документы -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NoteCell`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="openDescription(mat?.description)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NoteImage`"
                    />
                  </td>
                  <!-- Примечание -->
                </tr>
              </tbody>
            </table>

            <h3 data-testid="ModalAddWaybill-MaterialsTable-Heading">
              Материалы
            </h3>

            <table data-testid="ModalAddWaybill-MaterialsTable-Table">
              <thead data-testid="ModalAddWaybill-MaterialsTable-TableHead">
                <tr
                  class="th_black"
                  data-testid="ModalAddWaybill-MaterialsTable-FirstHeaderRow"
                >
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-MaterialsTable-NumberColumn"
                  >
                    №
                  </th>
                  <th
                    rowspan="2"
                    style="width: 200px"
                    data-testid="ModalAddWaybill-MaterialsTable-NameColumn"
                  >
                    Наименование
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-MaterialsTable-QuantityPerUnitColumn"
                  >
                    Кол-во на ед.
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-MaterialsTable-NeedColumn"
                  >
                    Потребность
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-MaterialsTable-DeficitColumn"
                  >
                    Дефицит по комплектации
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-MaterialsTable-ScladNeedColumn"
                  >
                    Общая потребность на склад
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-MaterialsTable-TotalDeficitColumn"
                  >
                    Общий дефицит
                  </th>
                  <th
                    colspan="2"
                    data-testid="ModalAddWaybill-MaterialsTable-OnScladColumns"
                  >
                    На складе
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-MaterialsTable-StatusColumn"
                  >
                    Статус <br />(со склада, деф. сборок)
                  </th>
                  <th
                    colspan="3"
                    data-testid="ModalAddWaybill-MaterialsTable-SupplierOrdersColumns"
                  >
                    Заказано у поставщиков
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-MaterialsTable-DocumentsColumn"
                  >
                    Документы
                  </th>
                  <th
                    rowspan="2"
                    data-testid="ModalAddWaybill-MaterialsTable-NoteColumn"
                  >
                    Примечание
                  </th>
                </tr>
                <tr
                  data-testid="ModalAddWaybill-MaterialsTable-SecondHeaderRow"
                >
                  <th
                    data-testid="ModalAddWaybill-MaterialsTable-QuantityColumn"
                  >
                    Кол-во
                  </th>
                  <th
                    data-testid="ModalAddWaybill-MaterialsTable-LocationColumn"
                  >
                    Место
                  </th>
                  <th
                    data-testid="ModalAddWaybill-MaterialsTable-OrderedQuantityColumn"
                  >
                    Заказано кол-во
                  </th>
                  <th
                    data-testid="ModalAddWaybill-MaterialsTable-PlannedArrivalDateColumn"
                  >
                    Дата планируемого прихода
                  </th>
                  <th
                    data-testid="ModalAddWaybill-MaterialsTable-SupplierOrdersColumn"
                  >
                    Заказы поставщика
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalAddWaybill-MaterialsTable-TableBody">
                <tr
                  v-for="(mat, inx) of state.material"
                  :key="mat"
                  class="td-row"
                  :data-testid="`ModalAddWaybill-MaterialsTable-TableRow-${mat.id}`"
                >
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NumberCell`"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
                    class="center"
                    npo-copy
                    npo-copy-content
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NameCell`"
                  >
                    {{ mat.name }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-QuantityPerUnitCell`"
                  >
                    {{ mat.kolForIzd }}
                  </td>
                  <!-- Кол-во на ед. -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NeedCell`"
                  >
                    {{ mat.kolForIzd * state.myCount }}
                  </td>
                  <!-- Потребность -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-DeficitCell`"
                  >
                    {{ morePlusNums(mat.quantity - mat.shipments_kolvo) }}
                  </td>
                  <!-- Дефицит по комплектации -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-ScladNeedCell`"
                  >
                    {{ mat.shipments_kolvo }}
                  </td>
                  <!-- Общая потребность на склад -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-TotalDeficitCell`"
                  >
                    {{ mat.deficit }}
                  </td>
                  <!-- Общий дефицит -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-QuantityCell`"
                  >
                    {{ mat.quantity }}
                  </td>
                  <!-- Кол-во -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-LocationCell`"
                  >
                    {{ '-' }}
                  </td>
                  <td
                    :class="
                      mat.deliveries_kolvo
                        ? 'success_operation center'
                        : 'work_operation center'
                    "
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-StatusCell`"
                  >
                    {{ mat.deliveries_kolvo ? trueStatus() : falseStatus() }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-OrderedQuantityCell`"
                  >
                    {{ mat.deliveries_kolvo }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-PlannedArrivalDateCell`"
                  >
                    {{ '-' }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-SupplierOrdersCell`"
                  >
                    {{ '' }}
                  </td>
                  <td
                    class="center"
                    id="doc"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-DocumentsCell`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="openDocuments(mat)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-DocumentsImage`"
                    />
                  </td>
                  <!-- Документы -->
                  <td
                    class="center"
                    :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NoteCell`"
                  >
                    <img
                      src="@/assets/img/link.jpg"
                      @click="openDescription(mat?.description)"
                      class="link_img"
                      atl="Показать"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NoteImage`"
                    />
                  </td>
                  <!-- Примечание -->
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <MiniLoader
          v-else
          data-testid="ModalAddWaybill-ControlButtons-MiniLoader"
        />
        <div
          v-if="!state.miniLoader"
          class="container__out-btn-control"
          data-testid="ModalAddWaybill-ControlButtons-Container"
        >
          <div
            id="btnelement"
            class="btn-control out-btn-control wh_70p"
            v-if="props.type_open != 'see'"
            data-testid="ModalAddWaybill-ControlButtons-ButtonContainer"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF('unmount');
                }
              "
              data-testid="ModalAddWaybill-ControlButtons-CancelButton"
            >
              Отменить
            </button>
            <button
              class="btn-status"
              @click="initFetch"
              data-testid="ModalAddWaybill-ControlButtons-ActualizeButton"
            >
              Актуализировать
            </button>
            <button
              class="btn-status btn-black"
              @click="printInit()"
              data-testid="ModalAddWaybill-ControlButtons-PrintButton"
            >
              Вывести на печать
            </button>
            <button
              v-if="state.hasAcess"
              class="btn-status btn-black"
              @click="createWaybill"
              data-testid="ModalAddWaybill-ControlButtons-CreateIncomeButton"
            >
              Создать приход
            </button>
            <div
              v-if="state.hasAcess"
              data-testid="ModalAddWaybill-ControlButtons-AccessDiv"
            >
              <p
                v-if="state.myCount <= 0"
                style="
                  color: red;
                  font-weight: bold;
                  font-size: 14px;
                  width: 350px;
                "
                data-testid="ModalAddWaybill-ControlButtons-ZeroSetWarning"
              >
                Вы не можете скомплектовать 0 наборов
              </p>
              <button
                class="btn-status btn-black"
                @click="createComplectKit()"
                v-else-if="state.isCanCompletations"
                data-testid="ModalAddWaybill-ControlButtons-CompleteSetButton"
              >
                Скомплектовать в набор
              </button>
              <p
                v-else
                style="
                  color: red;
                  font-weight: bold;
                  font-size: 14px;
                  width: 350px;
                "
                data-testid="ModalAddWaybill-ControlButtons-IncompleteSetWarning"
              >
                Вы не можете скомплектовать набор из-за недостатка комплектующих
              </p>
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
      :metaloworkingId="state.metalProps.id"
      :open="Boolean(state.metalProps)"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOperationPathMetaloworking${state.metalProps.id}`"
      @unmount-close="unmountOperationPathMo"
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
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalDescription
      :open="state.modalDescription"
      :parametrs="state.description"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalDescription`"
      @close="state.modalDescription = false"
    />
    <ModalDetal
      v-if="state.parametrsDetal"
      :key="state.detalModalKey"
      :id="state.parametrsDetal"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalDetal${state.parametrsDetal}`"
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :open="state.isShowCbedModal"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalCbed${state.parametrsCbed}`"
      @unmount="unmountCloseModal"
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
    <ModalAddWaybill
      v-if="state.selected_assembly?.id"
      :key="state.keyAddWaybill"
      :type_open="props.type_open"
      :assemblyId="state.selected_assembly?.id"
      @unmount="
        async () => {
          state.loader = true;
          await initFetch();
          state.loader = false;
        }
      "
      :data-testid="`ModalAddWaybill-ControlButtons-ModalAddWaybill${state.selected_assembly?.id}`"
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

    <ModalHistoryAction
      v-if="state.actionModalKey"
      :key="state.actionModalKey"
      :open="Boolean(state.actionModalKey)"
      :type="ActionEntityTypes.ass"
      :entity-id="state.ass.id"
      :name="`${state.ass?.cbed?.name ? '\n Наименование: ' + state.ass?.cbed?.name : ''} ${state.ass?.cbed?.designation ? '\n Обозначение: ' + state.ass?.cbed?.designation : ''} `"
      data-testid="ModalAddWaybill-modalHistoryAction"
    />
  </div>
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
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { useModal } from '@/extensions/use-modal';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import { useAuthStore } from '@/stores/auth';
import { useCompanyStore } from '@/stores/company';
import { useAssembleStore } from '@/stores/assemble';
import { useStockOrderStore } from '@/stores/stock-order';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IModalAddWaybillProps } from '@/components/Sclad/Complect/interfaces/interfaces';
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
  AssembleIzdEnum,
  Neo4jEntityTypes
} from '@sep-erp-server/zod-shared';
import { useScladStore } from '@/stores/sclad';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { useRouter } from 'vue-router';

const stockOrderStore = useStockOrderStore();
const companyStore = useCompanyStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const scladStore = useScladStore();
const metalWorkingStore = useMetalworkingStore();
const router = useRouter();

const props = withDefaults(defineProps<IModalAddWaybillProps>(), {
  type_open: 'see'
});
const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  ass: null,
  actionModalKey: null,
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

  keyWhenModalGenerateFileOpen: random(1, 999),
  itemFiles: [],

  description: null,
  modalDescription: false,

  myCount: 0,

  miniLoader: false,

  parametrsCbed: null,
  isShowCbedModal: false,
  parametrsDetal: null,
  detalModalKey: random(1, 999),

  isShowShipmentModal: false,
  shipmentsId: null,

  selectWorkerId: null,
  isShowWorkerModal: false,

  isAllKompillet: false,

  keyAddWaybill: null,
  selected_assembly: null,
  isCanCompletations: true,
  activeShipmentId: null,
  keyComing: null,
  modalNeedShipKey: 0,
  selectIzd: null,
  typeSelectIzd: null,
  parametrs: null,
  hasShipmentsIds: [],
  shipmentsList: [],
  avaPath: '',
  setToScladKits: false,
  isWatchCount: true,
  showZagParam: false,
  allBuyer: computed(() => companyStore.allCompanies),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),

  actualScladShips: 0
});
const { sortedShipmentsAndWorkings, counAllKolvoIzd } =
  useShipmentsForIzd(state);

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
};

watch(
  () => state.myCount,
  async newVal => {
    const maxMeKol = moreMinusNum(state.actualScladShips - state.ass.collected);
    if (state.isWatchCount) {
      state.isWatchCount = false;
      if (newVal > maxMeKol) {
        state.myCount = maxMeKol;
        showMessage(
          '',
          'Скомплектованных наборов не может быть больше заказанных + скомплектованных наборов',
          'w'
        );
      } else if (newVal < 1) {
        state.myCount = 1;
        showMessage(
          '',
          'Скомплектованных наборов не может быть меньше единицы',
          'w'
        );
      }
      await nextTick();
      state.isWatchCount = true;

      state.isAllKompillet = true;

      state.miniLoader = true;
      watchCountsForComplit();
      setTimeout(() => (state.miniLoader = false), 1000);
    }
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
    state.ass?.type_izd === AssembleIzdEnum.cbed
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
  state.isAllKompillet = false;
  return 'Не заказано';
};

const historyAction = () => {
  state.actionModalKey = random(1, 888);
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

const openDocuments = work => {
  if (!work) return showMessage('', 'Документов нет', 'w');

  if (work.documents && work.documents.length) {
    state.keyWhenModalGenerateFileOpen = random(1, 999);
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
  if (!state.hasShipmentsIds.length && !state.setToScladKits)
    return showMessage('', 'Выберите заказ', 'w');

  state.loader = true;
  const res = await assembleStore.fetchCreateAssembleKit({
    kolvoCollected: state.myCount,
    assembleId: state.ass.id,
    actionSendlerId: 0,
    shipmentsIds: state.hasShipmentsIds,
    listCbed: compressJson(JSON.stringify(state.initListCbed)),
    listDetal: compressJson(JSON.stringify(state.initListDetal))
  });
  state.loader = false;

  if (res) showMessage('', 'Собрано!', 's');

  return destroyModalF('unmount');
};

const openDetal = det => {
  if (!det?.id) return false;

  state.parametrsDetal = det.id;
  state.detalModalKey = random(1, 999);
};

/**
 *  typeOpen = 'information' | 'waybill'
 */
const openCbed = (cbed, typeOpen = 'information') => {
  if (!cbed?.id)
    return showMessage('', 'Не удалось открыть модальное окно', 'w');

  if (typeOpen == 'information') {
    state.parametrsCbed = cbed.id;
    state.isShowCbedModal = true;
  } else if (cbed?.assemble) {
    state.selected_assembly = cbed.assemble;
    state.selected_assembly.cbed = cbed;
    state.selected_assembly.type_izd = AssembleIzdEnum.cbed;

    state.keyAddWaybill = random(1, 999);
  } else return showMessage('', 'Сборка не отправлена в производство', 'w');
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

const createWaybill = () => {
  state.keyComing = random(1, 999);
};

const addShipments = item => {
  if (item === null) {
    state.activeShipmentId = null;
    state.setToScladKits = true;
    state.hasShipmentsIds = [];
    return;
  }

  state.setToScladKits = false;

  if (state.hasShipmentsIds.includes(item?.id)) {
    state.hasShipmentsIds = state.hasShipmentsIds.filter(el => el != item.id);

    return;
  }
  state.activeShipmentId = item.id;
  state.hasShipmentsIds.push(item.id);
};

const initFetch = async () => {
  if (!props.type_open || !props.assemblyId) {
    showMessage('', 'Произошла проблема при передачи данных', 'i');
    return destroyModalF('unmount');
  }

  state.allKolvo = 0;
  state.allKolvoSclad = 0;
  state.allKolvoLeftToDo = 0;
  state.stockOrders = [];
  state.shipmentsList = [];

  state.loader = true;
  state.ass = await assembleStore.fetchAssembleWaybil(props.assemblyId);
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

  await companyStore.fetchAllCompaniesPagination({
    filterByTypes: [EnumCompanyType.buyer]
  });

  state.actualScladShips = moreMinusNum(
    state.ass.kolvo_shipments - state.ass.kolvo_create
  );

  state.myCount = moreMinusNum(state.actualScladShips - state.ass.collected);

  if (state.myCount <= 0) return destroyModalF('unmount');

  watchCountsForComplit();
};

onMounted(async () => {
  await initFetch();
});
</script>

<style scoped>
#btnelement {
  align-items: center;
}
.fix_height {
  height: fit-content;
}
.header_waybill {
  display: flex;
}
.header_waybill > div {
  height: fit-content;
}
.header_waybill img {
  max-width: 100%;
  max-height: 100%;
  margin-left: 15%;
}
.header_waybill > div:last-child {
  width: 30%;
  max-height: 600px;
  display: flex;
  justify-content: center;
  margin-left: 20px;
}
.header_waybill > div:first-child {
  width: 60%;
}
.img_preload {
  width: 120px;
  height: 120px;
}
th {
  font-size: 14px;
}
.out-btn-control {
  margin-top: 100px;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 90vw;
}
.left-block-modal {
  width: 10vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}

@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 90vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 10vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 10vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 90vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
