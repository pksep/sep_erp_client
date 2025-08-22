<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyLocal()"
      data-testid="ModalDeepDeficitForObject-Modal-Destroy"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalDeepDeficitForObject-Modal-Right"
    >
      <div
        :style="hiddens"
        id="print_body"
        data-testid="ModalDeepDeficitForObject-Modal-Hiddens"
      >
        <div
          v-if="state.izdel"
          data-testid="ModalDeepDeficitForObject-Modal-Izdel"
        >
          <h3 data-testid="ModalDeepDeficitForObject-DeficitSummary-Heading">
            Краткий Дефицит на комплектацию
            {{
              state.assembly?.type_izd === IzdType.cbed ? 'Сборки' : 'Изделия'
            }}
            <button
              v-if="state.hasAcess"
              class="btn-small btn-add"
              @click="openDeepDeficit"
              data-testid="ModalDeepDeficitForObject-DeficitSummary-FullDeficitButton"
            >
              Сформировать полный дефицит на комплектацию
            </button>
          </h3>
          <div>
            <table class="fix_height">
              <thead
                data-testid="ModalDeepDeficitForObject-DeficitSummaryTableHeader-TableHead"
              >
                <tr
                  data-testid="ModalDeepDeficitForObject-DeficitSummaryTableHeader-HeaderRow"
                >
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableHeader-ImageColumn"
                  >
                    Изображение
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableHeader-DesignationColumn"
                  >
                    Обозначение сборки
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableHeader-NameColumn"
                  >
                    Наименование сборки
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableHeader-UrgencyDateColumn"
                  >
                    Дата по срочности
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableHeader-PlannedShipmentDateColumn"
                  >
                    Дата план. отгрузки
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableHeader-OrderedColumn"
                  >
                    Заказано
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableHeader-CollectedSetsColumn"
                  >
                    Собрано наборов
                  </th>
                  <th
                    class="th_black"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableHeader-RequiredQuantityColumn"
                  >
                    Необходимое кол-во <br />
                    наборов
                  </th>
                </tr>
              </thead>
              <tbody
                data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-TableBody"
              >
                <tr
                  data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-TableRow"
                >
                  <td
                    class="td_img"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-ImageCell"
                  >
                    <img
                      v-if="state.ava"
                      :src="state.ava"
                      alt="Изображение"
                      data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-Image"
                    />
                    <img
                      v-else
                      src="@/assets/img/not_fount_img.jpg"
                      alt="Изображение отсутствует"
                      data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-DefaultImage"
                    />
                  </td>
                  <td
                    class="center"
                    npo-copy
                    npo-copy-content
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-DesignationCell"
                  >
                    {{ state.izdel?.designation }}
                  </td>
                  <td
                    class="center"
                    npo-copy
                    npo-copy-content
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-NameCell"
                  >
                    {{ state.izdel?.name }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-UrgencyDateCell"
                  >
                    {{
                      dateToFormat(state.assembly?.shipment?.date_by_urgency)
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-PlannedShipmentDateCell"
                  >
                    {{ dateToFormat(state.assembly?.shipment?.date_shipments) }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-OrderedCell"
                  >
                    {{
                      moreMinusNum(
                        state.assembly?.kolvo_shipments -
                          state.assembly?.kolvo_create
                      )
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-CollectedSetsCell"
                  >
                    <router-link
                      :to="{
                        name: 'complect-kit',
                        params: {
                          assembly_id: state.assembly.id,
                          childId: 'null',
                          childType: 'null'
                        }
                      }"
                      target="_blank"
                      data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-CollectedSetsLink"
                    >
                      <strong class="href">{{
                        state.assembly?.collected
                      }}</strong>
                    </router-link>
                  </td>
                  <td
                    class="center"
                    data-testid="ModalDeepDeficitForObject-DeficitSummaryTableBody-RequiredQuantityCell"
                  >
                    {{ leftToDoIzd() }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>Комплектация</h3>

          <table v-if="!state.loader" style="width: 100%">
            <thead
              data-testid="ModalDeepDeficitForObject-FixedTableHeader-TableHead"
            >
              <tr
                class="fixed_table"
                data-testid="ModalDeepDeficitForObject-FixedTableHeader-FirstHeaderRow"
              >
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
                  ЕИ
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
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-OrderedOnProductionColumn"
                >
                  Заказано на производстве
                </th>
                <th
                  class="th_black"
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
                data-testid="ModalDeepDeficitForObject-FixedTableHeader-SecondHeaderRow"
              >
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
              <tr
                v-if="state.izdel.cbs.length"
                data-testid="ModalDeepDeficitForObject-FixedTableHeader-CBSHeaderRow"
              >
                <td
                  colspan="16"
                  class="center"
                  data-testid="ModalDeepDeficitForObject-FixedTableHeader-CBSHeaderCell"
                >
                  <h3
                    data-testid="ModalDeepDeficitForObject-FixedTableHeader-CBSHeading"
                  >
                    Сборки
                  </h3>
                </td>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item of state.izdel.cbs"
                :key="item?.id"
                class="td-row"
                :data-testid="`ModalDeepDeficitForObject-CBSRows-TableRow${item.id}`"
              >
                <td
                  class="hover"
                  @dblclick="openDefitObj(item, ActionEntityTypes.cbed, true)"
                  data-testid="ModalDeepDeficitForObject-CBSRows-DesignationCell"
                >
                  {{ item.designation }}
                </td>
                <td
                  class="hover"
                  @dblclick="setObject(item, ActionEntityTypes.cbed)"
                  data-testid="ModalDeepDeficitForObject-CBSRows-NameCell"
                >
                  {{ item.name }}
                </td>
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-CBSRows-UnitCell"
                >
                  ШТ
                </td>
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-CBSRows-QuantityPerUnitCell"
                >
                  {{ item.count_to_obj }}
                </td>
                <!-- Кол-во на ед. -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-CBSRows-NeedCell"
                >
                  {{ needs(item) }}
                </td>
                <!-- Потребность -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-CBSRows-DeficitCell"
                >
                  {{ getDeficit(item, ActionEntityTypes.cbed) }}
                </td>
                <!-- Дефицит по Комплектации -->
                <td
                  class="center href"
                  @click="
                    openNeedsShipmentsToSclad(item, ActionEntityTypes.cbed)
                  "
                  data-testid="ModalDeepDeficitForObject-CBSRows-ScladNeedCell"
                >
                  {{ commonNeeds(item) }}
                </td>
                <!-- Общая потребность на склад -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-CBSRows-TotalDeficitCell"
                >
                  {{ item.deficit }}
                </td>
                <!-- Общий дефицит -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-CBSRows-FreeQuantityCell"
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
                  data-testid="ModalDeepDeficitForObject-CBSRows-QuantityCell"
                >
                  {{ item.quantity }}
                </td>
                <!-- Кол-во -->
                <td
                  class="center"
                  @click="openKitsModal(item.id, ActionEntityTypes.cbed)"
                  data-testid="ModalDeepDeficitForObject-CBSRows-InKitsCell"
                >
                  <span class="href"> {{ item?.in_kit }}</span>
                </td>
                <!-- В наборах -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-CBSRows-LocationCell"
                >
                  -
                </td>
                <td
                  :class="
                    item?.production_ordered
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                  data-testid="ModalDeepDeficitForObject-CBSRows-StatusCell"
                >
                  {{ item?.production_ordered ? trueStatus() : falseStatus() }}
                </td>
                <!-- Статус -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-CBSRows-OrderedCell"
                >
                  {{ item?.production_ordered }}
                </td>
                <!-- Заказано -->
                <td
                  class="center"
                  id="operation"
                  data-testid="ModalDeepDeficitForObject-CBSRows-OperationsCell"
                >
                  <img
                    src="@/assets/img/link.jpg"
                    class="link_img"
                    @click="openOperationPathAssembly(item)"
                    atl="Показать"
                    data-testid="ModalDeepDeficitForObject-CBSRows-OperationsImage"
                  />
                </td>
                <!-- Операции -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-CBSRows-CompletionPercentageCell"
                >
                  {{ getPrecentDone(item, ActionEntityTypes.cbed) }}
                </td>
                <!-- % Готовности -->
              </tr>

              <tr
                v-if="state.izdel.dets.length"
                data-testid="ModalDeepDeficitForObject-DetailsRows-DetsHeaderRow"
              >
                <td
                  colspan="16"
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
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-QuantityPerUnitCell"
                >
                  {{ item.count_to_obj }}
                </td>
                <!-- Кол-во на ед. -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-NeedCell"
                >
                  {{ needs(item) }}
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
                data-testid="ModalDeepDeficitForObject-DetailsRows-PDSHeaderRow"
              >
                <td
                  colspan="16"
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PDSHeaderCell"
                >
                  <h3
                    data-testid="ModalDeepDeficitForObject-DetailsRows-PDSHeading"
                  >
                    Покупные Детали
                  </h3>
                </td>
              </tr>

              <tr
                v-for="item of state.izdel.pds"
                :key="item?.id"
                class="td-row"
                :data-testid="`ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsTableRow${item.id}`"
              >
                <td
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsDesignationCell"
                >
                  {{ item.designation }}
                </td>
                <td
                  class="hover"
                  @dblclick="setObject(item, 'pd')"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsNameCell"
                >
                  {{ item.name }}
                </td>
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsUnitCell"
                >
                  <span v-if="item.ez == 1"> шт</span>
                  <span v-if="item.ez == 2"> л </span>
                  <span v-if="item.ez == 3"> кг</span>
                  <span v-if="item.ez == 4"> м </span>
                  <span v-if="item.ez == 5"> м.куб</span>
                </td>
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsQuantityPerUnitCell"
                >
                  {{ item.count_to_obj }}
                </td>
                <!-- Кол-во на ед. -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsNeedCell"
                >
                  {{ needs(item) }}
                </td>
                <!-- Потребность -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsDeficitCell"
                >
                  {{ getDeficit(item, ActionEntityTypes.material) }}
                </td>
                <!-- Дефицит по Комплектации -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsScladNeedCell"
                >
                  {{ commonNeeds(item) }}
                </td>
                <!-- Общая потребность на склад -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsTotalDeficitCell"
                >
                  {{ item.deficit }}
                </td>
                <!-- Общий дефицит -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsFreeQuantityCell"
                >
                  {{ freeQuantity(item) }}
                </td>
                <!-- Свободное Кол-во -->
                <td
                  class="href center"
                  @click="
                    () => {
                      openRevisionPage(item.id, ActionEntityTypes.material);
                    }
                  "
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsQuantityCell"
                >
                  {{ item.quantity }}
                </td>
                <!-- Кол-во -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsDeficitCell"
                >
                  {{ getDeficit(item, ActionEntityTypes.material) }}
                </td>
                <!-- Дефицит -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsInKitsCell"
                >
                  {{ item?.in_kit }}
                </td>
                <!-- В наборах -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsLocationCell"
                >
                  -
                </td>
                <td
                  :class="
                    item?.deliveries_kolvo
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsStatusCell"
                >
                  {{ item?.deliveries_kolvo ? trueStatus() : falseStatus() }}
                </td>
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsOrderedCell"
                >
                  {{ item?.deliveries_kolvo }}
                </td>
                <!-- Заказано -->
                <td
                  class="center"
                  id="operation"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsOperationsCell"
                >
                  <!-- Операции (empty cell) -->
                </td>
                <!-- Операции -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-DetailsRows-PurchasedDetailsCompletionPercentageCell"
                >
                  <!-- % Готовности (empty cell) -->
                </td>
                <!-- % Готовности -->
              </tr>
              <tr
                v-if="state.izdel.mats.length"
                data-testid="ModalDeepDeficitForObject-MaterialsRows-MatsHeaderRow"
              >
                <td
                  colspan="16"
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-MatsHeaderCell"
                >
                  <h3
                    data-testid="ModalDeepDeficitForObject-MaterialsRows-MatsHeading"
                  >
                    Материалы
                  </h3>
                </td>
              </tr>

              <tr
                v-for="item of state.izdel.mats"
                :key="item?.id"
                class="td-row"
                :data-testid="`ModalDeepDeficitForObject-MaterialsRows-TableRow${item.id}`"
              >
                <td
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-DesignationCell"
                >
                  {{ item.designation }}
                </td>
                <td
                  class="hover"
                  @dblclick="setObject(item, 'mat')"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-NameCell"
                >
                  {{ item.name }}
                </td>
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-UnitCell"
                >
                  <span v-if="item.ez == 1"> шт</span>
                  <span v-if="item.ez == 2"> л </span>
                  <span v-if="item.ez == 3"> кг</span>
                  <span v-if="item.ez == 4"> м </span>
                  <span v-if="item.ez == 5"> м.куб</span>
                </td>
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-QuantityPerUnitCell"
                >
                  {{ item.count_to_obj }}
                </td>
                <!-- Кол-во на ед. -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-NeedCell"
                >
                  {{ needs(item) }}
                </td>
                <!-- Потребность -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-DeficitCell"
                >
                  {{ getDeficit(item, ActionEntityTypes.material) }}
                </td>
                <!-- Дефицит по Комплектации -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-ScladNeedCell"
                >
                  {{ commonNeeds(item) }}
                </td>
                <!-- Общая потребность на склад -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-TotalDeficitCell"
                >
                  {{ item.deficit }}
                </td>
                <!-- Общий дефицит -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-FreeQuantityCell"
                >
                  {{ freeQuantity(item) }}
                </td>
                <!-- Свободное Кол-во -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-QuantityCell"
                >
                  {{ item.quantity }}
                </td>
                <!-- Кол-во -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-DeficitColumn"
                >
                  {{ getDeficit(item, ActionEntityTypes.material) }}
                </td>
                <!-- Дефицит -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-InKitsCell"
                >
                  {{ item?.in_kit }}
                </td>
                <!-- В наборах -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-LocationCell"
                >
                  -
                </td>
                <td
                  :class="
                    item?.deliveries_kolvo
                      ? 'success_operation center'
                      : 'work_operation center'
                  "
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-StatusCell"
                >
                  {{ item?.deliveries_kolvo ? trueStatus() : falseStatus() }}
                </td>
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-OrderedCell"
                >
                  {{ item?.deliveries_kolvo }}
                </td>
                <!-- Заказано -->
                <td
                  class="center"
                  id="operation"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-OperationsCell"
                >
                  <!-- Операции (empty cell) -->
                </td>
                <!-- Операции -->
                <td
                  class="center"
                  data-testid="ModalDeepDeficitForObject-MaterialsRows-CompletionPercentageCell"
                >
                  <!-- % Готовности (empty cell) -->
                </td>
                <!-- % Готовности -->
              </tr>
            </tbody>
          </table>
        </div>
        <MiniLoader
          v-else
          data-testid="ModalDeepDeficitForObject-MaterialsRows-MiniLoader"
        />
        <div
          class="container__out-btn-control"
          data-testid="ModalDeepDeficitForObject-MaterialsRows-ButtonContainer"
        >
          <div
            id="btnelement"
            class="btn-control out-btn-control wh_70p"
            data-testid="ModalDeepDeficitForObject-MaterialsRows-ControlButtons"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalDeepDeficitForObject-MaterialsRows-CloseButton"
            >
              Закрыть
            </button>
            <button
              class="btn-status"
              @click="initFetch"
              data-testid="ModalDeepDeficitForObject-MaterialsRows-ActualizeButton"
            >
              Актуализировать
            </button>
            <button
              class="btn-status btn-black"
              @click="printInit()"
              data-testid="ModalDeepDeficitForObject-MaterialsRows-PrintButton"
            >
              Вывести на печать
            </button>
          </div>
        </div>
      </div>
    </div>

    <ModalDetal
      v-if="state.parametrsDetal"
      :id="state.parametrsDetal"
      :key="state.detalModalKey"
      :data-testid="`ModalDeepDeficitForObject-MaterialsRows-ModalDetal${state.parametrsDetal}`"
    />
    <ModalCbed
      v-if="state.parametrsCbed"
      :id="state.parametrsCbed"
      :key="state.cbedModalKey"
      :data-testid="`ModalDeepDeficitForObject-MaterialsRows-ModalCbed${state.parametrsCbed}`"
    />
    <ModalDeficitForObject
      :assembly-id-props="state.selectAssemblyId"
      :key="state.keyDefKomplectObject"
      :prev-izd="state.prevIzdArray"
      v-if="state.selectAssemblyId && state.keyDefKomplectObject && state.izdel"
      :data-testid="`ModalDeepDeficitForObject-MaterialsRows-ModalDeficitForObject${state.selectAssemblyId}`"
    />
    <ModalDeficitForObjectChild
      :assembly-id-props="state.selectAssemblyId"
      :key="state.keyDefKomplectObjectChild"
      v-if="
        state.selectAssemblyId && state.keyDefKomplectObjectChild && state.izdel
      "
      :prev-izd="
        state.prevIzdArray.concat({
          id: state.izdel.id,
          type: state.assembly.type_izd
        })
      "
      :data-testid="`ModalDeepDeficitForObject-MaterialsRows-ModalDeficitForObjectChild${state.selectAssemblyId}`"
    />
    <ModalDeepDeficitForObject
      :assembly="copyObject(state.assembly)"
      v-if="state.keyDeepDeficitForObject"
      :key="state.keyDeepDeficitForObject"
      :data-testid="`ModalDeepDeficitForObject-MaterialsRows-ModalDeepDeficitForObject${state.keyDeepDeficitForObject}`"
    />
    <ModalOperationPathMetaloworking
      @unmount="unmountOperationPathMetal"
      :metaloworking-id="state.metalProps.id"
      v-if="state.metalProps"
      :key="state.keyOperationPathMetall"
      :data-testid="`ModalDeepDeficitForObject-MaterialsRows-ModalOperationPathMetaloworking${state.metalProps.id}`"
    />
    <ModalOperationPath
      :open="state.isShowAssembleOperationModal"
      :assemble-id="state.assemblyProps?.id"
      :data-testid="`ModalDeepDeficitForObject-MaterialsRows-ModalOperationPath${state.assemblyProps?.id}`"
      @unmount-save="unmountOperationPath"
      @unmount-close="unmountCloseModal"
    />
    <AssemblyKitByParent
      :entity-id="state.entityKitsModalId"
      :entity-type="state.entityKitsModalType"
      v-if="state.entityKitsModalId && state.entityKitsModalId"
      :key="state.kitsModalKey"
      :data-testid="`ModalDeepDeficitForObject-MaterialsRows-AssemblyKitByParent${state.entityKitsModalId}`"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectIzd?.id"
      :open="state.isShowBelongin"
      :type="state.typeSelectIzd"
      v-if="state.isShowBelongin && state.selectIzd"
      :data-testid="`ModalDeepDeficitForObject-MaterialsRows-ModalNeedShipmentsToSclad${state.selectIzd?.id}`"
      @unmount-close="unmountCloseModal"
    />
    <Loader
      v-if="state.loader"
      data-testid="ModalDeepDeficitForObject-MaterialsRows-Loader"
    />
  </div>
</template>

<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { dateToFormat, openInNewTab } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDeepDeficitForObject from '@/components/Sclad/Complect/ModalDeepDeficitForObject.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { reactive, onMounted, computed, nextTick } from 'vue';
import { useModal } from '@/extensions/use-modal';
import ModalDeficitForObject from '@/components/Sclad/Complect/ModalDeficitForObject.vue';
import ModalDeficitForObjectChild from '@/components/Sclad/Complect/ModalDeficitForObject.vue';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useScladStore } from '@/stores/sclad';
import { useAssembleStore } from '@/stores/assemble';
import { useProductStore } from '@/stores/product';
import { IModalDeficitForObjectProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import { IzdType, moreMinusNum } from '@sep-erp-server/zod-shared';
import {
  ActionEntityTypes,
  lessPlusNum,
  copyObject
} from '@sep-erp-server/zod-shared';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import AssemblyKitByParent from '@/components/Assembly/AssemblyKitByParent';
import { useRouter } from 'vue-router';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();
const materialStore = useMaterialStore();
const assembleStore = useAssembleStore();
const scladStore = useScladStore();
const router = useRouter();

const props = withDefaults(defineProps<IModalDeficitForObjectProps>(), {
  prevIzd: () => []
});
const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  izdel: null,
  loader: true,
  prevIzdArray: [],

  parametrsDetal: null,
  detalModalKey: null,
  parametrsCbed: null,
  cbedModalKey: null,

  selectAssemblyId: null,
  keyDefKomplectObject: null,
  keyDefKomplectObjectChild: null,
  keyDeepDeficitForObject: null,

  assemblyProps: null,
  metalProps: null,
  keyOperationPathMetall: null,
  isShowAssembleOperationModal: false,

  assembly: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),
  ava: computed(() => {
    if (!state.assembly?.cbed?.ava_path) return false;
    const result = PATH_TO_FILE_CDN + state.assembly?.cbed?.ava_path;
    return result;
  }),

  entityKitsModalId: null,
  entityKitsModalType: null,
  kitsModalKey: null,

  selectIzd: null,
  isShowBelongin: false,
  typeSelectIzd: ''
});

const unmountOperationPath = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const unmountCloseModal = (): void => {
  state.isShowAssembleOperationModal = false;
  state.isShowBelongin = false;
};

const unmountOperationPathMetal = async metall => {
  if (metall?.id) {
    metalWorkingStore.updateProcessMetallworking(metall);
  }
};

const commonNeeds = ({ deficit_by_sclad }): number => {
  if (deficit_by_sclad === undefined) return 0;
  return deficit_by_sclad > 0 ? deficit_by_sclad : -deficit_by_sclad;
};

const pushingComplect = async (): Promise<void> => {
  state.izdel.cbs = [];
  state.izdel.dets = [];
  state.izdel.pds = [];
  state.izdel.mats = [];

  if (state.izdel.listCbed) {
    const cb = state.izdel.listCbed;

    for (const iz of cb) {
      const cbed = await cbedStore.getOneCbEdById({
        id: iz.id
      });
      if (!cbed) continue;

      const { collected } = await assembleStore.countValueKitByObj({
        izdId: cbed.id,
        izdType: ActionEntityTypes.cbed
      });
      cbed.collected = collected;

      const { assemble } = await cbedStore.fetchIncludesCbed({
        includes: ['assemble'],
        id: cbed.id
      });

      cbed.assemble = assemble?.length
        ? await assembleStore.fetchAssembleById(assemble[0].id)
        : null;

      const { needs_by_parent_scald_orders } =
        await scladStore.fetchNeedsByParent({
          type: IzdType.cbed,
          id: cbed.id,
          parentId: state.izdel.id,
          parentType: state.assembly.type_izd
        });

      state.izdel.cbs.push({
        type: 'СБ',
        designation: iz.designation,
        name: iz.name,
        count_to_obj: iz.quantity,
        ez: iz.units,
        quantity: cbed.quantity,
        ...cbed,
        count_to_needs: needs_by_parent_scald_orders
      });
    }
  }

  if (state.izdel.listDetal) {
    const det = state.izdel.listDetal;
    for (const iz of det) {
      const detal = await detalStore.getOneDetal({
        id: iz.id,
        modelsInclude: []
      });
      if (!detal) continue;

      detal.collected = state.assembly.collected;

      const { metaloworking } = await detalStore.fetchIncludesDetal({
        id: detal.id,
        includes: ['metaloworking']
      });

      detal.metaloworking = null;
      if (metaloworking?.length && metaloworking[0]?.id) {
        detal.metaloworking = await metalWorkingStore.fetchMetaloworkingById(
          metaloworking[0].id
        );
      }

      const { needs_by_parent_scald_orders } =
        await scladStore.fetchNeedsByParent({
          type: IzdType.detal,
          id: detal.id,
          parentId: state.izdel.id,
          parentType: state.assembly.type_izd
        });

      state.izdel.dets.push({
        type: 'Д',
        designation: iz.designation,
        name: iz.name,
        count_to_obj: iz.quantity,
        units: iz.units,
        quantity: detal.quantity,
        ...detal,
        count_to_needs: needs_by_parent_scald_orders
      });
    }
  }

  if (state.izdel.listPokDet) {
    const pd = state.izdel.listPokDet;
    for (const iz of pd) {
      const mat = await materialStore.fetchGetOneMaterial({
        id: iz.id,
        light: true
      });
      if (!mat) continue;

      mat.collected = state.assembly.collected;

      state.izdel.pds.push({
        type: 'ПД',
        designation: iz.designation,
        name: iz.name,
        count_to_obj: iz.quantity,
        units: iz.units,
        deficit: mat.quantity - mat.shipments_kolvo,
        ...mat
      });
    }
  }
  if (state.izdel.materialList) {
    const ml = state.izdel.materialList;

    for (const iz of ml) {
      const mat = await materialStore.fetchGetOneMaterial({
        id: iz.id,
        light: true
      });
      if (!mat) continue;

      mat.collected = state.assembly.collected;

      state.izdel.mats.push({
        type: 'РМ',
        designation: iz.designation,
        name: iz.name,
        count_to_obj: iz.quantity,
        units: iz.units,
        deficit: mat.quantity - mat.shipments_kolvo,
        ...mat
      });
    }
  }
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

const setObject = (entity, type) => {
  if (!entity.id) return;

  if (type === IzdType.detal) {
    state.parametrsDetal = entity?.id;
    state.detalModalKey = random(1, 999);
  }
  if (type === IzdType.cbed) {
    state.parametrsCbed = entity?.id;
    state.cbedModalKey = random(1, 999);
  }
};

/**
 * Отображает сколько осталось собрать с учетом уже собранных наборов
 */
const leftToDoIzd = (): number => {
  const leftToDesignation =
    state.assembly?.kolvo_shipments -
    state.assembly?.kolvo_create -
    state.assembly?.collected;
  return moreMinusNum(leftToDesignation);
};

const freeQuantity = ({ quantity, in_kit }) => {
  return moreMinusNum(quantity - in_kit);
};

const falseStatus = (): string => 'Не заказано';

const trueStatus = (): string => 'Заказано';

const morePlusNums = (nums: number) => lessPlusNum(nums);

const printInit = async () => {
  await nextTick();
  print({
    printable: 'print_body',
    style: 'td { color: red; }',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Дефициты на комплектацию',
    font_size: '10pt',
    maxWidth: '100%',
    ignoreElements: ['btnelement'],
    onLoadingEnd: async () => {
      state.starting_print = false;
    }
  } as any);
};

const openDefitObj = async ({ id: objId }, type, isForChild) => {
  state.loader = true;
  const { assemble } =
    type === ActionEntityTypes.cbed
      ? await cbedStore.fetchIncludesCbed({
          includes: ['assemble'],
          id: objId
        })
      : await productStore.fetchIncludesProduct({
          includes: ['assemble'],
          id: objId
        });
  state.loader = false;

  if (assemble?.length) {
    const [{ id: assemblyId }] = assemble;
    if (assemblyId) {
      destroyModalF();

      return setTimeout(() => {
        state.selectAssemblyId = assemblyId;
        if (isForChild) {
          state.keyDefKomplectObjectChild = random(1, 999);
        } else {
          state.keyDefKomplectObject = random(1, 999);
        }
      }, 1000);
    }
  }
  showMessage('', 'Сборки не запущена в производство', 'w');
};

const destroyLocal = async () => {
  const lastPrevIzd = state.prevIzdArray.pop();
  if (lastPrevIzd) {
    await openDefitObj(lastPrevIzd, lastPrevIzd.type, false);
  } else {
    return destroyModalF('unmount');
  }
};

const openDeepDeficit = () => {
  state.keyDeepDeficitForObject = random(1, 999);
};

/**
 * Потребность это реальная потребность, т.е в данныый момент на объект родителя
 */
const needs = item => {
  const needToParent = leftToDoIzd() * item.count_to_obj;
  const commonNeedsResult = commonNeeds(item);
  return commonNeedsResult < needToParent ? commonNeedsResult : needToParent;
};

const getDeficit = (item: any, type: ActionEntityTypes): number => {
  let partСount = freeQuantity(item) + (item?.collected || 0);
  if (type !== ActionEntityTypes.cbed)
    partСount = partСount * item.count_to_obj;

  const partNeeds = needs(item);
  return morePlusNums(partСount - partNeeds);
};

const openOperationPathAssembly = async cbed => {
  const { assemble } = cbed;
  if (!assemble) return showMessage('', 'СБ не отправлена на сборку', 'i');

  if (assemble?.cbed?.techProcesses)
    assemble.tech_process = assemble.cbed.techProcesses;

  state.assemblyProps = assemble;
  state.isShowAssembleOperationModal = true;
};

const openOperationPathMetall = async detal => {
  const { metaloworking } = detal;
  if (!metaloworking)
    return showMessage('', 'Деталь не отправлена на сборку', 'i');

  if (metaloworking?.detal?.techProcesses)
    metaloworking.tech_process = metaloworking.detal.techProcesses;

  state.metalProps = metaloworking;
  state.keyOperationPathMetall = random(1, 999);
};

/**
 * Получаем % готовности
 */
const getPrecentDone = (item: any, type: ActionEntityTypes): string => {
  const scladIssue =
    type == ActionEntityTypes.cbed ? item.assemble : item.metaloworking;
  if (!scladIssue) return `0%`;

  return scladIssue?.precentCreated ? `${scladIssue?.precentCreated}%` : '0%';
};

const openKitsModal = (entityId: number, type: ActionEntityTypes): void => {
  state.entityKitsModalId = entityId;
  state.entityKitsModalType = type;
  state.kitsModalKey = random(1, 999);
};

const initFetch = async () => {
  state.loader = true;
  const assembly = await assembleStore.fetchAssembleById(props.assemblyIdProps);
  state.loader = false;

  if (!assembly || !assembly?.cbed) {
    showMessage('', 'Сборка не найдена', 'i');
    return destroyModalF('unmount');
  }

  state.assembly = assembly;
  state.izdel = state.assembly.cbed;

  state.prevIzdArray = props.prevIzd.slice(0);

  try {
    state.loader = true;
    await pushingComplect();
    state.loader = false;
  } catch (err) {
    console.error('err: ', err);
  }

  state.loader = false;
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
