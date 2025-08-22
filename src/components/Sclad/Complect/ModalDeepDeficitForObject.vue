<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF()"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens" id="print_body_deep_deficit">
        <div v-if="state.izdel">
          <h3 data-testid="ModalDeepDeficitForObject-Heading">
            Полный дефицит на комплектацию
            {{
              props.assembly?.type_izd === ActionEntityTypes.cbed
                ? 'Сборки'
                : 'Изделия'
            }}
          </h3>

          <div
            class="header-izd-block"
            data-testid="ModalDeepDeficitForObject-Header"
          >
            <table
              class="fix_height"
              data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-Table"
            >
              <thead
                data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-TableHead"
              >
                <tr
                  data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-TableHeaderRow"
                >
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-ImageColumn"
                  >
                    Изображение
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-DesignationColumn"
                  >
                    Обозначение сборки
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-NameColumn"
                  >
                    Наименование сборки
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-UrgencyDateColumn"
                  >
                    Дата по срочности
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-PlannedShipmentDateColumn"
                  >
                    Дата план. отгрузки
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-RequiredQuantityColumn"
                  >
                    Необходимое кол-во <br />
                  </th>
                </tr>
              </thead>
              <tbody
                data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-TableBody"
              >
                <tr
                  data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-TableRow"
                >
                  <td
                    class="td_img"
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-ImageCell"
                  >
                    <img
                      v-if="state.ava"
                      :src="state.ava"
                      alt="Изображение"
                      data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-Image"
                    />
                    <img
                      v-else
                      src="@/assets/img/not_fount_img.jpg"
                      alt="Изображение отсутствует"
                      data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-DefaultImage"
                    />
                  </td>
                  <td
                    class="center"
                    npo-copy
                    npo-copy-content
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-DesignationCell"
                  >
                    {{ state.izdel?.designation }}
                  </td>
                  <td
                    class="center"
                    npo-copy
                    npo-copy-content
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-NameCell"
                  >
                    {{ state.izdel?.name }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-UrgencyDateCell"
                  >
                    {{
                      dateToFormat(props.assembly?.shipment?.date_by_urgency)
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-PlannedShipmentDateCell"
                  >
                    {{ dateToFormat(props.assembly?.shipment?.date_shipments) }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalDeepDeficitForObject-AssemblyDetailsTable-RequiredQuantityCell"
                  >
                    {{ leftToDoIzd() }}
                  </td>
                </tr>
              </tbody>
            </table>
            <table
              data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-Table"
            >
              <thead
                data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-FirstHeader"
              >
                <tr
                  data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-HeaderRow"
                >
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-OrderNumberColumn"
                  >
                    № Заказа
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-UrgencyDateColumn"
                  >
                    Дата по срочности
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-PlannedShipmentDateColumn"
                  >
                    Дата план. отгрузки
                  </th>
                  <th
                    class="th_black"
                    style="width: 200px"
                    data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-CustomerColumn"
                  >
                    Заказчик
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-QuantityColumn"
                  >
                    Кол-во
                  </th>
                </tr>
              </thead>
              <tbody
                data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-ShipmentsBody"
              >
                <tr
                  v-for="item of state.shipmentsList"
                  :key="item.id"
                  class="td-row"
                  :data-testid="`ModalDeepDeficitForObject-ShipmentsSummaryTable-TableRow-${item.id}`"
                >
                  <td
                    class="center"
                    @click="openShipments(item.id)"
                    :data-testid="`ModalDeepDeficitForObject-ShipmentsSummaryTable-Row${item.id}-OrderNumberCell`"
                  >
                    {{ item.number_order }}
                  </td>
                  <td
                    class="center"
                    @click="openShipments(item.id)"
                    :data-testid="`ModalDeepDeficitForObject-ShipmentsSummaryTable-Row${item.id}-UrgencyDateCell`"
                  >
                    {{ dateToFormat(item?.date_by_urgency) }}
                  </td>
                  <td
                    class="center"
                    @click="openShipments(item.id)"
                    :data-testid="`ModalDeepDeficitForObject-ShipmentsSummaryTable-Row${item.id}-PlannedShipmentDateCell`"
                  >
                    {{ dateToFormat(item?.date_shipments) }}
                  </td>
                  <td
                    class="center"
                    @click="openShipments(item.id)"
                    :data-testid="`ModalDeepDeficitForObject-ShipmentsSummaryTable-Row${item.id}-CustomerCell`"
                  >
                    {{ getBuyer(item?.buyerId) }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalDeepDeficitForObject-ShipmentsSummaryTable-Row${item.id}-QuantityCell`"
                  >
                    {{ item.kolvoIzd }}
                  </td>
                </tr>
              </tbody>
              <thead
                data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-SecondHeader"
              >
                <tr
                  data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-TotalRow"
                >
                  <th
                    colspan="5"
                    data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-TotalLabel"
                  >
                    Всего: {{ state.allKolvo }}
                  </th>
                </tr>
                <tr
                  data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-StockOrdersHeadingRow"
                >
                  <th
                    colspan="5"
                    data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-StockOrdersLabel"
                  >
                    Заказы склада
                  </th>
                </tr>
              </thead>
              <tbody
                data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-StockOrdersBody"
              >
                <tr
                  v-for="item of state.stockOrders"
                  :key="item.id"
                  class="td-row"
                  @click="openScladShipments(item)"
                  :data-testid="`ModalDeepDeficitForObject-ShipmentsSummaryTable-StockOrderRow-${item.id}`"
                >
                  <td
                    class="center"
                    :data-testid="`ModalDeepDeficitForObject-ShipmentsSummaryTable-StockOrderRow${item.id}-OrderNumberCell`"
                  >
                    №{{ item?.stock_order?.number_order }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalDeepDeficitForObject-ShipmentsSummaryTable-StockOrderRow${item.id}-TypeCell`"
                    :colspan="3"
                  >
                    {{ 'Склад' }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalDeepDeficitForObject-ShipmentsSummaryTable-StockOrderRow${item.id}-QuantityCell`"
                  >
                    {{ item?.count_shipments }}
                  </td>
                </tr>
              </tbody>
              <thead
                data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-ThirdHeader"
              >
                <tr
                  data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-TotalScladRow"
                >
                  <th
                    colspan="5"
                    data-testid="ModalDeepDeficitForObject-ShipmentsSummaryTable-TotalScladLabel"
                  >
                    Всего: {{ state.allKolvoSclad }}
                  </th>
                </tr>
              </thead>
            </table>
          </div>

          <p
            style="font-size: 14px"
            data-testid="ModalDeepDeficitForObject-DeficitExplanation-AssemblyDeficitParagraph"
          >
            <span
              style="color: red; font-size: 20px"
              data-testid="ModalDeepDeficitForObject-DeficitExplanation-RedAsterisk"
              >*</span
            >
            Дефицит сборок = (Свободное кол-во + Собранные наборы) - Потребность
          </p>

          <p
            style="font-size: 14px"
            data-testid="ModalDeepDeficitForObject-DeficitExplanation-DetailsMaterialsDeficitParagraph"
          >
            <span
              style="color: red; font-size: 20px"
              data-testid="ModalDeepDeficitForObject-DeficitExplanation-RedAsterisk"
              >*</span
            >
            Дефицит деталей и материалов = (Свободное кол-во + Собранные
            наборы*кол-во на ед.) – Потребность
          </p>

          <h3
            data-testid="ModalDeepDeficitForObject-DeficitExplanation-KittingHeading"
          >
            Комплектация
          </h3>
          <table
            v-if="!state.loader"
            style="width: min-content"
            data-testid="ModalDeepDeficitForObject-Table"
          >
            <thead
              data-testid="ModalDeepDeficitForObject-FixedTableHeader-TableHead"
            >
              <tr
                class="fixed_table"
                data-testid="ModalDeepDeficitForObject-FixedTableHeader-FirstHeaderRow"
              >
                <th
                  class="th_black"
                  id="first_checkbox"
                  rowspan="2"
                  v-if="state.isPrintProcess"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-PrintCheckboxColumn"
                >
                  Выбрать для печати
                </th>
                <th
                  class="th_black"
                  colspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-BelongingColumn"
                >
                  Принадлежность
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-DesignationColumn"
                >
                  Обозначение
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-NameColumn"
                >
                  Наименование
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-UnitColumn"
                >
                  Ед.
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-QuantityPerUnitColumn"
                >
                  Кол-во на ед.
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-NeedColumn"
                >
                  Потребность
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-DeficitColumn"
                >
                  Дефицит по Комплектации
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-ParentSetsColumn"
                >
                  Собрано наборов родителя
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-ScladNeedColumn"
                >
                  Общая потребность на склад
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-TotalDeficitColumn"
                >
                  Общий дефицит
                </th>
                <th
                  class="th_black"
                  colspan="4"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-OnScladColumns"
                >
                  На складе
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-StatusColumn"
                >
                  Статус
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-OrderedColumn"
                >
                  Заказано
                </th>
                <th
                  class="th_black"
                  id="operation"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-OperationsColumn"
                >
                  Операции
                </th>
                <th
                  class="th_black"
                  rowspan="2"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-CompletionPercentageColumn"
                >
                  % Готовности
                </th>
              </tr>
              <tr
                class="fixed_table_30"
                data-testid="ModalDeepDeficitForObject-FixedTableHeader-SecondHeaderRow"
              >
                <th
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-BelongingNameColumn"
                >
                  Наименование
                </th>
                <th
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-BelongingDesignationColumn"
                >
                  Обозначение
                </th>
                <th
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-FreeQuantityColumn"
                >
                  Свободное кол-во
                </th>
                <th
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-QuantityColumn"
                >
                  Кол-во
                </th>
                <th
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-InKitsColumn"
                >
                  В наборах
                </th>
                <th
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-LocationColumn"
                >
                  Место
                </th>
              </tr>
            </thead>
            <tr
              v-if="state.izdel.cbs.length"
              data-testid="ModalDeepDeficitForObject-CBSTableRows-CBSHeaderRow"
            >
              <td
                colspan="19"
                class="center"
                data-testid="ModalDeepDeficitForObject-CBSTableRows-CBSHeaderCell"
              >
                <h3
                  data-testid="ModalDeepDeficitForObject-CBSTableRows-CBSHeading"
                >
                  Сборки
                </h3>
              </td>
            </tr>

            <tr
              v-for="item of state.izdel.cbs"
              :key="item?.id"
              class="td-row"
              :data-testid="`ModalDeepDeficitForObject-CBSTableRows-TableRow-${item.id}`"
            >
              <td
                v-if="state.isPrintProcess"
                id="first_checkbox"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-PrintCheckboxCell${item.id}`"
              >
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  :data-testid="`ModalDeepDeficitForObject-CBSTableRows-CheckboxContainer${item.id}`"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="e => isPrint(item, 'cbs')"
                    :data-testid="`ModalDeepDeficitForObject-CBSTableRows-Checkbox${item.id}`"
                  ></p>
                </div>
              </td>
              <td
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-ParentNameCell${item.id}`"
              >
                {{ item.parent_name }}
              </td>
              <td
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-ParentDesignationCell${item.id}`"
              >
                {{ item.parent_designation }}
              </td>
              <td
                class="hover"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-DesignationCell${item.id}`"
              >
                {{ item.designation }}
              </td>
              <td
                class="hover"
                @dblclick="setObject(item, ActionEntityTypes.cbed)"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-NameCell${item.id}`"
              >
                {{ item.name }}
              </td>
              <td
                class="center"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-UnitCell${item.id}`"
              >
                ШТ
              </td>
              <th
                class="center"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-QuantityPerUnitCell${item.id}`"
              >
                {{ item.count_to_obj }}
              </th>
              <!-- Кол-во на ед. -->
              <td
                class="center"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-NeedCell${item.id}`"
              >
                {{ item.count_to_needs }}
              </td>
              <!-- Потребность -->
              <td
                class="center"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-DeficitCell${item.id}`"
              >
                {{ getDeficit(item, ActionEntityTypes.cbed) }}
              </td>
              <!-- Дефицит по Комплектации -->
              <td
                class="center"
                v-if="item?.KOLVO_COLLECTED_PARENT"
                @click="openComplectInTab(item)"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-ParentSetsCell${item.id}`"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <td
                class="center"
                v-else
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-ParentSetsEmptyCell${item.id}`"
              >
                {{ item?.KOLVO_COLLECTED_PARENT || 0 }}
              </td>
              <!-- Собрано наборов родителя -->
              <td
                class="center href"
                @click="openNeedsShipmentsToSclad(item, ActionEntityTypes.cbed)"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-ScladNeedCell${item.id}`"
              >
                {{ commonNeeds(item) }}
              </td>
              <!-- Общая потребность на склад -->
              <td
                class="center"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-TotalDeficitCell${item.id}`"
              >
                {{ item.deficit }}
              </td>
              <!-- Общий дефицит -->
              <td
                class="center"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-FreeQuantityCell${item.id}`"
              >
                {{ freeQuantity(item) }}
              </td>
              <!-- Свободное Кол-во -->
              <td
                class="center href"
                @click="
                  () => {
                    openRevisionPage(item.id, ActionEntityTypes.cbed);
                  }
                "
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-QuantityCell${item.id}`"
              >
                {{ item.quantity }}
              </td>
              <!-- Кол-во -->
              <td
                class="center"
                @click="openKitsModal(item.id, ActionEntityTypes.cbed)"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-InKitsCell${item.id}`"
              >
                <span class="href"> {{ item?.in_kit }}</span>
              </td>
              <!-- В наборах -->
              <td
                class="center"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-LocationCell${item.id}`"
              >
                -
              </td>
              <td
                :class="
                  item?.production_ordered
                    ? 'success_operation center'
                    : 'work_operation center'
                "
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-StatusCell${item.id}`"
              >
                {{ item?.production_ordered ? trueStatus() : falseStatus() }}
              </td>
              <!-- Статус -->
              <td
                class="center"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-OrderedCell${item.id}`"
              >
                {{ item?.production_ordered }}
              </td>
              <!-- Заказано -->
              <td
                class="center"
                id="operation"
                :data-testid="`ModalDeepDeficitForObject-CBSTableRows-OperationsCell${item.id}`"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPathAssembly(item)"
                  class="link_img"
                  atl="Показать"
                  :data-testid="`ModalDeepDeficitForObject-CBSTableRows-OperationsImage${item.id}`"
                />
              </td>
              <!-- Операции -->
              <td class="center">
                {{ getPrecentDone(item, ActionEntityTypes.cbed) }}
              </td>
            </tr>
            <tr
              v-if="state.izdel.dets.length"
              data-testid="ModalDeepDeficitForObject-DetailsRows-DetsHeaderRow"
            >
              <td
                colspan="19"
                class="center"
                data-testid="ModalDeepDeficitForObject-DetailsRows-DetsHeaderCell"
              >
                <h3
                  data-testid="ModalDeepDeficitForObject-DetailsRows-DetsHeading"
                >
                  Детали
                </h3>
              </td>
            </tr>

            <tr
              v-for="item of state.izdel.dets"
              :key="item?.id"
              class="td-row"
              :data-testid="`ModalDeepDeficitForObject-DetailsRows-TableRow${item.id}`"
            >
              <td
                v-if="state.isPrintProcess"
                id="first_checkbox"
                data-testid="ModalDeepDeficitForObject-DetailsRows-PrintCheckboxCell"
              >
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-CheckboxContainer"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="e => isPrint(item, 'dets')"
                    data-testid="ModalDeepDeficitForObject-DetailsRows-Checkbox"
                  ></p>
                </div>
              </td>
              <td
                data-testid="ModalDeepDeficitForObject-DetailsRows-ParentNameCell"
              >
                {{ item.parent_name }}
              </td>
              <td
                data-testid="ModalDeepDeficitForObject-DetailsRows-ParentDesignationCell"
              >
                {{ item.parent_designation }}
              </td>
              <td
                data-testid="ModalDeepDeficitForObject-DetailsRows-DesignationCell"
              >
                {{ item.designation }}
              </td>
              <td
                class="hover"
                @dblclick="setObject(item, ActionEntityTypes.detal)"
                data-testid="ModalDeepDeficitForObject-DetailsRows-NameCell"
              >
                {{ item.name }}
              </td>
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-DetailsRows-UnitCell"
              >
                ШТ
              </td>
              <th
                class="center"
                data-testid="ModalDeepDeficitForObject-DetailsRows-QuantityPerUnitCell"
              >
                {{ item.count_to_obj }}
              </th>
              <!-- Кол-во на ед. -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-DetailsRows-NeedCell"
              >
                {{ item.count_to_needs }}
              </td>
              <!-- Потребность -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-DetailsRows-DeficitCell"
              >
                {{ getDeficit(item, ActionEntityTypes.detal) }}
              </td>
              <!-- Дефицит по Комплектации -->
              <td
                class="center"
                v-if="item?.KOLVO_COLLECTED_PARENT"
                @click="openComplectInTab(item)"
                data-testid="ModalDeepDeficitForObject-DetailsRows-ParentSetsCell"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th
                class="center"
                v-else
                data-testid="ModalDeepDeficitForObject-DetailsRows-ParentSetsEmptyCell"
              >
                {{ item?.KOLVO_COLLECTED_PARENT }}
              </th>
              <!-- Собрано наборов родителя -->
              <td
                class="center href"
                @click="
                  openNeedsShipmentsToSclad(item, ActionEntityTypes.detal)
                "
                data-testid="ModalDeepDeficitForObject-DetailsRows-ScladNeedCell"
              >
                {{ commonNeeds(item) }}
              </td>
              <!-- Общая потребность на склад -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-DetailsRows-TotalDeficitCell"
              >
                {{ item.deficit }}
              </td>
              <!-- Общий дефицит -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-DetailsRows-FreeQuantityCell"
              >
                {{ freeQuantity(item) }}
              </td>
              <!-- Свободное Кол-во -->
              <td
                class="center href"
                @click="
                  () => {
                    openRevisionPage(item.id, ActionEntityTypes.detal);
                  }
                "
                data-testid="ModalDeepDeficitForObject-DetailsRows-QuantityCell"
              >
                {{ item.quantity }}
              </td>
              <!-- Кол-во -->
              <td
                class="center"
                @click="openKitsModal(item.id, ActionEntityTypes.detal)"
                data-testid="ModalDeepDeficitForObject-DetailsRows-InKitsCell"
              >
                <span class="href"> {{ item?.in_kit }}</span>
              </td>
              <!-- В наборах -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-DetailsRows-LocationCell"
              >
                -
              </td>
              <td
                :class="
                  item?.production_ordered
                    ? 'success_operation center'
                    : 'work_operation center'
                "
                data-testid="ModalDeepDeficitForObject-DetailsRows-StatusCell"
              >
                {{ item?.production_ordered ? trueStatus() : falseStatus() }}
              </td>
              <!-- Статус -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-DetailsRows-OrderedCell"
              >
                {{ item?.production_ordered }}
              </td>
              <!-- Заказано -->
              <td
                class="center"
                id="operation"
                data-testid="ModalDeepDeficitForObject-DetailsRows-OperationsCell"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPathMetall(item)"
                  class="link_img"
                  atl="Показать"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-OperationsImage"
                />
              </td>
              <!-- Операции -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-DetailsRows-CompletionPercentageCell"
              >
                {{ getPrecentDone(item, ActionEntityTypes.detal) }}
              </td>
              <!-- % Готовности -->
            </tr>
            <tr
              v-if="state.izdel.pds.length"
              data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-PDSHeaderRow"
            >
              <td
                colspan="19"
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-PDSHeaderCell"
              >
                <h3
                  data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-PDSHeading"
                >
                  Покупные Детали
                </h3>
              </td>
            </tr>

            <tr
              v-for="item of state.izdel.pds"
              :key="item?.id"
              class="td-row"
              :data-testid="`ModalDeepDeficitForObject-PurchasedDetailsRows-TableRow-${item.id}`"
            >
              <td
                v-if="state.isPrintProcess"
                id="first_checkbox"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-PrintCheckboxCell"
              >
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-CheckboxContainer"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="e => isPrint(item, 'pds')"
                    data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-Checkbox"
                  ></p>
                </div>
              </td>
              <td
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-ParentNameCell"
              >
                {{ item.parent_name }}
              </td>
              <td
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-ParentDesignationCell"
              >
                {{ item.parent_designation }}
              </td>
              <td
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-DesignationCell"
              >
                {{ item.designation }}
              </td>
              <td
                class="hover"
                @dblclick="setObject(item, ActionEntityTypes.material)"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-NameCell"
              >
                {{ item.name }}
              </td>
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-UnitCell"
              >
                <span v-if="item.ez == 1"> шт</span>
                <span v-if="item.ez == 2"> л </span>
                <span v-if="item.ez == 3"> кг</span>
                <span v-if="item.ez == 4"> м </span>
                <span v-if="item.ez == 5"> м.куб</span>
              </td>
              <th
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-QuantityPerUnitCell"
              >
                {{ item.count_to_obj }}
              </th>
              <!-- Кол-во на ед. -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-NeedCell"
              >
                {{ item.count_to_needs }}
              </td>
              <!-- Потребность -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-DeficitCell"
              >
                {{ getDeficit(item, ActionEntityTypes.material) }}
              </td>
              <!-- Дефицит по Комплектации -->
              <td
                class="center"
                v-if="
                  item?.KOLVO_COLLECTED_PARENT &&
                  item.parent_type !== ActionEntityTypes.detal
                "
                @click="openComplectInTab(item)"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-ParentSetsCell"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th
                class="center"
                v-else
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-ParentSetsEmptyCell"
              >
                {{ item?.KOLVO_COLLECTED_PARENT }}
              </th>
              <!-- Собрано наборов родителя -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-ScladNeedCell"
              >
                {{ commonNeeds(item) }}
              </td>
              <!-- Общая потребность на склад -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-TotalDeficitCell"
              >
                {{ item.deficit }}
              </td>
              <!-- Общий дефицит -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-FreeQuantityCell"
              >
                {{ freeQuantity(item) }}
              </td>
              <!-- Свободное Кол-во -->
              <td
                class="center href"
                @click="
                  () => {
                    openRevisionPage(item.id, ActionEntityTypes.material);
                  }
                "
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-QuantityCell"
              >
                {{ item.quantity }}
              </td>
              <!-- Кол-во -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-InKitsCell"
              >
                {{ item?.in_kit }}
              </td>
              <!-- В наборах -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-LocationCell"
              >
                -
              </td>
              <td
                :class="
                  item?.deliveries_kolvo
                    ? 'success_operation center'
                    : 'work_operation center'
                "
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-StatusCell"
              >
                {{ item?.deliveries_kolvo ? trueStatus() : falseStatus() }}
              </td>
              <!-- Статус -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-OrderedCell"
              >
                {{ item?.deliveries_kolvo }}
              </td>
              <!-- Заказано -->
              <td
                class="center"
                id="operation"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-OperationsCell"
              >
                <!-- Операции (empty cell) -->
              </td>
              <!-- Операции -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-CompletionPercentageCell"
              >
                <!-- % Готовности (empty cell) -->
              </td>
              <!-- % Готовности -->
            </tr>

            <tr
              v-if="state.izdel.mats.length"
              data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MatsHeaderRow"
            >
              <td
                colspan="19"
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MatsHeaderCell"
              >
                <h3
                  data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MatsHeading"
                >
                  Материалы
                </h3>
              </td>
            </tr>

            <tr
              v-for="item of state.izdel.mats"
              :key="item?.id"
              class="td-row"
              :data-testid="`ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsTableRow-${item.id}`"
            >
              <td
                v-if="state.isPrintProcess"
                id="first_checkbox"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsPrintCheckboxCell"
              >
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsCheckboxContainer"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="e => isPrint(item, 'mats')"
                    data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsCheckbox"
                  ></p>
                </div>
              </td>
              <td
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsParentNameCell"
              >
                {{ item.parent_name }}
              </td>
              <td
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsParentDesignationCell"
              >
                {{ item.parent_designation }}
              </td>
              <td
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsDesignationCell"
              >
                {{ item.designation }}
              </td>
              <td
                class="hover"
                @dblclick="setObject(item, ActionEntityTypes.material)"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsNameCell"
              >
                {{ item.name }}
              </td>
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsUnitCell"
              >
                <span v-if="item.ez == 1"> шт</span>
                <span v-if="item.ez == 2"> л </span>
                <span v-if="item.ez == 3"> кг</span>
                <span v-if="item.ez == 4"> м </span>
                <span v-if="item.ez == 5"> м.куб</span>
              </td>
              <th
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsQuantityPerUnitCell"
              >
                {{ item.count_to_obj }}
              </th>
              <!-- Кол-во на ед. -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsNeedCell"
              >
                {{ item.count_to_needs }}
              </td>
              <!-- Потребность -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsDeficitCell"
              >
                {{ getDeficit(item, ActionEntityTypes.material) }}
              </td>
              <!-- Дефицит по Комплектации -->
              <td
                class="center"
                v-if="
                  item?.KOLVO_COLLECTED_PARENT &&
                  item.parent_type !== ActionEntityTypes.detal
                "
                @click="openComplectInTab(item)"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsParentSetsCell"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th
                class="center"
                v-else
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsParentSetsEmptyCell"
              >
                {{ item?.KOLVO_COLLECTED_PARENT }}
              </th>
              <!-- Собрано наборов родителя -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsScladNeedCell"
              >
                {{ commonNeeds(item) }}
              </td>
              <!-- Общая потребность на склад -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsTotalDeficitCell"
              >
                {{ item.deficit }}
              </td>
              <!-- Общий дефицит -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsFreeQuantityCell"
              >
                {{ freeQuantity(item) }}
              </td>
              <!-- Свободное Кол-во -->
              <td
                class="center href"
                @click="
                  () => {
                    openRevisionPage(item.id, ActionEntityTypes.material);
                  }
                "
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsQuantityCell"
              >
                {{ item.quantity }}
              </td>
              <!-- Кол-во -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsInKitsCell"
              >
                {{ item?.in_kit }}
              </td>
              <!-- В наборах -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsLocationCell"
              >
                -
              </td>
              <td
                :class="
                  item?.deliveries_kolvo > 0
                    ? 'success_operation center'
                    : 'work_operation center'
                "
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsStatusCell"
              >
                {{ item?.deliveries_kolvo ? trueStatus() : falseStatus() }}
              </td>
              <!-- Статус -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsOrderedCell"
              >
                {{ item?.deliveries_kolvo }}
              </td>
              <!-- Заказано -->
              <td
                class="center"
                id="operation"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsOperationsCell"
              >
                <!-- Операции (empty cell) -->
              </td>
              <!-- Операции -->
              <td
                class="center"
                data-testid="ModalDeepDeficitForObject-PurchasedDetailsRows-MaterialsCompletionPercentageCell"
              >
                <!-- % Готовности (empty cell) -->
              </td>
              <!-- % Готовности -->
            </tr>
          </table>
        </div>

        <MiniLoader v-else />
        <div
          class="container__out-btn-control"
          data-testid="ModalDeepDeficitForObject-ControlButtonsSection-Container"
        >
          <div
            id="btnelement"
            class="btn-control out-btn-control wh_70p"
            data-testid="ModalDeepDeficitForObject-ControlButtonsSection-ButtonContainer"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalDeepDeficitForObject-ControlButtonsSection-CloseButton"
            >
              Закрыть
            </button>
            <button
              class="btn-status"
              @click="initFetch"
              data-testid="ModalDeepDeficitForObject-ControlButtonsSection-ActualizeButton"
            >
              Актуализировать
            </button>
            <button
              class="btn-status btn-black"
              @click="printConfiguration()"
              v-if="!state.isPrintProcess"
              data-testid="ModalDeepDeficitForObject-ControlButtonsSection-SelectForPrintButton"
            >
              Выбрать поля для печати
            </button>
            <button
              class="btn-status btn-black"
              @click="printConfiguration(true)"
              v-if="!state.isPrintProcess"
              data-testid="ModalDeepDeficitForObject-ControlButtonsSection-PrintDeficitsButton"
            >
              Печатать дефицитов
            </button>
            <button
              class="btn-status btn-black"
              v-if="state.isPrintProcess"
              @click="printInit()"
              data-testid="ModalDeepDeficitForObject-ControlButtonsSection-PrintButton"
            >
              Печать
            </button>
          </div>
        </div>
      </div>
    </div>

    <ModalDetal
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      :key="state.detalModalKey"
      :data-testid="`ModalDeepDeficitForObject-ControlButtonsSection-ModalDetal${state.parametrs_detal}`"
    />
    <ModalCbed
      v-if="state.parametrs_cbed"
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      :data-testid="`ModalDeepDeficitForObject-ControlButtonsSection-ModalCbed${state.parametrs_cbed}`"
    />
    <ModalNeedShipmentsToSclad
      :open="state.isShowBelongin"
      :id="state.selectIzd?.id"
      :access="state.hasAcess"
      :type="state.typeSelectIzd"
      :data-testid="`ModalDeepDeficitForObject-ControlButtonsSection-ModalNeedShipmentsToSclad${state.typeSelectIzd}`"
      @unmount-close="unmountCloseModal"
    />
    <ModalOperationPathMetaloworking
      @unmount="unmountOperationPathMetal"
      :metaloworkingId="state.metal_props.id"
      v-if="state.metal_props"
      :key="state.keyOperationPathMetall"
      :data-testid="`ModalDeepDeficitForObject-ControlButtonsSection-ModalOperationPathMetaloworking${state.keyOperationPathMetall}`"
    />
    <ModalOperationPath
      :open="state.isShowAssembleModal"
      :assembleId="state.assembly_props?.id"
      :key="state.isShowAssembleModal"
      :data-testid="`ModalDeepDeficitForObject-ControlButtonsSection-ModalOperationPath${state.assembly_props?.id}`"
      @unmount-save="unmountOperationPath"
      @unmount-close="unmountCloseModal"
    />
    <ModalShipments
      :open="state.isShowShipmentModal"
      :id-shipments="state.shipmentsId"
      :data-testid="`ModalDeepDeficitForObject-ControlButtonsSection-ModalShipments${state.shipmentsId}`"
      @unmount-close="unmountCloseModal"
    />
    <ModalWorker
      :stock-order-id="state.select_worker_id"
      :open="state.isShowWorkerModal"
      :acess="state.hasAcess"
      data-testid="ModalDeepDeficitForObject-ControlButtonsSection-ModalWorker"
      @unmount-close="unmountCloseModal"
    />
    <AssemblyKitByParent
      :entity-id="state.entityKitsModalId"
      :entity-type="state.entityKitsModalType"
      v-if="state.entityKitsModalId && state.entityKitsModalId"
      :key="state.kitsModalKey"
      :data-testid="`ModalDeepDeficitForObject-ControlButtonsSection-AssemblyKitByParent${state.entityKitsModalId}`"
    />
    <Loader
      v-if="state.loader"
      data-testid="ModalDeepDeficitForObject-ControlButtonsSection-Loader"
    />
  </div>
</template>

<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  moreMinusNum,
  lessPlusNum,
  dateToFormat,
  precentWorksAsOperation,
  IzdType,
  ActionEntityTypes,
  openInNewTab,
  EnumCompanyType
} from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { reactive, onMounted, computed } from 'vue';
import { useModal } from '@/extensions/use-modal';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useAssembleStore } from '@/stores/assemble';
import { useStockOrderStore } from '@/stores/stock-order';
import { IModalDeepDeficitForObjectProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import AssemblyKitByParent from '@/components/Assembly/AssemblyKitByParent';
import { useCompanyStore } from '@/stores/company';
import { useRouter } from 'vue-router';

const stockOrderStore = useStockOrderStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const authStore = useAuthStore();
const companyStore = useCompanyStore();
const metalWorkingStore = useMetalworkingStore();
const assembleStore = useAssembleStore();
const router = useRouter();

const props = withDefaults(defineProps<IModalDeepDeficitForObjectProps>(), {});
const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  izdel: null,
  loader: false,

  parametrs_detal: null,
  detalModalKey: null,
  parametrs_cbed: null,
  cbedModalKey: null,

  material_arr: {
    one: [],
    two: [],
    free: []
  },
  izd_cbed_arr: [],
  /**
   *  izd_detal_arr = [{
   *  kol: Number,
   *  entity: {name: String, designation: String, type: String, id: Number, entity: {...}},
   *  type: String,
   *  ava_path: String,
   *  CB: {ava_path: String, designation: String}
   * }]
   */
  izd_detal_arr: [],
  detals: [],

  selectIzd: null,
  isShowBelongin: false,
  typeSelectIzd: null,

  isPrintProcess: false,

  assembly_props: null,
  metal_props: null,
  keyOperationPathMetall: null,
  isShowAssembleModal: false,

  isShowShipmentModal: false,
  shipmentsId: null,

  select_worker_id: null,
  isShowWorkerModal: false,

  stockOrders: [],
  shipmentsList: [],

  allKolvo: 0,
  allKolvoSclad: 0,
  allKolvoLeftToDo: 0,
  allBuyer: computed(() => companyStore.allCompanies),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),
  ava: computed(() => {
    if (!props.assembly?.cbed?.ava_path) return false;

    const reuslt = PATH_TO_FILE_CDN + props.assembly?.cbed?.ava_path;
    return reuslt;
  }),

  entityKitsModalId: null,
  entityKitsModalType: null,
  kitsModalKey: null
});

const { sortedShipmentsAndWorkings, counAllKolvoIzd, ReturnCountIzdType } =
  useShipmentsForIzd(state);

const unmountOperationPath = (assemble: any): void =>
  assemble?.id && assembleStore.updateProcessAssemble(assemble);

const unmountOperationPathMetal = (metall: any): void =>
  metall?.id && metalWorkingStore.updateProcessMetallworking(metall);

const unmountCloseModal = (): void => {
  state.isShowWorkerModal = false;
  state.isShowShipmentModal = false;
  state.isShowAssembleModal = false;
  state.isShowBelongin = false;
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

const pushingComplect = async () => {
  const res = await assembleStore.fethcGetDeepDeficit({
    id: props.assembly.id,
    entityId: state.izdel.id,
    assembleType: props.assembly.type_izd
  });

  state.izdel.cbs = res.cbs;
  state.izdel.dets = res.dets;
  state.izdel.pds = res.pds;
  state.izdel.mats = res.mats;
};

const setObject = (entity: any, type: ActionEntityTypes): void => {
  if (!entity.id) return;

  if (type === ActionEntityTypes.detal) {
    state.parametrs_detal = entity?.id;
    state.detalModalKey = random(1, 999);
  }
  if (type === ActionEntityTypes.cbed) {
    state.parametrs_cbed = entity?.id;
    state.cbedModalKey = random(1, 999);
  }
};

const leftToDoIzd = (): number => {
  const leftToDesignation =
    props.assembly?.kolvo_shipments -
    props.assembly?.kolvo_create -
    props.assembly?.collected;

  return moreMinusNum(leftToDesignation);
};

const freeQuantity = ({ quantity, in_kit }): number =>
  moreMinusNum(quantity - in_kit);

const falseStatus = (): string => 'Не заказано';

const trueStatus = (): string => 'Заказано';

const commonNeeds = ({ deficit_by_sclad }): number => {
  if (deficit_by_sclad === undefined) return 0;
  return deficit_by_sclad > 0 ? deficit_by_sclad : -deficit_by_sclad;
};

const morePlusNums = (nums: number): number => lessPlusNum(nums);

const getDeficit = (item: any, type: ActionEntityTypes): number => {
  let partСount = freeQuantity(item) + (item?.KOLVO_COLLECTED_PARENT || 0);
  if (type !== ActionEntityTypes.cbed)
    partСount = partСount * item.count_to_obj;

  return morePlusNums(partСount - item.count_to_needs);
};

const printConfiguration = (onlyDeficits = false): void => {
  if (onlyDeficits) {
    state.izdel.cbs = state.izdel.cbs.filter(el =>
      getDeficit(el, ActionEntityTypes.cbed)
    );
    state.izdel.dets = state.izdel.dets.filter(el =>
      getDeficit(el, ActionEntityTypes.detal)
    );
    state.izdel.pds = state.izdel.pds.filter(el =>
      getDeficit(el, ActionEntityTypes.material)
    );
    state.izdel.mats = state.izdel.mats.filter(el =>
      getDeficit(el, ActionEntityTypes.material)
    );
  }

  state.isPrintProcess = true;
};

const printInit = async () => {
  print({
    printable: 'print_body_deep_deficit',
    style: 'td { color: red; }',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Полный дефицит на комплектацию',
    font_size: '10pt',
    maxWidth: '100%',
    ignoreElements: ['btnelement', 'first_checkbox', 'operation']
  } as any);

  state.isPrintProcess = false;

  state.loader = true;
  await pushingComplect();
  state.loader = false;
};

const isPrint = (entity: any, arrType: string): void => {
  state.izdel[arrType] = state.izdel[arrType].filter(el => el.id !== entity.id);
};

/**
 * @param izd Detal | Cbed | Material
 * @param type
 */
const openNeedsShipmentsToSclad = (izd: any, type: ActionEntityTypes): void => {
  state.selectIzd = izd;
  state.typeSelectIzd = type;
  state.isShowBelongin = true;
};

const openOperationPathAssembly = async (cbed: any): Promise<void> => {
  const { assemble } = cbed;

  if (!assemble) return showMessage('', 'СБ не отправлена на сборку', 'i');

  if (assemble?.cbed?.techProcesses)
    assemble.tech_process = assemble.cbed.techProcesses;

  state.assembly_props = assemble;
  state.isShowAssembleModal = true;
};

const openOperationPathMetall = async (detal: any): Promise<void> => {
  const { metaloworking } = detal;

  if (metaloworking)
    return showMessage('', 'Деталь не отправлена на сборку', 'i');

  if (metaloworking?.detal?.techProcesses)
    metaloworking.tech_process = metaloworking.detal.techProcesses;

  state.metal_props = metaloworking;
  state.keyOperationPathMetall = random(1, 999);
};

const openComplectInTab = async ({ parent_id, parent_type }) => {
  if (parent_type != IzdType.cbed && parent_type != IzdType.product)
    return showMessage('', 'Можно открыть только сборку или изделие', 'i');

  state.loader = true;
  const { assemble } =
    parent_type === IzdType.cbed
      ? await cbedStore.fetchIncludesCbed({
          id: parent_id,
          includes: ['assemble']
        })
      : await productStore.fetchIncludesProduct({
          id: parent_id,
          includes: ['assemble']
        });

  if (assemble?.length) {
    const assemblyId = assemble[0].id;
    const { href } = router.resolve({
      name: 'complect-kit',
      params: {
        id: assemblyId,
        childId: 'null',
        childType: 'null'
      }
    });
    openInNewTab(href);
  } else {
    showMessage('', 'Изделие не отправлено на сборку', 'i');
  }

  state.loader = false;
};

/**
 * Получаем % готовности
 */
const getPrecentDone = (item: any, type: ActionEntityTypes): string => {
  const scladIssue =
    type === ActionEntityTypes.cbed ? item.assemble : item.metaloworking;
  if (!scladIssue) return `0%`;

  const precentCreated = precentWorksAsOperation(scladIssue);
  return `${precentCreated}%`;
};

const openShipments = (_id: number): void => {
  state.isShowShipmentModal = true;
  state.shipmentsId = _id;
};

const getBuyer = (buyerId: number): string => {
  for (const item of state.allBuyer) {
    if (item.id === buyerId) return item?.name;
  }
};

const openScladShipments = work => {
  if (work?.id) return false;

  state.select_worker_id = work.id;
  state.isShowWorkerModal = true;
};

const initFetch = async () => {
  if (!props.assembly?.cbed) return destroyModalF('unmount');

  state.izdel = props.assembly.cbed;

  try {
    state.loader = true;
    await pushingComplect();
    await companyStore.fetchAllCompaniesPagination({
      /* eslint-disable-next-line no-undef */
      filterByTypes: [EnumCompanyType.buyer]
    });
    await stockOrderStore.fetchAllStockOrders();

    const { shipments } =
      props.assembly.type_izd === ActionEntityTypes.cbed
        ? await cbedStore.fetchIncludesCbed({
            includes: ['shipments'],
            id: state.izdel.id
          })
        : await productStore.fetchIncludesProduct({
            includes: ['shipments'],
            id: state.izdel.id
          });

    if (shipments) {
      for (const item of shipments) {
        if (props.assembly.type_izd === ActionEntityTypes.cbed)
          item.kol = ReturnCountIzdType(
            item,
            state.izdel,
            ActionEntityTypes.cbed
          );

        state.shipmentsList.push(item);
      }
    }

    const wokring = await stockOrderStore.fetchStockOrderByObject({
      entityId: state.izdel.id,
      typeObject: props.assembly.type_izd
    });

    state.loader = false;

    const izd = { izd: state.izdel, type: props.assembly.type_izd };
    counAllKolvoIzd(izd);
    sortedShipmentsAndWorkings(izd, wokring);
  } catch (err) {
    console.error(err);
  }

  state.loader = false;
};

const openKitsModal = (entityId: number, type: ActionEntityTypes): void => {
  state.entityKitsModalId = entityId;
  state.entityKitsModalType = type;
  state.kitsModalKey = random(1, 999);
};

onMounted(async () => {
  await initFetch();
});
</script>

<style scoped>
.td_img > img {
  width: 125px;
  height: 125px;
}

.header_block {
  display: flex;
  align-items: flex-start;
}

td > h3 {
  margin: 5px;
}

.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}

.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}

.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 80vw;
}

.left-block-modal {
  width: 20vw;
  animation: width-right 1s 1 ease;
}

.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}

.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}

.header-izd-block {
  display: flex;
}

@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 80vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 20vw;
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
    width: 20vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 80vw;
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
